from __future__ import annotations

import enum
import uuid
from datetime import datetime

from sqlalchemy import DateTime, Enum, Integer, String, func
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class AddictionLevel(str, enum.Enum):
    low = "low"
    medium = "medium"
    high = "high"
    critical = "critical"  # 4段階分類に合わせる


class PlanStatus(str, enum.Enum):
    free = "free"
    paid = "paid"


class User(Base):
    __tablename__ = "users"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)

    firebase_uid: Mapped[str] = mapped_column(String(128), unique=True, index=True, nullable=False)
    email: Mapped[str | None] = mapped_column(String(320), nullable=True)

    addiction_level: Mapped[AddictionLevel | None] = mapped_column(
        Enum(AddictionLevel, name="addiction_level"),
        nullable=True,
    )

    # ユーザーが選択したキープ時間（hours）
    keep_duration_hours: Mapped[int | None] = mapped_column(Integer, nullable=True)

    # 推奨キープ時間（hours）
    recommended_keep_duration_hours: Mapped[int | None] = mapped_column(Integer, nullable=True)

    plan_status: Mapped[PlanStatus] = mapped_column(
        Enum(PlanStatus, name="plan_status"),
        nullable=False,
        default=PlanStatus.free,
        server_default=PlanStatus.free.value,
    )

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )
