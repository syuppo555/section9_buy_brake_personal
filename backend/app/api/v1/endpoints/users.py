# backend/app/api/v1/endpoints/users.py
"""
Users API

責務:
- 認証済みユーザー情報の取得
- ユーザー設定の更新（例: keep_duration_hours）

前提:
- /api/v1 以下は router レベルで認証必須
- get_current_user は常に User モデルを返す
- ユーザーの自動作成は deps 層で実施済み
"""

from __future__ import annotations

from typing import Any, Mapping, Optional

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.models.user import User
from app.schemas.user import MeOut, MePatchIn


router = APIRouter()

# ============================================================
# GET /api/v1/users/me
# ============================================================

@router.get("/me", response_model=MeOut)
def get_me(current_user: User = Depends(get_current_user)):
    """
    認証済みユーザーの情報を返す。

    - Firebaseトークン検証済み
    - DBに存在しない場合は deps 層で自動作成済み
    """
    return current_user

# ============================================================
# PATCH /api/v1/users/me
# ============================================================

@router.patch("/me", response_model=MeOut)
def patch_me(
    body: MePatchIn,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    ユーザー設定の更新。

    現在対応:
    - keep_duration_hours の更新

    バリデーション:
    - 許可値: 24, 72, 192, 336
    """

    # -----------------------------
    # keep_duration_hours 更新
    # -----------------------------
    if body.keep_duration_hours is not None:
        if body.keep_duration_hours not in (24, 72, 192, 336):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="keep_duration_hours must be one of [24, 72, 192, 336]",
            )
        
        current_user.keep_duration_hours = body.keep_duration_hours

    # -----------------------------
    # DB反映
    # -----------------------------
    db.commit()
    db.refresh(current_user)

    return current_user


