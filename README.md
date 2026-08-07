# Aura Manga — High-End Editorial Manga & Graphic Novel E-Commerce Platform

A modern, high-end editorial e-commerce platform built for Manga collectors and graphic novel enthusiasts. Featuring a **Python FastAPI REST Backend** (SQLAlchemy ORM, PostgreSQL/SQLite, JWT Bearer Auth, Pydantic v2) and a **React 19 + Vite Frontend** (TailwindCSS, DaisyUI, Glassmorphic UI, Dynamic Hero Auto-Slider, Admin Slider Manager, Bangladesh District City Analytics, Real Product Reviews Ecosystem, Mobile Banking Payment TrxID, Coupon Code Generator, Order Tracking).

---

## User Interface Showcase

### Homepage (Dark & Light Mode)

<p align="center">
  <img src="ui-images/homepage-dark.png" width="650" alt="Homepage Dark Mode" />
  <br /><br />
  <img src="ui-images/homepage-light.png" width="650" alt="Homepage Light Mode" />
</p>

---

### Item Details Page

<p align="center">
  <img src="ui-images/item-details-dark.png" width="650" alt="Item Details Dark Mode" />
  <br /><br />
  <img src="ui-images/item-details-light.png" width="650" alt="Item Details Light Mode" />
</p>

---

### Product Catalog & Shop

<p align="center">
  <img src="ui-images/product-dark.png" width="650" alt="Product Catalog Dark Mode" />
  <br /><br />
  <img src="ui-images/product-light.png" width="650" alt="Product Catalog Light Mode" />
</p>

---

### Admin Control Panel

<p align="center">
  <img src="ui-images/admin-panel.png" width="650" alt="Admin Dashboard Panel" />
</p>

---

### About Us & Brand Story

<p align="center">
  <img src="ui-images/about-dark.png" width="650" alt="About Us Dark Mode" />
  <br /><br />
  <img src="ui-images/about-light.png" width="650" alt="About Us Light Mode" />
</p>


---

## Tech Stack

### Frontend Architecture
- **Framework**: React 19 + Vite
- **Styling & UI**: TailwindCSS v4 + DaisyUI component framework
- **Icons**: Lucide React (`lucide-react`)
- **Routing**: React Router DOM v7 (`react-router-dom`)
- **State Management**: React Context API (`AuthContext`, `CartContext`, `WishlistContext`)
- **HTTP Client**: Custom Fetch API REST Wrapper (`src/services/api.js`)

### Backend Architecture
- **Framework**: Python 3.10+ FastAPI (ASGI)
- **Environment Management**: Conda / Miniconda
- **Database ORM**: SQLAlchemy 2.0+ with declarative base models
- **Database Engines**: SQLite (Local Dev) / PostgreSQL (Production ready)
- **Data Validation**: Strict Pydantic v2 schemas
- **Authentication**: OAuth2 Password Bearer scheme with JWT tokens (`HS256`) & `bcrypt` password hashing (`passlib`)
- **Web Server Gateway**: Uvicorn ASGI server
- **Testing**: Python `unittest` + FastAPI `TestClient`

---



## Key Features Breakdown

### Frontend Features (React 19 + Vite)
- **Editorial Scandinavian Aesthetic**: High-end minimalist dark/light design with glassmorphic cards, sharp square borders (`rounded-none`), clean rounded buttons (`rounded-xl`), and micro-animations.
- **Dark / Light Mode Toggle**: Seamless theme switcher persisted in `localStorage` with light/dark adaptive tokens across all UI banners, cards, checkout, and navigation.
- **Global Toast Notification System**: Floating glassmorphic toast notifications with product thumbnails, title badges, and direct action triggers ("View Cart", "View Wishlist", "View Order Details").
- **Persistent Wishlist & Slide-Out Drawer**: Wishlist stored in `localStorage` (`manga_wishlist`) with dedicated slide-over `WishlistDrawer` component and one-click move-to-cart actions.
- **Min-Max Catalog Price Filtering**: Dual range sliders and numeric inputs on the catalog page allowing precise price boundaries (`minPrice` and `maxPrice`).
- **Per-Item 1-to-5 Star Review Breakdown**: Interactive rating distribution bar chart and star filter buttons (`All`, `5★`, `4★`, `3★`, `2★`, `1★`) on product detail pages.
- **Checkout UX & Digits-Only Phone Input**: Enforced numeric phone input (`replace(/\D/g, "")`), auto-sliding shipping zone selector (Inside Dhaka 80 TK vs Outside Dhaka 120 TK), and grouped payment options (**Online Payment** vs **Cash on Delivery**).
- **My Orders Spending Analytics & Item Detail Links**: Cumulative total spending scorecard (`৳ BDT`), total orders count, active delivery tracking, and clickable manga titles redirecting directly to item detail pages.
- **Top Navigation Bar**: Standardized e-commerce navigation structure (**Home**, **Products**, **About Us**, **Contact**).
- **Homepage Hero Auto-Slider**: Dynamic auto-sliding hero cards cycling every 4 seconds with Next/Previous arrows, indicator dots, price tags, and live volume links.
- **Trending Manga Auto-Slider**: Interactive auto-slider showcasing top-bought and admin-featured volumes with genre filters (`All`, `Shonen`, `Seinen`, `Dark Fantasy`, `Box Sets`).
- **Product Cards Action Buttons**: Dual action buttons on every product card in List Page and Home Page:
  - **Buy Now**: Adds item to cart and redirects straight to checkout/payment.
  - **Add To Cart**: Adds item to cart drawer.
- **Customer Testimonials Slider**: Auto-sliding testimonial carousel filtered strictly to 4 & 5-star ratings and capped at the top 10 recent customer comments with hover pause functionality.
- **Universal Image Format Support**: Universal drag-and-drop & directory file selection supporting all image formats (`PNG`, `JPG`, `JPEG`, `WebP`, `AVIF`, `GIF`, `SVG`, `BMP`, `HEIC`, `TIFF`, `ICO`).
- **Bangladesh City Delivery Selection**: District selection covering all Bangladesh divisions/districts for precise admin location-based sales tracking.
- **Payment Gateway Integration**: Direct checkout matching Bangladesh payment standards (`bKash`, `Nagad`, `Rocket`, `Cash on Delivery`) featuring:
  - Account Number Copy button.
  - Merchant payment instructions.
  - Customer Sender Phone Number input.
  - Transaction ID (`Trx ID`) verification input.
- **Coupon Code System**: Dynamic promo system supporting percentage `%` discounts or fixed `TK` savings (`AURA10` for 10% OFF, `SAVE200` for 200 TK OFF, `OTAKU500` for 500 TK OFF) with atomic usage counter tracking.
- **Consistent About Us & Contact Us Pages**: Scandinavian editorial layout with store location (Dhanmondi, Dhaka), support phone (`+880 1783-920192`), business hours, and direct inquiry form.

---

### Backend & Admin Features (Python FastAPI + Admin Control Hub)
- **MVC Architecture**: Strict separation of database Models ([models.py](file:///C:/Users/Emon/Downloads/Compressed/Furniture_shop_FE-main/backend/app/models/models.py)), validation Schemas ([schemas.py](file:///C:/Users/Emon/Downloads/Compressed/Furniture_shop_FE-main/backend/app/schemas/schemas.py)), and REST Controllers ([api/v1/](file:///C:/Users/Emon/Downloads/Compressed/Furniture_shop_FE-main/backend/app/api/v1)).
- **JWT Bearer Authentication**: OAuth2 Password bearer scheme with `HS256` signed tokens and `bcrypt` password hashing.
- **PostgreSQL / SQLite Database Engine**: Configured via `DATABASE_URL` with automatic engine fallback.
- **Strict Pydantic v2 Validation**: Typed request payloads and response contracts for catalog pagination, reviews, coupons, wishlist, hero banners, and orders.
- **Smart Admin Control Hub (`/admin`)**:
  - **Instant Global Search Toolbar**: Real-time search bar filtering orders (by Order ID, Customer Phone, City, Payment Method, or Trx ID) and catalog items (by Title, Category, ID) in real time without manual navigation.
  - **One-Click Status Filter Chips**: Quick status filter buttons (`All Orders`, `Processing Only`, `Delivered Only`) to isolate pending dispatches instantly.
  - **Sales Velocity Ranking Matrix**: Ranks all catalog items dynamically from **#1 Bestseller** down to **#N Least Sold** based on cumulative sales volume.
  - **Poor Performers Stock-to-Sales Warning**: Automatically flags items with high unsold stock relative to low customer demand (e.g. 0 or 1 sales with stock ≥ 5) for promotional discounting.
  - **Product Performance & Review Analytics**: Dedicated ratings tab displaying store satisfaction scorecards (High Performers ≥ 4.5★ vs Needs Attention < 4.0★) and 1-to-5 star customer review feeds.
  - **Detailed Order Timestamps**: Complete date & time timestamps (`Aug 7, 2026, 10:45 PM`) for order placement and specific **Returned At / Cancelled At** status updates.
  - **Product Catalog Management**: Create, edit, and delete Manga products with `is_trending` flags.
  - **Hero Slider Manager**: Add and delete custom homepage hero slide cards with custom image URLs, titles, badges, prices, and links.
  - **City Sales Analytics**: Track most selling products by Bangladesh cities/districts (`/api/v1/orders/analytics/by-city`).
  - **Drag & Drop Multi-Image Uploader**: Upload multiple cover photos simultaneously via `/api/v1/products/upload-images`.
  - **Coupon Code Generator**: Create promo coupons with percentage or fixed TK values, max usage limits, and real-time usage counter increments.
  - **Order Tracking System**: Pipeline status manager (`Processing`, `Shipped`, `Delivered`, `Cancelled`, `Returned`).

---

## Repository Structure

```
.
├── README.md                  # Project overview & documentation (this file)
├── backend/                   # Python FastAPI REST Backend
│   ├── app/
│   │   ├── api/               # Router controllers (/auth, /products, /orders, /coupons, /wishlist, /hero-banners)
│   │   ├── core/              # Security (JWT, bcrypt) & Config
│   │   ├── db/                # SQLAlchemy engine & session factory
│   │   ├── models/            # ORM models (User, Product, Review, Order, Coupon, Wishlist, HeroBanner)
│   │   ├── schemas/           # Pydantic v2 validation schemas
│   │   └── main.py            # FastAPI entry point & CORS
│   ├── tests/                 # Automated unit test suite (test_api.py)
│   ├── uploads/               # Uploaded media assets
│   ├── BACKEND.md             # Backend architecture documentation
│   ├── manga_shop.db          # SQLite database file
│   ├── requirements.txt       # Backend Python dependencies
│   └── seed.py                # Database seed script
└── frontend/                  # React 19 + Vite Frontend
    ├── public/                # Static public assets (images)
    ├── src/
    │   ├── assets/            # CSS, images & SVGs
    │   ├── components/        # UI components & 3D canvases
    │   ├── context/           # AuthContext, WishlistContext
    │   ├── data/              # Static dataset fallbacks
    │   ├── services/          # API Client wrapper (api.js)
    │   └── views/             # Pages, TopNavbar, HeroSection, CartContext, AdminDashboard
    ├── .agents/               # Agent guidelines & project configuration
    ├── AGENTS.md              # Workspace agent guidelines & standards
    ├── DEVELOPER_GUIDELINES.md# Technical reference & API specifications
    ├── FRONTEND.md            # Frontend architecture documentation
    ├── SQA_REPORT.md          # Software Quality Assurance audit report
    ├── eslint.config.js       # ESLint configuration
    ├── index.html             # HTML entry point
    ├── package.json           # Frontend dependencies & scripts
    ├── tailwind.config.js     # Tailwind CSS styling config
    └── vite.config.js         # Vite configuration
```

---

## API Endpoints Summary (`/api/v1`)

| Module | HTTP Method | Endpoint | Access | Description |
|---|---|---|---|---|
| **Health** | `GET` | `/api/v1/health` | Public | Service health status check |
| **Auth** | `POST` | `/api/v1/auth/register` | Public | Register new user account |
| **Auth** | `POST` | `/api/v1/auth/login` | Public | Authenticate user & return JWT Bearer token |
| **Auth** | `GET` | `/api/v1/auth/me` | User | Get current logged-in profile |
| **Auth** | `POST` | `/api/v1/auth/make-me-admin` | User | Promote current user account to Admin |
| **Products**| `GET/POST` | `/api/v1/products/seed` | Public | Trigger database seeding of 50 manga titles |
| **Products**| `GET` | `/api/v1/products` | Public | Paginated catalog list, genre filter & trending items |
| **Products**| `GET` | `/api/v1/products/{id}` | Public | Single Manga product details |
| **Products**| `GET` | `/api/v1/products/{id}/reviews` | Public | Get real customer reviews & average rating |
| **Products**| `POST` | `/api/v1/products/{id}/reviews` | User | Submit product review (1-5 stars, comment, photo URL) |
| **Products**| `GET` | `/api/v1/products/reviews/all` | Public | All recent reviews across platform |
| **Products**| `POST` | `/api/v1/products/upload-images` | Admin | Multi-image drag & drop file uploader |
| **Products**| `POST` | `/api/v1/products` | Admin | Create new Manga product |
| **Products**| `PUT` | `/api/v1/products/{id}` | Admin | Update existing product |
| **Products**| `DELETE`| `/api/v1/products/{id}` | Admin | Delete product |
| **Coupons** | `POST` | `/api/v1/coupons/apply` | Public | Validate & apply coupon code with usage tracking |
| **Coupons** | `GET` | `/api/v1/coupons` | Admin | Get list of all coupons |
| **Coupons** | `POST` | `/api/v1/coupons` | Admin | Generate new coupon code |
| **Coupons** | `DELETE`| `/api/v1/coupons/{id}` | Admin | Delete coupon code |
| **Orders**  | `POST` | `/api/v1/orders` | User | Checkout order with TrxID, city & shipping details |
| **Orders**  | `GET` | `/api/v1/orders` | User | Get logged-in user order history |
| **Orders**  | `GET` | `/api/v1/orders/admin/all` | Admin | Get all system orders |
| **Orders**  | `GET` | `/api/v1/orders/analytics/by-city` | Admin | City sales distribution analytics |
| **Orders**  | `PUT` | `/api/v1/orders/{id}/status` | Admin | Update order status (Processing/Delivered/etc) |
| **Wishlist**| `GET` | `/api/v1/wishlist` | User | Get user saved items |
| **Wishlist**| `POST` | `/api/v1/wishlist/{productId}` | User | Add product to wishlist |
| **Wishlist**| `DELETE`| `/api/v1/wishlist/{productId}` | User | Remove product from wishlist |

---

## Deployment & Hosting

### 1. Backend Deployment (Render.com)
The FastAPI backend is configured for deployment on **Render.com** (Free Tier):
- **Blueprint Specs**: [`render.yaml`](file:///c:/Users/Emon/Downloads/Compressed/aura-manga-ecommerce/render.yaml) & [`backend/render.yaml`](file:///c:/Users/Emon/Downloads/Compressed/aura-manga-ecommerce/backend/render.yaml)
- **Web Service**: Python 3.11 with `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- **Database**: PostgreSQL database (`aura-manga-db`)
- **Auto-Seeding**: Automatically seeds 50 real manga volumes on startup if empty, or via `GET/POST /api/v1/products/seed`

### 2. Frontend Deployment (Vercel)
The React 19 + Vite frontend is configured for deployment on **Vercel** (Free Tier):
- **Vercel Specs**: [`vercel.json`](file:///c:/Users/Emon/Downloads/Compressed/aura-manga-ecommerce/vercel.json) & [`frontend/vercel.json`](file:///c:/Users/Emon/Downloads/Compressed/aura-manga-ecommerce/frontend/vercel.json) with SPA URL rewrites
- **Root Directory**: `frontend`
- **Framework**: `Vite`
- **Build Command**: `npm run build`
- **Environment Variable**: `VITE_API_BASE_URL=https://aura-manga-backend.onrender.com/api/v1`

---

## How to Run the Project

### 1. Backend Setup (FastAPI Server with Conda Environment)

> [!IMPORTANT]
> Always run the backend inside an isolated **Conda environment** to ensure package dependency safety and avoid system Python conflicts.

```bash
# 1. Create Conda environment (Python 3.10+)
conda create -n manga_env python=3.10

# 2. Activate Conda environment
conda activate manga_env

# 3. Navigate to backend directory
cd backend

# 4. Install backend dependencies
pip install -r requirements.txt

# 5. Seed SQLite database with sample catalog & admin user
python seed.py

# 6. Start FastAPI development server (runs on http://localhost:8000)
uvicorn app.main:app --reload --port 8000
```

### 2. Frontend Setup (React 19 + Vite)

```bash
# Navigate to frontend directory
cd frontend

# Install Node dependencies
npm install

# Start Vite local development server (runs on http://localhost:5173)
npm run dev
```

---

## Testing & Quality Assurance

1. **Backend Automated Test Suite**:
   ```bash
   C:\Users\Emon\miniconda3\python.exe backend/tests/test_api.py
   ```
   **Output**: `Ran 11 tests in 2.339s OK (100% Pass Rate)`

2. **Frontend Production Build**:
   ```bash
   cd frontend
   npm run build
   ```
   **Output**: `1711 modules transformed in 3.68s (0 errors)`
