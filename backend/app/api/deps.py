# backend/app/api/deps.py　🍇変更
"""
FastAPI Dependency
- get_db: DBセッションを返す
- get_current_user: 開発用の簡易 current_user を返す（Firebase未接続でも動作確認できる）

重要：
- 本番では Firebase Bearer Token 検証に差し替える
- 今は Week1 の「DB保存できるか」の動作確認を最優先にする
"""

from __future__ import annotations

from typing import Generator

from fastapi import Depends
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

from app.core.config import settings
from app.models.user import User


# --- DB Session の準備 ---
# settings.db_url を使う（DATABASE_URL があればそれ、無ければ部品から組み立てる）
engine = create_engine(settings.db_url, pool_pre_ping=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def get_db() -> Generator[Session, None, None]:
    """
    DB Session を yield する
    FastAPI はリクエストが終わったら finally を実行してくれる
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def get_current_user(db: Session = Depends(get_db)) -> User:
    """
    開発用：認証がまだの間だけ、DBから固定ユーザーを返す

    - users テーブルに firebase_uid='dev' がいればそれを返す
    - 無ければ作成して返す
    """
    # ✅ 追加：このログが出れば「この関数は呼ばれている」
    print("[deps] get_current_user called")
    
    user = db.query(User).filter(User.firebase_uid == "dev").first()
    if user:
        return user

    # 無ければ作る（UUIDは User モデルの default で作られる）
    user = User(
        firebase_uid="dev",
        email="dev@example.com",
        plan_status="free",
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user
