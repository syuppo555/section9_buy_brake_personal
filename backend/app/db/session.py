# backend/app/db/session.py
# DBと話すための「入口（Session）」を作る場所

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.core.config import settings

# settings.db_url は
# - DATABASE_URL があればそれ
# - なければ POSTGRES_* から組み立て
DATABASE_URL = settings.db_url

engine = create_engine(DATABASE_URL, future=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()