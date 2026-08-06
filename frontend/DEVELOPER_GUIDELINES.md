# Developer Technical Guidelines (Aura Manga E-Commerce Platform)

This guide documents the technical architecture, REST API specification, database schema, authentication flow, and developer commands.

---

## Architecture Overview

```
                        +-------------------------------+
                        |    React 19 + Vite Frontend   |
                        | (Catalog, Cart, Wishlist, Auth)|
                        +---------------+---------------+
                                        |
                            HTTP / REST API (JWT)
                                        v
                        +---------------+---------------+
                        |     Python FastAPI Backend    |
                        | (Auth, Products, Orders, DB)  |
                        +---------------+---------------+
                                        |
                                  SQLAlchemy ORM
                                        v
                        +---------------+---------------+
                        |    SQLite / PostgreSQL DB     |
                        | (User, Product, Order, Review)|
                        +-------------------------------+
```

---

## Authentication & JWT Flow

1. **User Registration**: `POST /api/v1/auth/register` with `{ "email", "password", "full_name" }`.
2. **User Login**: `POST /api/v1/auth/login` with `{ "email", "password" }`. Returns `{ "access_token": "<jwt>", "token_type": "bearer", "user": {...} }`.
3. **Current Profile**: `GET /api/v1/auth/me` with header `Authorization: Bearer <token>`.

---

## REST API Reference

### Authentication (`/api/v1/auth`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/v1/auth/register` | Public | Register new user account |
| `POST` | `/api/v1/auth/login` | Public | Authenticate user and issue JWT |
| `GET` | `/api/v1/auth/me` | Bearer | Get authenticated user info |

### Product Catalog & Reviews (`/api/v1/products`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/v1/products` | Public | Get product list with search, genre category, price range, trending filter & sort parameters |
| `GET` | `/api/v1/products/{id}` | Public | Get product details, image gallery slider URLs, finish options & specs |
| `GET` | `/api/v1/products/{id}/reviews` | Public | Fetch real customer reviews & calculated average rating for a product |
| `POST` | `/api/v1/products/{id}/reviews` | Bearer | Submit a real customer review (1-5 stars, comment, optional photo URL) |
| `GET` | `/api/v1/products/reviews/all` | Public | Fetch all recent customer reviews across the platform for testimonials slider |

### Coupon Code Verification (`/api/v1/coupons`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/v1/coupons/apply` | Public | Validate coupon code (`AURA10`, `SAVE200`, `OTAKU500`) & calculate discount |
| `GET` | `/api/v1/coupons` | Admin | List all active coupon promos |
| `POST` | `/api/v1/coupons` | Admin | Create new coupon promo |
| `DELETE` | `/api/v1/coupons/{id}` | Admin | Delete coupon code |

### Wishlist (`/api/v1/wishlist`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/v1/wishlist` | Bearer | Get user's saved wishlist items |
| `POST` | `/api/v1/wishlist/{product_id}` | Bearer | Add product to wishlist |
| `DELETE` | `/api/v1/wishlist/{product_id}` | Bearer | Remove product from wishlist |

### Orders, Checkout & Analytics (`/api/v1/orders`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/v1/orders` | Bearer | Create order and complete checkout (bKash, Nagad, Rocket, Cash on Delivery) with city district |
| `GET` | `/api/v1/orders` | Bearer | Get order history, tracking status & item review trigger |
| `GET` | `/api/v1/orders/admin/all` | Admin | Fetch all system orders |
| `GET` | `/api/v1/orders/analytics/by-city` | Admin | Fetch sales distribution by Bangladesh cities/districts |
| `PUT` | `/api/v1/orders/{id}/status` | Admin | Update order tracking status (`Processing` -> `Delivered`) |

---

## Database Schema

- **`User`**: `id`, `email`, `hashed_password`, `full_name`, `is_active`, `is_admin`, `created_at`.
- **`Product`**: `id`, `name`, `description`, `price`, `original_price`, `category`, `image_url`, `images_json`, `colors_json`, `dimensions_json`, `material`, `rating`, `reviews_count`, `in_stock`, `stock_quantity`, `is_featured`, `is_new`, `is_trending`, `created_at`.
- **`Review`**: `id`, `product_id`, `user_id`, `user_name`, `rating`, `comment`, `image_url`, `created_at`.
- **`Coupon`**: `id`, `code`, `discount_type`, `discount_value`, `max_uses`, `used_count`, `min_order_amount`, `expiration_date`, `is_active`, `created_at`.
- **`HeroBanner`**: `id`, `title`, `subtitle`, `badge`, `price_tag`, `image_url`, `link_url`, `is_active`, `display_order`, `created_at`.
- **`Wishlist`**: `id`, `user_id`, `product_id`, `created_at`.
- **`Order`**: `id`, `user_id`, `total_amount`, `status`, `shipping_address`, `city`, `payment_method`, `sender_account`, `transaction_id`, `coupon_code`, `discount_amount`, `created_at`.
- **`OrderItem`**: `id`, `order_id`, `product_id`, `quantity`, `unit_price`, `selected_color`.

---

## Running & Testing

### Seed Database
```bash
cd C:\Users\Emon\Downloads\Compressed\Furniture_shop_FE-main\backend
C:\Users\Emon\miniconda3\python.exe seed.py
```

### Run Automated Backend Unit Tests
```bash
cd C:\Users\Emon\Downloads\Compressed\Furniture_shop_FE-main\backend
C:\Users\Emon\miniconda3\python.exe tests/test_api.py
```

### Run Frontend Production Build
```bash
cmd /c npm run build
```
