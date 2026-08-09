# Python FastAPI Backend Architecture & Documentation (BACKEND.md)

Welcome to the **Aura Manga E-Commerce Backend Documentation**. This document describes the backend architecture, technology stack, database schemas, security authentication flow, REST API endpoints, automated unit testing, and development setup guidelines.

---

## Technology Stack & Frameworks

- **Framework**: FastAPI (Python 3.10+).
- **ORM & Database**: SQLAlchemy 2.0+ with declarative base models and SQLite / PostgreSQL engine support.
- **Data Validation**: Strict Pydantic v2 schemas for all request payloads and response serialization contracts.
- **Authentication & Security**: OAuth2 Bearer password scheme with signed JWT tokens (`HS256`) and `bcrypt` password hashing (`passlib`).
- **Server Gateway**: Uvicorn ASGI web server.
- **Test Framework**: Python `unittest` + FastAPI `TestClient`.

---

## Directory Structure

```
backend/
├── app/
│   ├── main.py                # FastAPI application entry point, CORS middleware & health check
│   ├── core/
│   │   ├── config.py          # App settings, DATABASE_URL & JWT Secret config
│   │   └── security.py        # Password hashing (bcrypt) & JWT token creation/decoding
│   ├── db/
│   │   ├── base.py            # SQLAlchemy DeclarativeBase
│   │   └── session.py         # Database engine factory & get_db session dependency
│   ├── models/
│   │   └── models.py          # ORM models (User, Product, Review, Order, Coupon, Wishlist, HeroBanner)
│   ├── schemas/
│   │   └── schemas.py         # Pydantic v2 request/response schemas
│   └── api/
│       └── v1/
│           ├── auth.py        # Authentication controller (/register, /login, /me)
│           ├── products.py    # Product catalog, multi-image upload & reviews controller
│           ├── hero_banners.py# Homepage Hero Auto-Slider banner management
│           ├── coupons.py     # Coupon code verification & generator controller
│           ├── wishlist.py    # User saved wishlist items controller
│           └── orders.py      # Checkout, TrxID verification, order tracking & city analytics
├── tests/
│   └── test_api.py            # Automated unit test suite (11 test cases)
├── seed.py                    # Database seed script for products, reviews & coupons
└── requirements.txt           # Python backend dependencies
```

---

## Database Models & Entities (`app/models/models.py`)

1. **`User`**: User accounts with authentication flags and admin privileges (`is_admin`).
2. **`Product`**: Manga catalog volumes with price (`price`), genre category, ratings (`rating`, `reviews_count`), stock status (`stock_quantity`, `in_stock`), gallery images (`images_json`), and trending flags (`is_trending`).
3. **`Review`**: Customer reviews attached to products with 1 to 5 star ratings, comments, user names, and optional photo attachment URLs.
4. **`Coupon`**: Promo discount codes supporting percentage (`%`) or fixed (`TK`) savings, minimum order limits, expiration dates, and atomic usage counter tracking (`used_count`).
5. **`HeroBanner`**: Homepage auto-slider cards with custom images, titles, sub-titles, badges, prices, and links.
6. **`Wishlist`**: User saved bookmark items linking users to products.
7. **`Order`**: Checkout orders containing total amount, status (`Processing`, `Shipped`, `Delivered`, `Cancelled`), payment method (`bKash`, `Nagad`, `Rocket`, `Cash on Delivery`), sender account phone, transaction ID (`transaction_id`), coupon applied, and Bangladesh shipping district (`city`).
8. **`OrderItem`**: Line items belonging to orders with quantity and unit price snapshots.

---

## REST API Reference (`/api/v1`)

### 1. Health Check
- `GET /api/v1/health` — Returns system operational status.

### 2. Authentication (`/api/v1/auth`)
- `POST /api/v1/auth/register` — Create new user account (auto-grants admin if email contains 'admin').
- `POST /api/v1/auth/login` — Authenticate user and issue JWT Bearer access token.
- `GET /api/v1/auth/me` — Retrieve current authenticated user profile.
- `POST /api/v1/auth/make-me-admin` — Promote current user account to Admin.

### 3. Products & Reviews (`/api/v1/products`)
- `GET /api/v1/products` — Paginated product catalog with search, genre, price range, and `trending_only` filters.
- `GET/POST /api/v1/products/seed` — Trigger automatic database seeding of 50 manga titles, coupons, and users.
- `GET /api/v1/products/{id}` — Single product details and multi-photo gallery.
- `GET /api/v1/products/{id}/reviews` — Fetch customer reviews and calculated average rating.
- `POST /api/v1/products/{id}/reviews` — Submit a customer review (1-5 stars, comment, optional photo URL).
- `GET /api/v1/products/reviews/all` — Platform-wide top-rated customer reviews for testimonial slider.
- `POST /api/v1/products/upload-images` — Multi-image file uploader supporting all image formats (`PNG`, `JPG`, `WebP`, `AVIF`, `GIF`, `SVG`, `BMP`, `HEIC`, `TIFF`).
- `POST /api/v1/products` — *(Admin)* Create new Manga volume.
- `PUT /api/v1/products/{id}` — *(Admin)* Update existing Manga volume.
- `DELETE /api/v1/products/{id}` — *(Admin)* Delete Manga volume.

### 4. Coupons (`/api/v1/coupons`)
- `POST /api/v1/coupons/apply` — Validate promo code and return calculated discount.
- `GET /api/v1/coupons` — *(Admin)* List all coupon promo codes.
- `POST /api/v1/coupons` — *(Admin)* Generate new coupon code.
- `DELETE /api/v1/coupons/{id}` — *(Admin)* Delete coupon code.

### 6. Orders & Analytics (`/api/v1/orders`)
- `POST /api/v1/orders` — Checkout order placement with payment TrxID, shipping address, and city district.
- `GET /api/v1/orders` — Fetch current user's order history and delivery tracking.
- `GET /api/v1/orders/admin/all` — *(Admin)* Fetch all system orders.
- `GET /api/v1/orders/analytics/by-city` — *(Admin)* Fetch location-based sales distribution across Bangladesh cities.
- `PUT /api/v1/orders/{id}/status` — *(Admin)* Update order pipeline status.

### 7. Wishlist (`/api/v1/wishlist`)
- `GET /api/v1/wishlist` — Fetch saved wishlist items.
- `POST /api/v1/wishlist/{product_id}` — Add product to wishlist.
- `DELETE /api/v1/wishlist/{product_id}` — Remove product from wishlist.

---

## Automated Unit Testing (`backend/tests/test_api.py`)

Run the automated backend test suite with:

```bash
C:\Users\Emon\miniconda3\python.exe backend/tests/test_api.py
```

### Test Suite Output
```text
Ran 11 tests in 1.356s
OK (100% Pass Rate)
```

---

## Development Setup Commands (Conda Environment)

> [!IMPORTANT]
> Always run the backend server inside an isolated **Conda environment** to ensure package dependency safety.

```bash
# 1. Create Conda environment (Python 3.10+)
conda create -n manga_env python=3.10 -y

# 2. Activate Conda environment
conda activate manga_env

# 3. Navigate to backend directory
cd backend

# 4. Install Python backend dependencies
pip install -r requirements.txt

# 5. Seed initial database with sample Manga catalog and admin user
python seed.py

# 6. Start FastAPI development server (runs on http://localhost:8000)
#    --host 0.0.0.0 exposes it on the LAN so a phone on the same WiFi
#    can reach it at http://<YOUR_LAN_IP>:8000
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```
