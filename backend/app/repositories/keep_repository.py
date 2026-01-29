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
        source: str,
        external_product_id: str,
        status: str,
        keep_started_at: datetime,
        keep_until: datetime,
        product_name: str,
        price_yen: int,
        product_url: str,
        reason: str,
    ) -> Keep:
        """
        Keep をDBに保存する（DB操作のみ）
        """


        keep = Keep(
            user_id=user_id,
            source=source,
            external_product_id=external_product_id,
            status=status,
            keep_started_at=keep_started_at,
            keep_until=keep_until,
            product_name=product_name,
            price_yen=price_yen,
            product_url=product_url,
            reason=reason,
        )

        self.db.add(keep)
        self.db.commit()
        self.db.refresh(keep)

        return keep