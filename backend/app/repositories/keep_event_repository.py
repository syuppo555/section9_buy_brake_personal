#backend/app/repositories/keep_event_repository.py
from datetime import datetime
from typing import Any

from sqlalchemy.orm import Session

from app.models.keep_events import KeepEvent


class KeepEventRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(
        *,
        keep_id: str,
        user_id: str,
        event_type: str,
        created_at: datetime,
        payload: dict | None = None,
    ) -> KeepEvent:
        """
        keep_event をDBに保存する（DB操作のみ）
        """

        event = KeepEvent(
            keep_id=keep_id,
            user_id=user_id,
            event_type=event_type,
            created_at=created_at,
            payload=payload,
        )
        
        self.db.add(event)
        self.db.commit()
        self.db.refresh(event)

        return event