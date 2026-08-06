import sys
import os
import json

sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.db.session import engine, SessionLocal, Base
from app.models.models import User, Product, Coupon, Review
from app.core.security import hash_password

def seed_db():
    print("[+] Seeding Live Manga & Graphic Novel E-Commerce database...")
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        db.query(Review).delete()
        db.query(Product).delete()
        db.query(Coupon).delete()
        db.commit()

        # 1. Seed Demo & Admin Users
        demo_user = db.query(User).filter(User.email == "demo@manga.com").first()
        if not demo_user:
            demo_user = User(
                email="demo@manga.com",
                full_name="Otaku Collector",
                hashed_password=hash_password("password123"),
                is_admin=False
            )
            db.add(demo_user)
            print("  * Created Demo User: demo@manga.com / password123")

        admin_user = db.query(User).filter(User.email == "admin@manga.com").first()
        if not admin_user:
            admin_user = User(
                email="admin@manga.com",
                full_name="Manga Store Admin",
                hashed_password=hash_password("admin123"),
                is_admin=True
            )
            db.add(admin_user)
            print("  * Created Admin User: admin@manga.com / admin123")

        db.commit()
        db.refresh(demo_user)

        # 2. Seed Default Coupons
        default_coupons = [
            Coupon(
                code="AURA10",
                discount_type="percentage",
                discount_value=10.0,
                max_uses=100,
                used_count=0,
                min_order_amount=0.0,
                expiration_date="2030-12-31",
                is_active=True
            ),
            Coupon(
                code="SAVE200",
                discount_type="fixed_tk",
                discount_value=200.0,
                max_uses=50,
                used_count=0,
                min_order_amount=500.0,
                expiration_date="2030-12-31",
                is_active=True
            ),
            Coupon(
                code="OTAKU500",
                discount_type="fixed_tk",
                discount_value=500.0,
                max_uses=30,
                used_count=0,
                min_order_amount=3000.0,
                expiration_date="2030-12-31",
                is_active=True
            )
        ]
        for c in default_coupons:
            db.add(c)
        print("  * Seeded default coupons (AURA10: 10% OFF, SAVE200: 200 TK OFF, OTAKU500: 500 TK OFF)")

        # 3. Expanded 4 Live Real Manga Products
        manga_catalog = [
            {
                "name": "One Piece Box Set 4: Dressrosa to Reverie (Vols. 71-90)",
                "description": "The fourth One Piece box set contains volumes 71-90, covering the Dressrosa, Zou, Whole Cake Island, and Reverie arcs. Includes an exclusive mini-comic and double-sided color poster.",
                "price": 12500.00,
                "original_price": 14500.00,
                "category": "Box Sets",
                "image_url": "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&q=80&w=800",
                "images_json": json.dumps([
                    "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&q=80&w=800",
                    "https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&q=80&w=800"
                ]),
                "colors_json": json.dumps([
                    {"name": "Collector Box", "hex": "#dc2626"},
                    {"name": "Limited Edition", "hex": "#d97706"}
                ]),
                "dimensions_json": json.dumps({"pages": "4200 pages", "publisher": "VIZ Media", "language": "English", "isbn": "978-1974725960"}),
                "material": "Hardbound Outer Collector Box & Premium Glossy Paper",
                "care_instructions": "Store in dry bookshelf away from direct sunlight.",
                "rating": 5.0,
                "reviews_count": 2,
                "in_stock": True,
                "stock_quantity": 15,
                "is_featured": True,
                "is_new": True
            },
            {
                "name": "Berserk Deluxe Edition Volume 1",
                "description": "Have you got the guts? Kentaro Miura's Berserk has casted its enormous, dark shadow over fantasy comics and manga. Oversized 7x10 deluxe leatherette hardcover format.",
                "price": 4500.00,
                "original_price": 5200.00,
                "category": "Seinen",
                "image_url": "https://images.unsplash.com/photo-1618336753974-aae8e04506aa?auto=format&fit=crop&q=80&w=800",
                "images_json": json.dumps([
                    "https://images.unsplash.com/photo-1618336753974-aae8e04506aa?auto=format&fit=crop&q=80&w=800"
                ]),
                "colors_json": json.dumps([
                    {"name": "Embossed Leatherette Black", "hex": "#18181b"}
                ]),
                "dimensions_json": json.dumps({"pages": "696 pages", "publisher": "Dark Horse Manga", "language": "English", "isbn": "978-1506711980"}),
                "material": "Faux Leather Hardcover & Heavyweight Opaque Paper",
                "care_instructions": "Keep away from heat.",
                "rating": 5.0,
                "reviews_count": 2,
                "in_stock": True,
                "stock_quantity": 20,
                "is_featured": True,
                "is_new": False
            },
            {
                "name": "Demon Slayer Complete Box Set (Volumes 1-23)",
                "description": "The complete saga of Tanjiro and Nezuko in a magnificent collector box set featuring all 23 volumes plus an exclusive 48-page bonus booklet.",
                "price": 14200.00,
                "original_price": 16000.00,
                "category": "Box Sets",
                "image_url": "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=800",
                "images_json": json.dumps([
                    "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=800"
                ]),
                "colors_json": json.dumps([
                    {"name": "Checkered Green", "hex": "#15803d"}
                ]),
                "dimensions_json": json.dumps({"pages": "4480 pages", "publisher": "VIZ Media", "language": "English", "isbn": "978-1974725953"}),
                "material": "Hardbound Box & Art Poster",
                "care_instructions": "Store in sleeve.",
                "rating": 5.0,
                "reviews_count": 1,
                "in_stock": True,
                "stock_quantity": 10,
                "is_featured": True,
                "is_new": True
            },
            {
                "name": "Jujutsu Kaisen Volume 0",
                "description": "Yuta Okkotsu is a nervous high school student who is suffering from a serious problem—his childhood friend Rika has turned into a Curse and won't leave him alone.",
                "price": 950.00,
                "original_price": 1100.00,
                "category": "Shonen",
                "image_url": "https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&q=80&w=800",
                "images_json": json.dumps([
                    "https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&q=80&w=800"
                ]),
                "colors_json": json.dumps([
                    {"name": "Standard Edition", "hex": "#0284c7"}
                ]),
                "dimensions_json": json.dumps({"pages": "200 pages", "publisher": "VIZ Media", "language": "English", "isbn": "978-1974720149"}),
                "material": "Paperback Tankobon",
                "care_instructions": "Handle with care.",
                "rating": 5.0,
                "reviews_count": 1,
                "in_stock": True,
                "stock_quantity": 30,
                "is_featured": True,
                "is_new": False
            },
            {
                "name": "Chainsaw Man Volume 1: Dog & Chainsaw",
                "description": "Broke young man Denji makes a contract with a chainsaw devil named Pochita to pay off his deceased father's debt by hunting devils for the yakuza.",
                "price": 750.00,
                "original_price": 900.00,
                "category": "Shonen",
                "image_url": "https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&q=80&w=800",
                "images_json": json.dumps([
                    "https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&q=80&w=800"
                ]),
                "colors_json": json.dumps([
                    {"name": "Neon Orange Cover", "hex": "#ea580c"}
                ]),
                "dimensions_json": json.dumps({"pages": "192 pages", "publisher": "VIZ Media", "language": "English", "isbn": "978-1974709939"}),
                "material": "Acid-free Recycled Paper",
                "care_instructions": "Store in sleeve protection.",
                "rating": 4.88,
                "reviews_count": 175,
                "in_stock": True,
                "stock_quantity": 30,
                "is_featured": False,
                "is_new": False
            },
            {
                "name": "Attack on Titan Colossal Edition 1",
                "description": "Extremely large 7x10.5 inch omnibus format collecting volumes 1-5 of Hajime Isayama's apocalyptic giant titan epic with high-contrast inks and extra color pages.",
                "price": 4200.00,
                "original_price": 4800.00,
                "category": "Seinen",
                "image_url": "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80&w=800",
                "images_json": json.dumps([
                    "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80&w=800"
                ]),
                "colors_json": json.dumps([
                    {"name": "Colossal Red", "hex": "#dc2626"}
                ]),
                "dimensions_json": json.dumps({"pages": "960 pages", "publisher": "Kodansha Comics", "language": "English", "isbn": "978-1612629711"}),
                "material": "Heavyweight Coated Stock Paper",
                "care_instructions": "Handle with clean dry hands.",
                "rating": 4.92,
                "reviews_count": 120,
                "in_stock": True,
                "stock_quantity": 12,
                "is_featured": True,
                "is_new": True
            },
            {
                "name": "Spy x Family Volume 1: Operation Strix",
                "description": "Master spy Twilight must build a cover family to infiltrate an elite school. Unbeknownst to him, the daughter he adopts is a telepath and the wife he marries is an assassin!",
                "price": 750.00,
                "original_price": 850.00,
                "category": "Action / Adventure",
                "image_url": "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&q=80&w=800",
                "images_json": json.dumps([
                    "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&q=80&w=800"
                ]),
                "colors_json": json.dumps([
                    {"name": "Mint Green Cover", "hex": "#10b981"}
                ]),
                "dimensions_json": json.dumps({"pages": "216 pages", "publisher": "VIZ Media", "language": "English", "isbn": "978-1974715466"}),
                "material": "Standard Paperback Stock",
                "care_instructions": "Store flat.",
                "rating": 4.9,
                "reviews_count": 89,
                "in_stock": True,
                "stock_quantity": 25,
                "is_featured": False,
                "is_new": True
            },
            {
                "name": "Tokyo Ghoul Complete Box Set (Vols. 1-14)",
                "description": "Includes all 14 volumes of Sui Ishida's dark urban fantasy Tokyo Ghoul in a custom display box set featuring Kaneki, plus an exclusive double-sided poster.",
                "price": 11500.00,
                "original_price": 13200.00,
                "category": "Box Sets",
                "image_url": "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=800",
                "images_json": json.dumps([
                    "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=800"
                ]),
                "colors_json": json.dumps([
                    {"name": "Monochrome Ghoul Box", "hex": "#09090b"}
                ]),
                "dimensions_json": json.dumps({"pages": "2900 pages", "publisher": "VIZ Media", "language": "English", "isbn": "978-1974703180"}),
                "material": "Matte Coated Heavy Case",
                "care_instructions": "Avoid direct heat.",
                "rating": 4.96,
                "reviews_count": 184,
                "in_stock": True,
                "stock_quantity": 8,
                "is_featured": True,
                "is_new": False
            },
            {
                "name": "Vinland Saga Deluxe Hardcover Volume 1",
                "description": "Makoto Yukimura's epic Viking saga presented in collector 2-in-1 hardcover editions. Thorfinn pursues revenge against Askeladd, the mercenary who slew his father.",
                "price": 2400.00,
                "original_price": 2800.00,
                "category": "Seinen",
                "image_url": "https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&q=80&w=800",
                "images_json": json.dumps([
                    "https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&q=80&w=800"
                ]),
                "colors_json": json.dumps([
                    {"name": "Viking Gold Foil", "hex": "#ca8a04"}
                ]),
                "dimensions_json": json.dumps({"pages": "460 pages", "publisher": "Kodansha Comics", "language": "English", "isbn": "978-1612624204"}),
                "material": "Hardbound Linen Texture",
                "care_instructions": "Store upright.",
                "rating": 4.97,
                "reviews_count": 160,
                "in_stock": True,
                "stock_quantity": 18,
                "is_featured": True,
                "is_new": True
            },
            {
                "name": "Vagabond VizBig Edition Volume 1",
                "description": "Takehiko Inoue's legendary samurai epic detailing the life of Miyamoto Musashi. Collects 3 volumes in 1 oversized edition featuring full-color story pages.",
                "price": 2600.00,
                "original_price": 3100.00,
                "category": "Seinen",
                "image_url": "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&q=80&w=800",
                "images_json": json.dumps([
                    "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&q=80&w=800"
                ]),
                "colors_json": json.dumps([
                    {"name": "Ink Wash Style", "hex": "#27272a"}
                ]),
                "dimensions_json": json.dumps({"pages": "600 pages", "publisher": "VIZ Media", "language": "English", "isbn": "978-1421520544"}),
                "material": "Oversized Softcover Book Stock",
                "care_instructions": "Keep in protective sleeve.",
                "rating": 4.99,
                "reviews_count": 240,
                "in_stock": True,
                "stock_quantity": 14,
                "is_featured": True,
                "is_new": False
            },
            {
                "name": "Death Note Black Edition Volume 1",
                "description": "Tsugumi Ohba and Takeshi Obata's psychological thriller in a sleek 2-in-1 omnibus edition featuring black page edges and high-contrast silver foil.",
                "price": 1850.00,
                "original_price": 2200.00,
                "category": "Dark Fantasy",
                "image_url": "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=800",
                "images_json": json.dumps([
                    "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=800"
                ]),
                "colors_json": json.dumps([
                    {"name": "Jet Black Edges", "hex": "#09090b"}
                ]),
                "dimensions_json": json.dumps({"pages": "400 pages", "publisher": "VIZ Media", "language": "English", "isbn": "978-1421539644"}),
                "material": "Stained Page Edge Paperboard",
                "care_instructions": "Keep dry.",
                "rating": 4.91,
                "reviews_count": 130,
                "in_stock": True,
                "stock_quantity": 22,
                "is_featured": False,
                "is_new": True
            },
            {
                "name": "One Piece Box Set 1: East Blue to Skypiea (Vols. 1-23)",
                "description": "The original One Piece box set featuring volumes 1-23, covering Luffy's journey through East Blue, Alabasta, and Skypiea. Includes exclusive Romance Dawn pilot comic.",
                "price": 13500.00,
                "original_price": 15500.00,
                "category": "Box Sets",
                "image_url": "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&q=80&w=800",
                "images_json": json.dumps([
                    "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&q=80&w=800"
                ]),
                "colors_json": json.dumps([
                    {"name": "Straw Hat Yellow", "hex": "#eab308"}
                ]),
                "dimensions_json": json.dumps({"pages": "4800 pages", "publisher": "VIZ Media", "language": "English", "isbn": "978-1421560748"}),
                "material": "Hardbound Box & Gloss Covers",
                "care_instructions": "Store upright.",
                "rating": 5.0,
                "reviews_count": 275,
                "in_stock": True,
                "stock_quantity": 6,
                "is_featured": True,
                "is_new": False
            },
            {
                "name": "My Hero Academia Box Set 1 (Vols. 1-20)",
                "description": "Includes volumes 1-20 of Kohei Horikoshi's superhero sensation, plus an exclusive 48-page booklet and full-color poster featuring Izuku Midoriya and All Might.",
                "price": 12800.00,
                "original_price": 14200.00,
                "category": "Box Sets",
                "image_url": "https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&q=80&w=800",
                "images_json": json.dumps([
                    "https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&q=80&w=800"
                ]),
                "colors_json": json.dumps([
                    {"name": "Plus Ultra Box", "hex": "#0284c7"}
                ]),
                "dimensions_json": json.dumps({"pages": "3900 pages", "publisher": "VIZ Media", "language": "English", "isbn": "978-1974734894"}),
                "material": "High Gloss Cardstock",
                "care_instructions": "Keep away from moisture.",
                "rating": 4.89,
                "reviews_count": 92,
                "in_stock": True,
                "stock_quantity": 11,
                "is_featured": False,
                "is_new": True
            },
            {
                "name": "Kaguya-sama: Love Is War Volume 1",
                "description": "Two geniuses at an elite academy are head over heels in love, but neither will confess first! The battle of romantic wits begins in Aka Akasaka's hit romantic comedy.",
                "price": 750.00,
                "original_price": 850.00,
                "category": "Romance / Slice of Life",
                "image_url": "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&q=80&w=800",
                "images_json": json.dumps([
                    "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&q=80&w=800"
                ]),
                "colors_json": json.dumps([
                    {"name": "Crimson Heart", "hex": "#e11d48"}
                ]),
                "dimensions_json": json.dumps({"pages": "208 pages", "publisher": "VIZ Media", "language": "English", "isbn": "978-1421598468"}),
                "material": "Standard Paperback Stock",
                "care_instructions": "Store flat.",
                "rating": 4.87,
                "reviews_count": 78,
                "in_stock": True,
                "stock_quantity": 28,
                "is_featured": False,
                "is_new": True
            },
            {
                "name": "Berserk Deluxe Edition Volume 2 (Hardcover)",
                "description": "Oversized 7x10 deluxe hardcover collecting Berserk volumes 4-6. Guts joins the Band of the Hawk under Griffith's charismatic leadership.",
                "price": 3800.00,
                "original_price": 4500.00,
                "category": "Dark Fantasy",
                "image_url": "https://images.unsplash.com/photo-1618336753974-aae8e04506aa?auto=format&fit=crop&q=80&w=800",
                "images_json": json.dumps([
                    "https://images.unsplash.com/photo-1618336753974-aae8e04506aa?auto=format&fit=crop&q=80&w=800"
                ]),
                "colors_json": json.dumps([
                    {"name": "Embossed Leatherette", "hex": "#18181b"}
                ]),
                "dimensions_json": json.dumps({"pages": "704 pages", "publisher": "Dark Horse Manga", "language": "English", "isbn": "978-1506711997"}),
                "material": "Faux Leather Hardcover Binding",
                "care_instructions": "Store upright.",
                "rating": 4.98,
                "reviews_count": 188,
                "in_stock": True,
                "stock_quantity": 16,
                "is_featured": True,
                "is_new": True
            },
            {
                "name": "Chainsaw Man Box Set (Volumes 1-11)",
                "description": "Collects the complete Public Safety Arc (volumes 1-11) of Tatsuki Fujimoto's phenomenal Chainsaw Man manga in a killer custom slipcase.",
                "price": 7800.00,
                "original_price": 9200.00,
                "category": "Box Sets",
                "image_url": "https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&q=80&w=800",
                "images_json": json.dumps([
                    "https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&q=80&w=800"
                ]),
                "colors_json": json.dumps([
                    {"name": "Neon Pochita Orange", "hex": "#f97316"}
                ]),
                "dimensions_json": json.dumps({"pages": "2112 pages", "publisher": "VIZ Media", "language": "English", "isbn": "978-1974740703"}),
                "material": "Collector Hard Case",
                "care_instructions": "Store in sleeve.",
                "rating": 4.97,
                "reviews_count": 215,
                "in_stock": True,
                "stock_quantity": 12,
                "is_featured": True,
                "is_new": True
            }
        ]

        for m_data in manga_catalog:
            product = Product(**m_data)
            db.add(product)
        print(f"  * Seeded {len(manga_catalog)} live real manga products into database")

        db.commit()
        print("[SUCCESS] Live Manga E-Commerce database seeded cleanly!")
    except Exception as e:
        db.rollback()
        print(f"[ERROR] Error seeding database: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed_db()
