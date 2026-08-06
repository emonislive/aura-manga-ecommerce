import unittest
import json
import sys
import os

# Add backend directory to sys.path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from fastapi.testclient import TestClient
from app.main import app
from app.db.session import engine, Base, SessionLocal
from app.models.models import User, Product, Coupon

class TestMangaEcommerceAPI(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        from seed import seed_db
        seed_db()
        cls.client = TestClient(app)
        cls.db = SessionLocal()

    @classmethod
    def tearDownClass(cls):
        cls.db.close()

    def test_01_health_check(self):
        """Test root API health status"""
        response = self.client.get("/api/v1/health")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json().get("status"), "healthy")

    def test_02_get_products(self):
        """Test products catalog pagination and genre search"""
        response = self.client.get("/api/v1/products?category=Box+Sets&page=1&page_size=6")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn("items", data)
        self.assertGreaterEqual(data["total"], 1)

    def test_03_get_product_detail(self):
        """Test single manga product detail retrieval"""
        response = self.client.get("/api/v1/products/1")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["id"], 1)
        self.assertIn("One Piece", data["name"])

    def test_04_coupon_percentage(self):
        """Test applying a valid percentage coupon code AURA10 (10% OFF)"""
        payload = {"code": "AURA10", "subtotal": 12500.0}
        response = self.client.post("/api/v1/coupons/apply", json=payload)
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertTrue(data["valid"])
        self.assertEqual(data["discount_amount"], 1250.0)

    def test_05_coupon_fixed_tk(self):
        """Test applying a valid fixed TK coupon code SAVE200 (200 TK OFF)"""
        payload = {"code": "SAVE200", "subtotal": 1000.0}
        response = self.client.post("/api/v1/coupons/apply", json=payload)
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertTrue(data["valid"])
        self.assertEqual(data["discount_amount"], 200.0)

    def test_06_invalid_coupon(self):
        """Test applying an invalid coupon code"""
        payload = {"code": "INVALID_CODE_999", "subtotal": 1000.0}
        response = self.client.post("/api/v1/coupons/apply", json=payload)
        self.assertEqual(response.status_code, 400)

    def test_07_order_creation_authenticated(self):
        """Test order checkout creation with Bearer token, bKash TrxID & shipping details"""
        # 1. Login to get token
        login_res = self.client.post("/api/v1/auth/login", json={"email": "demo@manga.com", "password": "password123"})
        self.assertEqual(login_res.status_code, 200)
        token = login_res.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        # 2. Place Order
        order_payload = {
            "total_amount": 12300.0,
            "shipping_address": "House 12, Road 5, Dhanmondi, Dhaka (Inside Dhaka)",
            "payment_method": "bKash",
            "sender_account": "01700000000",
            "transaction_id": "TRX9988776655",
            "coupon_code": "SAVE200",
            "discount_amount": 200.0,
            "items": [
                {
                    "product_id": 1,
                    "quantity": 1,
                    "unit_price": 12500.0
                }
            ]
        }
        response = self.client.post("/api/v1/orders", json=order_payload, headers=headers)
        self.assertIn(response.status_code, [200, 201])
        data = response.json()
        self.assertIn("id", data)
        self.assertEqual(data["payment_method"], "bKash")
        self.assertEqual(data["transaction_id"], "TRX9988776655")
        self.assertEqual(data["coupon_code"], "SAVE200")

    def test_08_wishlist_toggle(self):
        """Test adding and removing product from user wishlist"""
        # Login
        login_res = self.client.post("/api/v1/auth/login", json={"email": "demo@manga.com", "password": "password123"})
        token = login_res.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        # Add to wishlist
        add_res = self.client.post("/api/v1/wishlist/1", headers=headers)
        self.assertIn(add_res.status_code, [200, 201])

        # Get wishlist
        get_res = self.client.get("/api/v1/wishlist", headers=headers)
        self.assertEqual(get_res.status_code, 200)
        wish_list = get_res.json()
        self.assertTrue(any(w["product_id"] == 1 for w in wish_list))

        # Remove from wishlist
        del_res = self.client.delete("/api/v1/wishlist/1", headers=headers)
        self.assertIn(del_res.status_code, [200, 204])

    def test_09_admin_order_status_update(self):
        """Test admin order status update (e.g. Processing -> Delivered)"""
        # Admin login
        admin_res = self.client.post("/api/v1/auth/login", json={"email": "admin@manga.com", "password": "admin123"})
        self.assertEqual(admin_res.status_code, 200)
        admin_token = admin_res.json()["access_token"]
        admin_headers = {"Authorization": f"Bearer {admin_token}"}

        # Update order #1 status
        status_payload = {"status": "Delivered"}
        update_res = self.client.put("/api/v1/orders/1/status", json=status_payload, headers=admin_headers)
        self.assertEqual(update_res.status_code, 200)
        self.assertEqual(update_res.json()["status"], "Delivered")

    def test_10_product_review_creation(self):
        """Test authenticated user posting a review with rating and comment"""
        login_res = self.client.post("/api/v1/auth/login", json={"email": "demo@manga.com", "password": "password123"})
        token = login_res.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        review_payload = {
            "rating": 5,
            "comment": "Outstanding collector quality! Fast shipping to Dhaka.",
            "image_url": "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&q=80&w=800"
        }
        res = self.client.post("/api/v1/products/1/reviews", json=review_payload, headers=headers)
        self.assertEqual(res.status_code, 201)
        data = res.json()
        self.assertEqual(data["rating"], 5)
        self.assertIn("Outstanding", data["comment"])

    def test_11_get_product_reviews_summary(self):
        """Test retrieving product reviews and average rating summary"""
        res = self.client.get("/api/v1/products/1/reviews")
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertIn("average_rating", data)
        self.assertIn("reviews_count", data)
        self.assertGreaterEqual(data["reviews_count"], 1)

if __name__ == "__main__":
    unittest.main()
