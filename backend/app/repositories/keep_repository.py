#backend/app/repositories/keep_repository.py
from sqlalchemy.orm import Session
from datetime import datetime
from app.models.keep import Keep


class KeepRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(
        self,
        *,
        user_id: str,
        reason: str,
        status: str,
        keep_until: datetime,
        product_snapshot: dict,
    ) -> Keep:
        """
        Keep をDBに保存する（判断はしない）
        """


        keep = Keep(
            user_id=user_id,
            reason=reason,
            status=status,
            keep_until=keep_until,
            product_snapshot=product_snapshot,
        )

        self.db.add(keep)
        self.db.commit()
        self.db.refresh(keep)

        return keep