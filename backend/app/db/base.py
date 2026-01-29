# backend/app/db/base.py
from sqlalchemy.orm import DeclarativeBase

class Base(DeclarativeBase):
    pass

# ↓ ここが重要：モデルを読み込んで metadata に登録する
# models を作ったら import を追加していく
# 例）from app.models.user import User
#     from app.models.keep import Keep
#     from app.models.keep_event import KeepEvent
