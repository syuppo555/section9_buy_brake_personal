#backend/app/repositories/keep_event_repository.py
from datetime import datetime
from typing import Any

from sqlalchemy.orm import Session

from app.models.keep_event import KeepEvent


class KeepEventRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(
        self,
        *,
        keep_id: str,
        event_type: str,
        occurred_at: datetime,
        payload: dict[str, Any] | None = None,
    ) -> KeepEvent:
        """
        keep_event をDBに保存する。
        判断・バリデーションは行わない。
        """

        event = KeepEvent(
            keep_id=keep_id,
            event_type=event_type,
            occurred_at=occurred_at,
            payload=payload,
        )
        
        self.db.add(event)
        self.db.commit()
        self.db.refresh(event)

        return event