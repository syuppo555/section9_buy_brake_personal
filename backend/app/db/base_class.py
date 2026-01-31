# backend/app/db/base_class.py
# Base（モデルの親クラス）だけを置くファイル
# ✅ ここでは「モデルを import しない」ことがルール（循環import防止）

from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    pass
