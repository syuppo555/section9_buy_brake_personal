from __future__ import annotations

from typing import Any, Mapping, Optional

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user
from app.db.session import get_db
from app.repositories.user_repository import UserRepository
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


@router.get("/me", response_model=MeOut)
async def get_me(
    db: AsyncSession = Depends(get_db),
    current_user=Depends(get_current_user),
):
    firebase_uid = _pick(current_user, "uid")
    email = _pick(current_user, "email")

    if not firebase_uid:
        # 本来ここには来ず、get_current_user が 401 を投げるのが理想
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Missing auth user")

    repo = UserRepository(db)
    user = await repo.upsert_from_firebase(firebase_uid=firebase_uid, email=email)
    await db.commit()
    await db.refresh(user)
    return user


@router.patch("/me", response_model=MeOut)
async def patch_me(
    body: MePatchIn,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(get_current_user),
):
    firebase_uid = _pick(current_user, "uid")
    email = _pick(current_user, "email")

    if not firebase_uid:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Missing auth user")

    repo = UserRepository(db)
    user = await repo.upsert_from_firebase(firebase_uid=firebase_uid, email=email)

    if body.keep_duration_hours is not None:
        if body.keep_duration_hours not in (24, 72, 192, 336):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="keep_duration_hours must be one of [24,72,192,336]",
            )
        await repo.update_keep_duration(user, body.keep_duration_hours)

    await db.commit()
    await db.refresh(user)
    return user

