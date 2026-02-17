# backend/app/api/deps.py
"""
FastAPI Dependency Layer

このファイルの責務：

- get_db:
    DBセッションをリクエスト単位で生成・破棄する

- get_current_user:
    Firebase ID Token を検証し、
    firebase_uid に紐づく User を返す（本番用）

設計ポリシー：

- Authorization: Bearer <Firebase ID Token> 必須
- トークン無し → 401
- トークン不正/期限切れ → 401
- firebase_uid 無し → 401
- DBにユーザーが存在しなければ → 自動作成（初回ログイン）
- 500エラーを出さない（必ず401に正規化）

セキュリティ上の重要ポイント：

- 認証エラーはすべて 401 に統一
- 他人データ取得はサービス層で user_id スコープ制御
"""

from __future__ import annotations

from typing import Generator

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

from app.core.config import settings
from app.core.security import verify_firebase_token, FirebaseTokenError, FirebaseInitializationError
from app.models.user import User
from app.repositories.user_repository import UserRepository


# ============================================================
# DB Session 設定
# ============================================================

# DATABASE_URL を元に Engine 作成
# pool_pre_ping=True:
#   接続切断が起きていた場合に自動で再接続する
engine = create_engine(settings.db_url, pool_pre_ping=True)

# セッションファクトリ
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def get_db() -> Generator[Session, None, None]:
    """
    DBセッションをリクエスト単位で提供するDependency。

    FastAPIはリクエスト終了時に finally を実行するため、
    セッションは確実に close() される。
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ============================================================
# Firebase Bearer 認証
# ============================================================

# auto_error=False にする理由：
# Authorizationヘッダーが無い場合に
# FastAPIが自動で403を返してしまうのを防ぐ。
# → 自分たちで 401 に統一するため。
bearer_scheme = HTTPBearer(auto_error=False)

def get_current_user(
        credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
        db: Session = Depends(get_db),
) -> User:
    """
    本番用 認証Dependency

    処理フロー：

    ① Authorizationヘッダー存在確認
    ② Firebase ID Token検証
    ③ firebase_uid取得
    ④ Repository経由で upsert
    """

    # --------------------------------------------------------
    # ① Authorizationヘッダー確認
    # --------------------------------------------------------
    if credentials is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authorization header missing",
        )
    
    id_token = credentials.credentials

    # --------------------------------------------------------
    # ② Firebaseトークン検証
    # --------------------------------------------------------
    try:
        decoded_token = verify_firebase_token(id_token)
    except (FirebaseTokenError, FirebaseInitializationError):
        # verify側で発生した例外を500にせず401に正規化
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired Firebase token",
        )
    
    # --------------------------------------------------------
    # ③ Firebase UID取得
    # --------------------------------------------------------
    firebase_uid = decoded_token.get("uid")
    email = decoded_token.get("email")

    if not firebase_uid:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Firebase UID not found",
        )
    
    # --------------------------------------------------------
    # ④ Repository経由で upsert
    # --------------------------------------------------------
    repo = UserRepository(db)
    user = repo.upsert_from_firebase(firebase_uid, email)
    
    return user
