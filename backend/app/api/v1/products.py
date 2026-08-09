import math
import os
import uuid
from fastapi import APIRouter, Depends, HTTPException, Query, status, File, UploadFile
from sqlalchemy.orm import Session
from typing import List, Optional
from app.db.session import get_db
from app.models.models import Product, Review
from app.schemas.schemas import ProductOut, ProductCreate, ProductUpdate, PaginatedProductsResponse, ReviewCreate, ReviewOut, ProductReviewSummary
from app.api.deps import get_current_admin, get_current_user

router = APIRouter(prefix="/products", tags=["Products Catalog"])

@router.get("/seed")
@router.post("/seed")
def trigger_seed():
    try:
        from seed_50_manga import seed_50_manga
        seed_50_manga()
        return {"status": "success", "message": "Successfully seeded 50 manga titles, users, and coupons!"}
    except Exception as e:
        return {"status": "error", "message": str(e)}

UPLOADS_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "uploads")
os.makedirs(UPLOADS_DIR, exist_ok=True)

@router.get("", response_model=PaginatedProductsResponse)
def list_products(
    category: Optional[str] = None,
    search: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    sort_by: Optional[str] = "newest", # price_asc, price_desc, rating, newest
    in_stock_only: Optional[bool] = False,
    featured_only: Optional[bool] = False,
    trending_only: Optional[bool] = False,
    page: int = Query(1, ge=1),
    page_size: int = Query(6, ge=1, le=100),
    db: Session = Depends(get_db)
):
    query = db.query(Product)
    
    if category and category.lower() != "all":
        query = query.filter(Product.category.ilike(f"%{category}%"))
    if search:
        query = query.filter(
            Product.name.ilike(f"%{search}%") | Product.description.ilike(f"%{search}%") | Product.category.ilike(f"%{search}%")
        )
    if min_price is not None:
        query = query.filter(Product.price >= min_price)
    if max_price is not None:
        query = query.filter(Product.price <= max_price)
    if in_stock_only:
        query = query.filter(Product.in_stock == True)
    if featured_only:
        query = query.filter(Product.is_featured == True)
    if trending_only:
        query = query.filter((Product.is_trending == True) | (Product.sales_count > 0)).order_by(Product.is_trending.desc(), Product.sales_count.desc())

    if sort_by == "price_asc":
        query = query.order_by(Product.price.asc())
    elif sort_by == "price_desc":
        query = query.order_by(Product.price.desc())
    elif sort_by == "rating":
        query = query.order_by(Product.rating.desc())
    else:
        query = query.order_by(Product.created_at.desc())

    total = query.count()
    total_pages = math.ceil(total / page_size) if total > 0 else 1
    offset = (page - 1) * page_size
    items = query.offset(offset).limit(page_size).all()

    return {
        "items": items,
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": total_pages
    }

@router.get("/reviews/all", response_model=List[ReviewOut])
def get_all_reviews(
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db)
):
    """Retrieve all recent customer reviews across the store for the testimonials slider."""
    reviews = db.query(Review).order_by(Review.created_at.desc()).limit(limit).all()
    return reviews

@router.get("/{product_id}", response_model=ProductOut)
def get_product(product_id: int, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Product with id {product_id} not found",
        )
    return product

@router.get("/{product_id}/reviews", response_model=ProductReviewSummary)
def get_product_reviews(product_id: int, db: Session = Depends(get_db)):
    """Fetch all reviews for a specific product and calculate live average rating."""
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Product with id {product_id} not found",
        )

    reviews = db.query(Review).filter(Review.product_id == product_id).order_by(Review.created_at.desc()).all()
    
    if reviews:
        avg_rating = round(sum(r.rating for r in reviews) / len(reviews), 1)
        count = len(reviews)
        # Update product cached rating
        product.rating = avg_rating
        product.reviews_count = count
        db.commit()
    else:
        avg_rating = product.rating or 5.0
        count = product.reviews_count or 0

    return {
        "average_rating": avg_rating,
        "reviews_count": count,
        "reviews": reviews
    }

@router.post("/{product_id}/reviews", response_model=ReviewOut, status_code=201)
def create_product_review(
    product_id: int,
    review_in: ReviewCreate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """Submit a real customer review for a product."""
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Product with id {product_id} not found",
        )

    if review_in.rating < 1 or review_in.rating > 5:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Rating must be an integer between 1 and 5",
        )

    if not review_in.comment.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Comment text cannot be empty",
        )

    user_display = current_user.full_name or current_user.email.split("@")[0]

    review = Review(
        product_id=product_id,
        user_id=current_user.id,
        user_name=user_display,
        rating=review_in.rating,
        comment=review_in.comment.strip(),
        image_url=review_in.image_url
    )
    db.add(review)
    db.commit()
    db.refresh(review)

    # Recalculate average rating & reviews_count
    all_reviews = db.query(Review).filter(Review.product_id == product_id).all()
    product.rating = round(sum(r.rating for r in all_reviews) / len(all_reviews), 1)
    product.reviews_count = len(all_reviews)
    db.commit()

    return review

@router.post("/upload-images")
def upload_product_images(
    files: List[UploadFile] = File(...),
    admin_user = Depends(get_current_admin)
):
    saved_urls = []
    for file in files:
        ext = os.path.splitext(file.filename)[1] or ".jpg"
        unique_name = f"{uuid.uuid4().hex}{ext}"
        file_path = os.path.join(UPLOADS_DIR, unique_name)
        
        with open(file_path, "wb") as f:
            f.write(file.file.read())
            
        saved_urls.append(f"http://localhost:8000/uploads/{unique_name}")
        
    return {"image_urls": saved_urls}

@router.post("", response_model=ProductOut, status_code=201)
def create_product(
    product_in: ProductCreate,
    db: Session = Depends(get_db),
    admin_user = Depends(get_current_admin)
):
    product = Product(**product_in.model_dump())
    db.add(product)
    db.commit()
    db.refresh(product)
    return product

@router.put("/{product_id}", response_model=ProductOut)
def update_product(
    product_id: int,
    product_in: ProductUpdate,
    db: Session = Depends(get_db),
    admin_user = Depends(get_current_admin)
):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Product with id {product_id} not found",
        )
    
    update_data = product_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(product, field, value)

    db.commit()
    db.refresh(product)
    return product

@router.delete("/{product_id}", status_code=204)
def delete_product(
    product_id: int,
    db: Session = Depends(get_db),
    admin_user = Depends(get_current_admin)
):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Product with id {product_id} not found",
        )
    db.delete(product)
    db.commit()
    return None
