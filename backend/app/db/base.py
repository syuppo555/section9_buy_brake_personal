# backend/app/db/base.py
# Alembic が autogenerate でテーブルを作れるようにするための土台

from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    pass


# ✅ ここが重要：モデルを読み込んで metadata に登録する（副作用import）
# Base を作った "あと" に import するのがポイント（循環importを防ぐ）
from app.models.user import User  # noqa: F401,E402  # 使わなくても読み込みが目的
from app.models.keep import Keep  # noqa: F401,E402
from app.models.keep_event import KeepEvent  # noqa: F401,E402
from app.models.addiction_assessment import AddictionAssessment  # noqa: F401,E402
