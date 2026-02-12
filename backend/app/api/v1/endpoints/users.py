from __future__ import annotations

from typing import Any, Mapping, Optional

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.models.user import User
from app.schemas.user import MeOut, MePatchIn

# Firebase Admin
import firebase_admin
from firebase_admin import auth as firebase_auth,credentials
import os
import json

router = APIRouter()


def _pick(mapping_or_obj: Any, key: str) -> Optional[str]:
    """dictでもORMでもNoneでも落ちない取り出し"""
    if mapping_or_obj is None:
        return None
    if isinstance(mapping_or_obj, Mapping):
        v = mapping_or_obj.get(key)
        return v if isinstance(v, str) and v else None
    v = getattr(mapping_or_obj, key, None)
    return v if isinstance(v, str) and v else None


def _get_or_create_user(db: Session, firebase_uid: str, email: str | None) -> User:
    q = select(User).where(User.firebase_uid == firebase_uid)
    user = db.execute(q).scalar_one_or_none()

    if user is None:
        user = User(firebase_uid=firebase_uid, email=email)

        # plan_status がモデルにあるなら安全に初期化（無い場合は触らない）
        if hasattr(user, "plan_status") and getattr(user, "plan_status", None) is None:
            setattr(user, "plan_status", "free")

        db.add(user)
        db.flush()

    # email は変わることがあるので上書き
    if email and getattr(user, "email", None) != email:
        user.email = email
        db.flush()

    return user


@router.get("/me", response_model=MeOut)
def get_me(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    # Firebase検証版: uid / devスタブ版: firebase_uid のどちらでも拾えるように
    firebase_uid = _pick(current_user, "uid") or _pick(current_user, "firebase_uid")
    email = _pick(current_user, "email")

    if not firebase_uid:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Missing auth user")

    user = _get_or_create_user(db, firebase_uid=firebase_uid, email=email)

    db.commit()
    db.refresh(user)
    return user


@router.patch("/me", response_model=MeOut)
def patch_me(
    body: MePatchIn,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    firebase_uid = _pick(current_user, "uid") or _pick(current_user, "firebase_uid")
    email = _pick(current_user, "email")

    if not firebase_uid:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Missing auth user")

    user = _get_or_create_user(db, firebase_uid=firebase_uid, email=email)

    if body.keep_duration_hours is not None:
        if body.keep_duration_hours not in (24, 72, 192, 336):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="keep_duration_hours must be one of [24,72,192,336]",
            )
        user.keep_duration_hours = body.keep_duration_hours
        db.flush()

    db.commit()
    db.refresh(user)
    return user
