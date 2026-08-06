from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, DeclarativeBase
from app.core.config import settings

# Configure engine connect_args based on DB dialect
connect_args = {"check_same_thread": False} if "sqlite" in settings.DATABASE_URL else {}

try:
    engine = create_engine(settings.DATABASE_URL, connect_args=connect_args)
    # Test connection if postgresql
    if "postgresql" in settings.DATABASE_URL:
        with engine.connect() as conn:
            pass
except Exception as e:
    print(f"[!] Unable to connect to PostgreSQL at {settings.DATABASE_URL}. Falling back to SQLite local database.")
    settings.DATABASE_URL = "sqlite:///./manga_shop.db"
    engine = create_engine(settings.DATABASE_URL, connect_args={"check_same_thread": False})

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

class Base(DeclarativeBase):
    pass

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
