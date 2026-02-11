# backend/app/api/v1/endpoints/users.py
from __future__ import annotations

from typing import Any, Mapping, Optional

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.models.user import User
from app.schemas.user import MeOut, MePatchIn

router = APIRouter()


def _pick(mapping_or_obj: Any, key: str) -> Optional[str]:
    """
    get_current_user の戻り値が dict でもオブジェクトでも None でも落ちない取り出し。
    """
    if mapping_or_obj is None:
        return None
    if isinstance(mapping_or_obj, Mapping):
        v = mapping_or_obj.get(key)
        return v if isinstance(v, str) and v else None
    v = getattr(mapping_or_obj, key, None)
    return v if isinstance(v, str) and v else None


def _resolve_auth_identity(current_user: Any) -> tuple[Optional[str], Optional[str]]:
    """
    互換レイヤー:
      - 将来: current_user が {"uid": "...", "email": "..."} を返す（Firebase検証後）
      - 現在: current_user が User(firebase_uid=...) を返す（devスタブ）
    のどちらでも動くように uid/firebase_uid を吸収する。

    戻り値:
      (firebase_uid, email)
    """
    # ✅ 将来の本命: uid
    uid = _pick(current_user, "uid")
    # ✅ 現在のスタブ: firebase_uid
    firebase_uid = uid or _pick(current_user, "firebase_uid")
    # email は dict でも User.email でも拾える
    email = _pick(current_user, "email")
    return firebase_uid, email


def _get_or_create_user(db: Session, firebase_uid: str, email: str | None) -> User:
    """
    firebase_uid をキーに User を取得。なければ作成。
    user_repository.py を触らない制約のため、ここで同期ORM操作を完結させる。
    将来的にはRepository層に同期版 upsert（get_or_create / upsert_from_firebase 等）を実装し、
      API層はRepository経由でのみDB操作する形に整理する（この直ORM操作は撤去する）。
    """
    q = select(User).where(User.firebase_uid == firebase_uid)
    user = db.execute(q).scalar_one_or_none()

    if user is None:
        user = User(
            firebase_uid=firebase_uid,
            email=email,
            # plan_status が NOT NULL の可能性を考えて安全側で入れる
            plan_status="free",
        )
        db.add(user)
        try:
            db.flush()  # INSERT をここで確定（commitではない）
        except IntegrityError:
            # 競合（別リクエストが先に作成）したので取り直す
            db.rollback()
            user = db.execute(q).scalar_one_or_none()
            if user is None:
                raise

    # email は変わり得るので上書き
    if email and user.email != email:
        user.email = email
        db.flush()

    return user


@router.get("/me", response_model=MeOut)
def get_me(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    firebase_uid, email = _resolve_auth_identity(current_user)

    if not firebase_uid:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing auth user",
        )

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
    firebase_uid, email = _resolve_auth_identity(current_user)

    if not firebase_uid:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing auth user",
        )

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


