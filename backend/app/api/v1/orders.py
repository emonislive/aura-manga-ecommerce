from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.db.session import get_db
from app.models.models import Order, OrderItem, User, Coupon, Product
from app.schemas.schemas import OrderCreate, OrderOut, OrderStatusUpdate
from app.api.deps import get_current_user, get_current_admin

router = APIRouter(prefix="/orders", tags=["Orders"])

@router.post("", response_model=OrderOut, status_code=201)
def create_order(
    order_in: OrderCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if not order_in.items:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Order must contain at least one item",
        )

    # Increment coupon usage count if applied
    if order_in.coupon_code:
        coupon = db.query(Coupon).filter(Coupon.code == order_in.coupon_code.upper()).first()
        if coupon:
            coupon.used_count += 1
            db.add(coupon)

    order = Order(
        user_id=current_user.id,
        total_amount=order_in.total_amount,
        shipping_address=order_in.shipping_address,
        city=order_in.city or "Dhaka",
        payment_method=order_in.payment_method or "Cash on Delivery",
        sender_account=order_in.sender_account,
        transaction_id=order_in.transaction_id,
        coupon_code=order_in.coupon_code,
        discount_amount=order_in.discount_amount or 0.0,
        status="Processing"
    )
    db.add(order)
    db.commit()
    db.refresh(order)

    for item in order_in.items:
        order_item = OrderItem(
            order_id=order.id,
            product_id=item.product_id,
            quantity=item.quantity,
            unit_price=item.unit_price,
            selected_color=item.selected_color
        )
        db.add(order_item)

        # Increment product sales count
        product = db.query(Product).filter(Product.id == item.product_id).first()
        if product:
            product.sales_count += item.quantity
            db.add(product)
    
    db.commit()
    db.refresh(order)
    return order

@router.get("", response_model=List[OrderOut])
def get_user_orders(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    orders = db.query(Order).filter(Order.user_id == current_user.id).order_by(Order.created_at.desc()).all()
    return orders

@router.get("/admin/all", response_model=List[OrderOut])
def get_admin_orders(
    db: Session = Depends(get_db),
    admin_user = Depends(get_current_admin)
):
    orders = db.query(Order).order_by(Order.created_at.desc()).all()
    return orders

@router.put("/{order_id}/status", response_model=OrderOut)
def update_order_status(
    order_id: int,
    status_in: OrderStatusUpdate,
    db: Session = Depends(get_db),
    admin_user = Depends(get_current_admin)
):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Order #{order_id} not found"
        )
    order.status = status_in.status
    db.commit()
    db.refresh(order)
    return order
