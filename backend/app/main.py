import sys
import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.core.config import settings
from app.db.session import engine, Base
from app.api.v1 import auth, products, orders, wishlist, coupons, contact

Base.metadata.create_all(bind=engine)

# Auto-seed database with 50 manga titles if empty or incomplete
try:
    from app.db.session import SessionLocal
    from app.models.models import Product
    from seed_50_manga import seed_50_manga
    _db = SessionLocal()
    _count = _db.query(Product).count()
    if _count < 10:
        print(f"[+] Database has {_count} products. Auto-seeding 50 manga titles...")
        seed_50_manga()
    _db.close()
except Exception as _e:
    print(f"[!] Auto-seed check error: {_e}")

# Ensure uploads directory exists
UPLOADS_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "uploads")
os.makedirs(UPLOADS_DIR, exist_ok=True)

app = FastAPI(
    title="Aura Manga E-Commerce API",
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    description="FastAPI Backend powering Manga & Graphic Novel E-Commerce with Bearer Auth, Catalog Search, Coupons, Wishlist, and Checkout.",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_origin_regex=r"https?://.*",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/uploads", StaticFiles(directory=UPLOADS_DIR), name="uploads")

app.include_router(auth.router, prefix=settings.API_V1_STR)
app.include_router(products.router, prefix=settings.API_V1_STR)
app.include_router(orders.router, prefix=settings.API_V1_STR)
app.include_router(wishlist.router, prefix=settings.API_V1_STR)
app.include_router(coupons.router, prefix=settings.API_V1_STR)
app.include_router(contact.router, prefix=settings.API_V1_STR)

@app.get("/")
def root():
    return {
        "message": "Welcome to Aura Manga E-Commerce API",
        "documentation": "/docs",
        "version": "1.0.0",
        "status": "active"
    }

@app.get(f"{settings.API_V1_STR}/health", tags=["Health"])
def health_check():
    return {"status": "healthy", "service": "Aura Manga E-Commerce API", "version": "1.0.0"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="127.0.0.1", port=8000, reload=True)
