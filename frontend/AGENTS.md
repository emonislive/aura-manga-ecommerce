# Agent Guidelines & Codebase Standards (AGENTS.md)

Welcome to the **Aura Manga E-Commerce Workspace**. This document defines operational guidelines, code standards, backend policies, and agent etiquette for this repository.

---

## Project Overview

The project is a modern, high-end editorial Manga & graphic novel e-commerce platform featuring:
1. **Python FastAPI Backend**: Async REST API with JWT Bearer authentication, SQLAlchemy ORM, Pydantic v2 validation, SQLite/PostgreSQL database, and endpoints for catalog, reviews, cart, orders, coupons, wishlist, hero banners, and city sales analytics.
2. **React 19 + Vite Frontend**: Responsive e-commerce frontend with TailwindCSS, DaisyUI, Lucide icons, multi-photo product galleries, hero auto-slider, admin banner manager, customer reviews slider, district delivery selection, and order history tracking.

---

## Repository Structure

```
.
├── AGENTS.md                  # Agent guidelines and codebase rules (this file)
├── DEVELOPER_GUIDELINES.md    # Technical reference, API specs & data schema
├── SQA_REPORT.md              # SQA audit report and automated test logs
├── README.md                  # Project overview & feature breakdown
├── backend/                   # Python FastAPI Backend
│   ├── app/
│   │   ├── main.py            # FastAPI application entry point & CORS
│   │   ├── core/              # Security (JWT, bcrypt), Config & Settings
│   │   ├── db/                # SQLAlchemy engine & session factory
│   │   ├── models/            # Database ORM models (User, Product, Review, Order, Coupon, Wishlist, HeroBanner)
│   │   ├── schemas/           # Pydantic validation schemas
│   │   └── api/               # Router endpoints (/auth, /products, /orders, /coupons, /wishlist, /hero-banners)
│   ├── seed.py                # Database seed script for products, reviews & coupons
│   ├── tests/                 # Automated test suite (test_api.py)
│   └── requirements.txt       # Backend Python dependencies
├── src/                       # React 19 Frontend
│   ├── components/            # Reusable UI components (TopNavbar, Footer, HeroSection, CustomerReview)
│   ├── context/               # AuthContext, CartContext, WishlistContext
│   ├── services/              # API Client wrapper (api.js)
│   └── views/                 # E-Commerce Pages (HomePage, ListPage, ItemDetailsPage, OrdersPage, AboutUsPage, ContactUsPage, AdminDashboard)
├── package.json
└── vite.config.js
```

---

## Code & Architecture Guidelines

### 1. Backend Standards (Python & FastAPI)
- **Framework**: FastAPI with Python 3.10+.
- **Validation**: Strict Pydantic v2 schemas with type annotations for all payloads and responses.
- **ORM & Database**: SQLAlchemy 2.0+ with declarative base models and `get_db` session dependency injection.
- **Authentication**: OAuth2 Bearer scheme with JWT tokens (`HS256`). Password hashing via `bcrypt` / `passlib`.
- **API Routing**: Clear prefix routing under `/api/v1` with OpenAPI documentation tags.
- **Error Handling**: Use explicit `HTTPException` error codes (`400 Bad Request`, `401 Unauthorized`, `404 Not Found`).

### 2. Frontend Standards (React & E-Commerce UI)
- **Framework**: React 19 + Vite.
- **UI & Styling**: Modern responsive Scandinavian design with glassmorphic cards, curated color palettes, smooth hover states, and dark mode support.
- **Product Presentation**: High-resolution image galleries with thumbnail selection, stock status indicators, customer reviews, ratings, and dual action buttons (**Buy Now** & **Add To Cart**).
- **State Management**: React Context for Auth (`AuthContext`), Cart (`CartContext`), and Wishlist (`WishlistContext`).
- **API Wrapper**: Service module (`src/services/api.js`) handling token injection and fallback dataset resilience.

---

## Security Guidelines
- Secret keys and JWT parameters stored in configuration.
- Password hashes never stored or returned in plain text.
- Restricted user endpoints (`/orders`, `/wishlist`, `/auth/me`) require valid Bearer token authentication.

---

## Testing & Verification Protocol
1. **Backend Verification**: Validate test suite via `python backend/tests/test_api.py`.
2. **Frontend Verification**: Build application using `npm run build` or `npx vite build` to ensure zero compilation or missing import errors.
