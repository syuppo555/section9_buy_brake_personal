# backend/app/repositories/keep_event_repository.py
"""
KeepEventRepository
- keep_events テーブルに行動ログを保存する
"""

from typing import Any
from sqlalchemy.orm import Session

from app.models.keep_event import KeepEvent


class KeepEventRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(self, **kwargs: Any) -> KeepEvent:
        """
        KeepEvent を1件作成する

        受け取る想定：
        - user_id
        - keep_id
        - event_type
        - payload
        - created_at（あってもOK、無くてもDBが自動で入れる）
        """
        keep_event = KeepEvent()

        # モデルに存在するカラムだけを安全にセット
        for key, value in kwargs.items():
            if hasattr(keep_event, key):
                setattr(keep_event, key, value)

        self.db.add(keep_event)
        self.db.commit()
        self.db.refresh(keep_event)
        return keep_event
