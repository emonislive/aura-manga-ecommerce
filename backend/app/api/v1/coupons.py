from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.db.session import get_db
from app.models.models import Coupon
from app.schemas.schemas import CouponCreate, CouponOut, CouponApplyRequest, CouponApplyResponse
from app.api.deps import get_current_admin

router = APIRouter(prefix="/coupons", tags=["Coupons"])

@router.post("/apply", response_model=CouponApplyResponse)
def apply_coupon(payload: CouponApplyRequest, db: Session = Depends(get_db)):
    code_clean = payload.code.strip().upper()
    coupon = db.query(Coupon).filter(Coupon.code == code_clean, Coupon.is_active == True).first()

    if not coupon:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired coupon code."
        )

    # Check max uses
    if coupon.max_uses and coupon.used_count >= coupon.max_uses:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This coupon code has reached its maximum usage limit."
        )

    # Check minimum order amount
    if coupon.min_order_amount and payload.subtotal < coupon.min_order_amount:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Minimum order subtotal of ${coupon.min_order_amount:.2f} required for this coupon."
        )

    # Check expiration date
    if coupon.expiration_date:
        try:
            exp = datetime.strptime(coupon.expiration_date, "%Y-%m-%d")
            if datetime.now() > exp:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="This coupon code has expired."
                )
        except ValueError:
            pass

    # Calculate discount
    if coupon.discount_type == "percentage":
        discount_amount = (payload.subtotal * coupon.discount_value) / 100.0
    else:
        discount_amount = coupon.discount_value

    discount_amount = min(discount_amount, payload.subtotal)
    final_subtotal = max(0.0, payload.subtotal - discount_amount)

    return {
        "valid": True,
        "code": coupon.code,
        "discount_type": coupon.discount_type,
        "discount_value": coupon.discount_value,
        "discount_amount": discount_amount,
        "final_subtotal": final_subtotal,
        "message": f"Coupon {coupon.code} applied successfully!"
    }

@router.get("", response_model=List[CouponOut])
def get_coupons(
    db: Session = Depends(get_db),
    admin_user = Depends(get_current_admin)
):
    return db.query(Coupon).order_by(Coupon.created_at.desc()).all()

@router.post("", response_model=CouponOut, status_code=201)
def create_coupon(
    coupon_in: CouponCreate,
    db: Session = Depends(get_db),
    admin_user = Depends(get_current_admin)
):
    code_clean = coupon_in.code.strip().upper()
    existing = db.query(Coupon).filter(Coupon.code == code_clean).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Coupon code '{code_clean}' already exists."
        )
    
    coupon = Coupon(
        code=code_clean,
        discount_type=coupon_in.discount_type,
        discount_value=coupon_in.discount_value,
        max_uses=coupon_in.max_uses,
        min_order_amount=coupon_in.min_order_amount,
        expiration_date=coupon_in.expiration_date,
        is_active=coupon_in.is_active
    )
    db.add(coupon)
    db.commit()
    db.refresh(coupon)
    return coupon

@router.delete("/{coupon_id}", status_code=204)
def delete_coupon(
    coupon_id: int,
    db: Session = Depends(get_db),
    admin_user = Depends(get_current_admin)
):
    coupon = db.query(Coupon).filter(Coupon.id == coupon_id).first()
    if not coupon:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Coupon not found"
        )
    db.delete(coupon)
    db.commit()
    return None
