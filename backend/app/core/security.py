#backend/app/core/security.py
from __future__ import annotations

import base64
import json
import os
from functools import lru_cache

import firebase_admin
from firebase_admin import auth, credentials
from fastapi import HTTPException, status

def _initialize_firebase() -> None:
    if firebase_admin._apps:
        return
    
    base64_key = os.getenv("FIREBASE_SERVICE_ACCOUNT_BASE64")
    if not base64_key:
        raise RuntimeError("FIREBASE_SERVICE_ACCOUNT_BASE64 が設定されていません")
    
    decoded = base64.b64decode(base64_key)
    service_account_info = json.loads(decoded)

    cred = credentials.Certificate(service_account_info)
    firebase_admin.initialize_app(cred)


@lru_cache
def get_firebase_app() -> None:
    _initialize_firebase()


def verify_firebase_token(id_token: str) -> dict:
    try:
        get_firebase_app()
        decoded_token = auth.verify_id_token(id_token)
        return decoded_token
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired Firebase token",
        )