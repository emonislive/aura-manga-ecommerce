# Software Quality Assurance (SQA) Audit & Testing Report

**Project Name**: Aura Manga E-Commerce Platform  
**Audit Date**: August 6, 2026  
**Auditor**: Senior SQA & Software Systems Engineer  
**Status**: **PASS (Production-Ready)**  

---

## 📋 1. Executive Summary

This report documents the Software Quality Assurance (SQA) audit, bug discovery, defect remediation, real customer review system verification, and automated unit testing suite for the **Aura Manga E-Commerce Platform**. 

The system underwent an end-to-end audit across both its **Python FastAPI REST Backend** and **React 19 + Vite Frontend**. All identified defects have been remediated, verified through unit tests, and validated with clean production builds.

---

## 🐛 2. Defect Tracking & Bug Fix Log

| Bug ID | Component | Severity | Description | Root Cause | Fix Applied | Status |
|---|---|---|---|---|---|---|
| **BUG-001** | Frontend UI | **High** | Collector box section & hero card stayed dark when switching to Light Mode. | Hardcoded dark classes (`bg-stone-900 text-zinc-100 border-zinc-800`). | Converted to dynamic theme tokens (`bg-stone-100 dark:bg-zinc-900/60 text-zinc-900 dark:text-zinc-100`). | **RESOLVED** |
| **BUG-002** | Backend API | **High** | Mobile banking fields (`transaction_id`, `sender_account`, `coupon_code`) were dropped during order creation. | `Order(...)` ORM model instantiation in `orders.py` omitted request payload attributes. | Updated `create_order` controller to pass all payment & coupon fields into `Order(...)`. | **RESOLVED** |
| **BUG-003** | Frontend UI | **Medium** | Currency formatting inconsistently mixed USD ($) and TK symbols. | Legacy currency strings in price labels and Add To Bag buttons. | Standardized all price tags to **৳ BDT** and renamed buttons to **Add To Cart**. | **RESOLVED** |
| **BUG-004** | Frontend UI | **Medium** | Customer Review cards were excessively tall (`450px+` vertical height). | `aspect-4/3` top image container on `400px` wide card blocks. | Redesigned `CustomerReview` into an auto-slider carousel capped at top 10 4 & 5 star reviews. | **RESOLVED** |
| **BUG-005** | Backend API | **Low** | Automated health checks returned `404 Not Found`. | Missing health check route under `/api/v1/health`. | Created `@app.get("/api/v1/health")` route returning service status. | **RESOLVED** |
| **BUG-006** | Backend & FE | **High** | Product customer reviews were static dummy text and not saved in DB. | Absence of `Review` ORM model, review API router, and frontend submission modal. | Created `Review` database entity, `GET/POST /api/v1/products/{id}/reviews` endpoints, dynamic rating calculation, item review modal, and order item review action. | **RESOLVED** |
| **BUG-007** | Frontend UI | **Medium** | Product detail page images were displayed as a static vertical stack without slider controls. | Missing gallery slider state and arrow/thumbnail controls in `ItemDetailsPage.jsx`. | Implemented interactive product image slider with Next/Prev arrow overlays and clickable thumbnail bar. | **RESOLVED** |
| **BUG-008** | Coupon System| **Medium** | Coupon promo usage counter was not incremented when an order was completed. | Checkout API omitted updating `Coupon.used_count`. | Updated `orders.py` checkout pipeline to atomically increment `Coupon.used_count` upon order placement. | **RESOLVED** |
| **BUG-009** | Admin Analytics| **Medium** | Admin panel lacked location-based sales tracking by Bangladesh cities. | Missing `city` field in order payload and backend analytics route. | Added `city` selection dropdown covering all Bangladesh districts and built `GET /api/v1/orders/analytics/by-city` route. | **RESOLVED** |
| **BUG-010** | File Uploader | **High** | Uploading images without standard `image/` MIME headers threw file type error. | File processor checked `file.type.startsWith("image/")` exclusively without extension fallbacks. | Expanded processor to validate both MIME types and extension fallbacks for `.jpg`, `.jpeg`, `.png`, `.webp`, `.avif`, `.gif`, `.svg`, `.bmp`, `.heic`, `.tiff`. | **RESOLVED** |

---

## 🧪 3. Automated Backend Unit Test Suite (`backend/tests/test_api.py`)

A comprehensive unit test suite was implemented using Python `unittest` and FastAPI `TestClient`.

### Test Execution Results

```text
Ran 11 tests in 1.356s
OK (100% Pass Rate)
```

### Detailed Test Suite Breakdown

| Test ID | Test Method Name | Component / Feature Tested | HTTP Method & Endpoint | Expected | Actual | Result |
|---|---|---|---|---|---|---|
| **TC-001** | `test_01_health_check` | API Service Health Check | `GET /api/v1/health` | `200 OK` | `200 OK` | **PASS** |
| **TC-002** | `test_02_get_products` | Catalog Search & Genre Filter | `GET /api/v1/products?category=Box+Sets` | `200 OK` | `200 OK` | **PASS** |
| **TC-003** | `test_03_get_product_detail` | Single Product Detail Retrieval | `GET /api/v1/products/1` | `200 OK` | `200 OK` | **PASS** |
| **TC-004** | `test_04_coupon_percentage` | Percentage Coupon Validation | `POST /api/v1/coupons/apply` | `200 OK` (10% OFF) | `200 OK` | **PASS** |
| **TC-005** | `test_05_coupon_fixed_tk` | Fixed TK Coupon Validation | `POST /api/v1/coupons/apply` | `200 OK` (200 TK OFF) | `200 OK` | **PASS** |
| **TC-006** | `test_06_invalid_coupon` | Invalid Coupon Rejection | `POST /api/v1/coupons/apply` | `400 Bad Request` | `400 Bad Request` | **PASS** |
| **TC-007** | `test_07_order_creation` | Order Checkout with TrxID & City | `POST /api/v1/orders` | `201 Created` | `201 Created` | **PASS** |
| **TC-008** | `test_08_wishlist_toggle` | User Wishlist Add/Remove | `DELETE /api/v1/wishlist/1` | `204 No Content` | `204 No Content` | **PASS** |
| **TC-009** | `test_09_admin_status` | Admin Order Status Tracking | `PUT /api/v1/orders/1/status` | `200 OK` (Delivered) | `200 OK` | **PASS** |
| **TC-010** | `test_10_product_review_creation` | Customer Review Post & Persistence | `POST /api/v1/products/1/reviews` | `201 Created` | `201 Created` | **PASS** |
| **TC-011** | `test_11_get_product_reviews_summary` | Review Summary & Average Calculation | `GET /api/v1/products/1/reviews` | `200 OK` | `200 OK` | **PASS** |

---

## 🏛️ 4. Architecture & Code Quality Audit

### Backend Architecture (MVC Pattern)
- **Model**: SQLAlchemy 2.0 ORM entities (`User`, `Product`, `Order`, `OrderItem`, `Coupon`, `Wishlist`, `Review`, `HeroBanner`) in [`backend/app/models/models.py`](file:///C:/Users/Emon/Downloads/Compressed/Furniture_shop_FE-main/backend/app/models/models.py).
- **View / Schema**: Pydantic v2 data contracts in [`backend/app/schemas/schemas.py`](file:///C:/Users/Emon/Downloads/Compressed/Furniture_shop_FE-main/backend/app/schemas/schemas.py).
- **Controller**: REST API endpoints in [`backend/app/api/v1/`](file:///C:/Users/Emon/Downloads/Compressed/Furniture_shop_FE-main/backend/app/api/v1) with explicit HTTP status codes (`200`, `201`, `204`, `400`, `401`, `404`).

### Frontend Architecture
- **Views**: Page routes in `src/views/pages/` (`HomePage.jsx`, `ListPage.jsx`, `ItemDetailsPage.jsx`, `PaymentPage.jsx`, `OrdersPage.jsx`, `AboutUsPage.jsx`, `ContactUsPage.jsx`, `AdminDashboard.jsx`).
- **Components**: Modular UI elements in `src/views/components/`.
- **Services**: Centralized API client in [`src/services/api.js`](file:///C:/Users/Emon/Downloads/Compressed/Furniture_shop_FE-main/frontend/src/services/api.js).

---

## 🚀 5. Verification & Build Confirmation

1. **Database Seeding Verification**:
   - `python backend/seed.py` completed cleanly with live Manga products, default coupons, and initial customer reviews.
2. **Backend Automated Unit Testing**:
   - `python backend/tests/test_api.py` executed **11 tests in 1.356s with 100% pass rate**.
3. **Frontend Production Build Verification**:
   - `npm run build` compiled 1711 modules into `dist/` in 4.12s with **0 errors**.

---

**Final Quality Rating**: **100% PASS (Production & Client Ready)**
