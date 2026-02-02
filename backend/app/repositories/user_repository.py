from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.exc import IntegrityError

from app.models.user import User, AddictionLevel


class UserRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_by_firebase_uid(self, firebase_uid: str) -> User | None:
        q = select(User).where(User.firebase_uid == firebase_uid)
        res = await self.db.execute(q)
        return res.scalar_one_or_none()

    async def upsert_from_firebase(self, firebase_uid: str, email: str | None) -> User:
        user = await self.get_by_firebase_uid(firebase_uid)

        if user is None:
            user = User(firebase_uid=firebase_uid, email=email)
            self.db.add(user)
            try:
                await self.db.flush()  # INSERT をここで確定（commit ではない）
                return user
            except IntegrityError:
                # 競合（別リクエストが先に INSERT）したので、rollbackして取り直す
                await self.db.rollback()
                user = await self.get_by_firebase_uid(firebase_uid)
                if user is None:
                    raise  # ここで None は異常なのでそのまま上げる

        # email は変わることがあるので上書き
        if email and user.email != email:
            user.email = email

        await self.db.flush()
        return user

    async def update_keep_duration(self, user: User, keep_duration_hours: int) -> User:
        user.keep_duration_hours = keep_duration_hours
        await self.db.flush()
        return user

    async def apply_assessment_result(
        self,
        user: User,
        level: AddictionLevel,
        recommended_keep_duration_hours: int,
        keep_duration_hours_if_empty: int,
    ) -> User:
        user.addiction_level = level
        user.recommended_keep_duration_hours = recommended_keep_duration_hours
        if user.keep_duration_hours is None:
            user.keep_duration_hours = keep_duration_hours_if_empty
        await self.db.flush()
        return user
