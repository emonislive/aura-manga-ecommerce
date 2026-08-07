# React Frontend Architecture & Documentation (FRONTEND.md)

Welcome to the **Aura Manga E-Commerce Frontend Documentation**. This document describes the frontend setup, component structure, state management, design system, API integration, and development guidelines.

---

## Technology Stack & Frameworks

- **Framework**: React 19 + Vite.
- **Styling**: TailwindCSS v4 + DaisyUI component utilities.
- **Icons**: Lucide React (`lucide-react`).
- **Routing**: React Router DOM v7 (`react-router-dom`).
- **HTTP API Client**: Native Fetch API wrapper with token injection (`src/services/api.js`).

---

## Directory Structure

```
frontend/
├── public/                    # Static public assets (images)
├── src/
│   ├── assets/                # Styling, images & SVGs
│   ├── components/            # UI components & 3D canvas elements
│   ├── context/
│   │   ├── AuthContext.jsx    # JWT Authentication state & local storage token
│   │   ├── ThemeContext.jsx   # Dark / Light theme state & toggle handler
│   │   └── WishlistContext.jsx# User Wishlist state & backend sync
│   ├── data/                  # Static dataset fallbacks
│   ├── services/
│   │   └── api.js             # FastAPI backend REST client wrapper
│   └── views/
│       ├── components/
│       │   ├── Context/       # CartContext state provider
│       │   ├── GlobalComponent/# TopNavbar, Footer, ListCard
│       │   └── HomePage/      # HeroSection, CustomerReview, ReliabilitySection
│       └── pages/
│           ├── HomePage.jsx   # E-Commerce Landing & Collections Page
│           ├── ListPage.jsx   # Shop catalog with search, price slider & filters
│           ├── ItemDetailsPage.jsx# Product detail with multi-photo gallery & specs
│           ├── LoginPage.jsx  # JWT Auth Sign-In Form
│           ├── RegisterPage.jsx# User Registration Form
│           ├── OrdersPage.jsx # Order History & Tracking
│           ├── CheckoutPage.jsx# Cart & Delivery Address Checkout
│           ├── PaymentPage.jsx# Payment method selection
│           └── AdminDashboard.jsx# Admin Control Panel
│   ├── App.jsx                # Route registration & Context Providers wrapper
│   ├── main.jsx               # Vite entry point
│   └── index.css              # Global Tailwind CSS entry
├── .agents/                   # Workspace agent guidelines & configuration
├── .gitignore                 # Git ignore rules for frontend
├── AGENTS.md                  # Workspace agent guidelines & standards
├── DEVELOPER_GUIDELINES.md    # Technical reference & API specifications
├── FRONTEND.md                # Frontend architecture documentation (this file)
├── SQA_REPORT.md              # Software Quality Assurance audit report
├── eslint.config.js           # ESLint configuration
├── index.html                 # HTML application entry point
├── package.json               # Frontend dependencies & scripts
├── tailwind.config.js         # Tailwind CSS styling config
└── vite.config.js             # Vite configuration
```

---

## State Management & Contexts

### 1. `AuthContext.jsx`
- **Location**: `src/context/AuthContext.jsx`
- **Functions**: `login(email, password)`, `register(email, password, fullName)`, `logout()`.
- **State**: `user`, `token`, `loading`.
- **Token Persistence**: Token saved in `localStorage.getItem("manga_shop_token")` and injected into HTTP Bearer headers.

### 2. `ThemeContext.jsx`
- **Location**: `src/context/ThemeContext.jsx`
- **Functions**: `toggleTheme()`.
- **State**: `theme` (`"dark"` or `"light"`).
- **Persistence**: Saved in `localStorage.getItem("theme")` and dynamically applies `.dark` class to document root.

### 3. `CartContext.jsx`
- **Location**: `src/views/components/Context/CartContext.jsx`
- **Functions**: `add(item)`, `inc(id)`, `dec(id)`, `remove(id)`, `clearCart()`.
- **State**: `items`, `totalCount`, `subtotal`.

### 4. `WishlistContext.jsx`
- **Location**: `src/context/WishlistContext.jsx`
- **Functions**: `toggleWishlist(product)`, `isInWishlist(productId)`.
- **State**: `wishlistItems`.
- **Backend Sync**: Synchronizes saved items directly with FastAPI `/api/v1/wishlist` endpoints.

---

## API Client Integration (`src/services/api.js`)

All HTTP communication with the Python FastAPI backend is centralized in `src/services/api.js`:

```javascript
import { api } from "../services/api";

// Example: Fetch catalog with filtering & search
const catalog = await api.getProducts({
  category: "Shonen",
  search: "berserk",
  min_price: 100,
  max_price: 1000,
  sort_by: "price_asc"
});
```

---

## Component & Page Breakdown

### 1. Navigation Header (`TopNavbar.jsx`)
- Sticky top header with brand logo, search input, genre category links, wishlist counter badge, interactive mini-cart drawer, and user profile / login dropdown.

### 2. Homepage (`HomePage.jsx` & `HeroSection.jsx`)
- Promotional hero auto-slider banner cycling top volumes with CTA buttons.
- Genre Collection grids (Shonen, Seinen, Dark Fantasy, Romance, Box Sets).
- Featured & Trending Manga Catalog grid with Wishlist toggle.
- Promotional sale discount banner & customer reviews slider.

### 3. Product Details Page (`ItemDetailsPage.jsx`)
- High-resolution multi-photo volume cover gallery with thumbnail selection.
- Stock availability indicator & volume quantity selector.
- Detailed volume details (author, publisher, page count, format, language).
- Add to Wishlist & Add to Cart controls.

### 4. Catalog Shop Page (`ListPage.jsx`)
- Live search query input.
- Genre category filter sidebar (`All`, `Shonen`, `Seinen`, `Dark Fantasy`, `Box Sets`) & max price range slider (৳100 - ৳5000).
- Sort parameters dropdown (Newest, Price Low-High, Price High-Low, Highest Rated).

### 5. My Orders Page (`OrdersPage.jsx`)
- Order history list displaying order status (Processing, Shipped, Delivered), order total amount, delivery district/city, payment TrxID, and purchased volume breakdown.

### 6. Checkout & Payment Pages (`CheckoutPage.jsx` & `PaymentPage.jsx`)
- Cart items breakdown, coupon code application form (`AURA10`, `SAVE200`), and Bangladesh delivery district selection.
- Payment gateway selection matching Bangladesh payment standards (`bKash`, `Nagad`, `Rocket`, `Cash on Delivery`) with account copy button, sender phone input, and TrxID verification.

### 7. About Us & Contact Pages (`AboutUsPage.jsx` & `ContactUsPage.jsx`)
- Scandinavian editorial layout with physical store location (Dhanmondi, Dhaka), support contact phone (`+880 1783-920192`), business operating hours, and inquiry form.

### 8. Admin Control Dashboard (`AdminDashboard.jsx`)
- Product catalog management (create, edit, delete volumes).
- Bangladesh city/district sales analytics distribution.
- Coupon code generator and usage limit tracker.
- Order pipeline tracking status manager (`Processing`, `Shipped`, `Delivered`, `Cancelled`).

---

## Development Setup Commands

```bash
# Install NPM dependencies
npm install

# Start Vite local development server
npm run dev

# Build production bundle
npm run build
```

---

## Deployment (Vercel)

The frontend is configured for instant deployment on **Vercel** (Free Tier):
- **Configuration**: [`vercel.json`](file:///c:/Users/Emon/Downloads/Compressed/aura-manga-ecommerce/frontend/vercel.json) with client SPA routing rules.
- **Root Directory**: `frontend`
- **Framework**: `Vite`
- **Build Command**: `npm run build`
- **Environment Variable**: Set `VITE_API_BASE_URL` to `https://aura-manga-backend.onrender.com/api/v1` in Vercel settings.
