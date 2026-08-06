from pydantic import BaseModel, EmailStr
from typing import List, Optional
from datetime import datetime

# User Schemas
class UserBase(BaseModel):
    email: EmailStr
    full_name: Optional[str] = None

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserOut(UserBase):
    id: int
    is_active: bool
    is_admin: bool
    created_at: datetime

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut

class TokenData(BaseModel):
    email: Optional[str] = None

# Product Schemas
class ProductBase(BaseModel):
    name: str
    description: Optional[str] = None
    price: float
    original_price: Optional[float] = None
    category: str
    image_url: str
    images_json: Optional[str] = '[]'
    colors_json: Optional[str] = '[]'
    dimensions_json: Optional[str] = '{"width": "80 cm", "height": "85 cm", "depth": "75 cm"}'
    material: Optional[str] = "Solid Oak Wood & Fabric"
    care_instructions: Optional[str] = "Wipe clean with a soft dry cloth."
    rating: Optional[float] = 4.8
    reviews_count: Optional[int] = 32
    in_stock: Optional[bool] = True
    stock_quantity: Optional[int] = 25
    is_featured: Optional[bool] = False
    is_new: Optional[bool] = False
    is_trending: Optional[bool] = False
    sales_count: Optional[int] = 0

class ProductCreate(ProductBase):
    pass

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    original_price: Optional[float] = None
    category: Optional[str] = None
    image_url: Optional[str] = None
    images_json: Optional[str] = None
    colors_json: Optional[str] = None
    dimensions_json: Optional[str] = None
    material: Optional[str] = None
    care_instructions: Optional[str] = None
    rating: Optional[float] = None
    reviews_count: Optional[int] = None
    in_stock: Optional[bool] = None
    stock_quantity: Optional[int] = None
    is_featured: Optional[bool] = None
    is_new: Optional[bool] = None
    is_trending: Optional[bool] = None
    sales_count: Optional[int] = None

class ProductOut(ProductBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

class PaginatedProductsResponse(BaseModel):
    items: List[ProductOut]
    total: int
    page: int
    page_size: int
    total_pages: int

# Wishlist Schemas
class WishlistOut(BaseModel):
    id: int
    user_id: int
    product_id: int
    created_at: datetime
    product: Optional[ProductOut] = None

    class Config:
        from_attributes = True

# Coupon Schemas
class CouponCreate(BaseModel):
    code: str
    discount_type: str = "percentage" # "percentage" or "fixed_tk"
    discount_value: float
    max_uses: Optional[int] = 100
    min_order_amount: Optional[float] = 0.0
    expiration_date: Optional[str] = None # YYYY-MM-DD
    is_active: Optional[bool] = True

class CouponOut(CouponCreate):
    id: int
    used_count: int
    created_at: datetime

    class Config:
        from_attributes = True

class CouponApplyRequest(BaseModel):
    code: str
    subtotal: float

class CouponApplyResponse(BaseModel):
    valid: bool
    code: str
    discount_type: str
    discount_value: float
    discount_amount: float
    final_subtotal: float
    message: str

# Order Schemas
class OrderItemCreate(BaseModel):
    product_id: int
    quantity: int = 1
    unit_price: float
    selected_color: Optional[str] = None

class OrderItemOut(BaseModel):
    id: int
    product_id: int
    quantity: int
    unit_price: float
    selected_color: Optional[str] = None
    product: Optional[ProductOut] = None

    class Config:
        from_attributes = True

class OrderCreate(BaseModel):
    items: List[OrderItemCreate]
    total_amount: float
    shipping_address: Optional[str] = "123 Modern Living St"
    city: Optional[str] = "Dhaka"
    payment_method: Optional[str] = "Cash on Delivery"
    sender_account: Optional[str] = None
    transaction_id: Optional[str] = None
    coupon_code: Optional[str] = None
    discount_amount: Optional[float] = 0.0

class OrderOut(BaseModel):
    id: int
    user_id: int
    total_amount: float
    status: str
    shipping_address: Optional[str]
    city: Optional[str] = "Dhaka"
    payment_method: Optional[str]
    sender_account: Optional[str]
    transaction_id: Optional[str]
    coupon_code: Optional[str]
    discount_amount: Optional[float]
    created_at: datetime
    items: List[OrderItemOut] = []

    class Config:
        from_attributes = True

class OrderStatusUpdate(BaseModel):
    status: str

# Review Schemas
class ReviewCreate(BaseModel):
    rating: int
    comment: str
    image_url: Optional[str] = None

class ReviewOut(BaseModel):
    id: int
    product_id: int
    user_id: int
    user_name: Optional[str] = None
    rating: int
    comment: str
    image_url: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class ProductReviewSummary(BaseModel):
    average_rating: float
    reviews_count: int
    reviews: List[ReviewOut]
