#backend/app/core/security.py
"""
Security Layer

責務:
- Firebase Admin SDK 初期化
- Firebase ID Token の検証

注意:
- FastAPI（HTTPException）には依存しない
- 例外は純粋な Python Exception として上げる
- HTTPレスポンス変換は deps 層で行う
"""

from __future__ import annotations

import base64
import json
import os
from functools import lru_cache

import firebase_admin
from firebase_admin import auth, credentials


# ============================================================
# Custom Exceptions
# ============================================================

class FirebaseInitializationError(Exception):
    """Firebase初期化失敗"""
    pass

class FirebaseTokenError(Exception):
    """Firebase ID Token 検証失敗"""
    pass

# ============================================================
# Firebase 初期化
# ============================================================

def _initialize_firebase() -> None:
    """
    Firebase Admin SDK を初期化。
    すでに初期化済みの場合は何もしない。
    """

    if firebase_admin._apps:
        return
    
    base64_key = os.getenv("FIREBASE_SERVICE_ACCOUNT_BASE64")
    if not base64_key:
        raise FirebaseInitializationError(
            "FIREBASE_SERVICE_ACCOUNT_BASE64 is not set"
        )
    
    try:
        decoded = base64.b64decode(base64_key)
        service_account_info = json.loads(decoded)

        cred = credentials.Certificate(service_account_info)
        firebase_admin.initialize_app(cred)

    except Exception as e:
        raise FirebaseInitializationError(
            f"Firebase initialization failed: {str(e)}"
        ) from e


@lru_cache
def get_firebase_app() -> None:
    """
    Firebaseアプリを初期化（1回のみ）。
    """
    _initialize_firebase()


# ============================================================
# ID Token 検証
# ============================================================

def verify_firebase_token(id_token: str) -> dict:
    """
    Firebase ID Token を検証し、
    decoded token を返す。

    失敗時は FirebaseTokenError を投げる。
    """

    try:
        get_firebase_app()
        decoded_token = auth.verify_id_token(id_token)
        return decoded_token
    
    except Exception as e:
        raise FirebaseTokenError(
            f"Invalid or expired Firebase token: {str(e)}"
        ) from e