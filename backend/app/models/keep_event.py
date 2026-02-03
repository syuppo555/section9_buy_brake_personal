# backend/app/models/keep_event.py
# 行動ログ（confirm_yes / delete / redirect など）

import uuid
import sqlalchemy as sa
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.sql import func

from app.db.base_class import Base  # ✅ base.py ではなく base_class.py を参照する


class KeepEvent(Base):
    __tablename__ = "keep_events"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )

    keep_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        sa.ForeignKey("keeps.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        sa.ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    # ✅ confirm_yes / delete / redirect など
    event_type: Mapped[str] = mapped_column(sa.Text, nullable=False)

    # ✅ 追加情報（自由形式）
    payload: Mapped[dict | None] = mapped_column(JSONB, nullable=True)

    created_at: Mapped[sa.DateTime] = mapped_column(
        sa.DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )

    # ✅ リレーション
    keep: Mapped["Keep"] = relationship(back_populates="keep_events")
    user: Mapped["User"] = relationship(back_populates="keep_events")
