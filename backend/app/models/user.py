# backend/app/models/user.py
# ユーザー情報（Firebase UID を内部DBに紐づける）

import uuid
import sqlalchemy as sa
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
from enum import IntEnum

from app.db.base_class import Base  # ✅ base.py ではなく base_class.py を参照する

class AddictionLevel(IntEnum):
    low = 1
    medium = 2
    high = 3
    critical = 4

class User(Base):
    __tablename__ = "users"

    # ✅ 内部ユーザーID（UUID）
    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,  # Python側でUUIDを作る
    )

    # ✅ Firebase UID（ユニーク）
    firebase_uid: Mapped[str] = mapped_column(sa.Text, nullable=False, unique=True)

    # ✅ メール（設計上は必須にしていないので nullable=True）
    email: Mapped[str | None] = mapped_column(sa.Text, nullable=True)

    # ✅ 依存症度（1:低 / 2:中 / 3:高）
    addiction_level: Mapped[int | None] = mapped_column(sa.SmallInteger, nullable=True)

    # ✅ ユーザー選択キープ時間
    keep_duration_hours: Mapped[int | None] = mapped_column(sa.Integer, nullable=True)

    # ✅ 推奨キープ時間
    recommended_keep_duration_hours: Mapped[int | None] = mapped_column(sa.Integer, nullable=True)

    # ✅ free / paid
    plan_status: Mapped[str] = mapped_column(sa.Text, nullable=False, server_default="free")

    # ✅ 作成/更新（DB側でnowを入れる）
    created_at: Mapped[sa.DateTime] = mapped_column(
        sa.DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )
    updated_at: Mapped[sa.DateTime] = mapped_column(
        sa.DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
        onupdate=func.now(),  # 更新時にnowへ
    )

    # ✅ リレーション（親：User → 子：Keep）
    keeps: Mapped[list["Keep"]] = relationship(
        back_populates="user",
        cascade="all, delete-orphan",  # ユーザー削除時に関連Keepも消す（方針に合わせて調整OK）
    )

    # ✅ リレーション（User → KeepEvent）
    keep_events: Mapped[list["KeepEvent"]] = relationship(
        back_populates="user",
        cascade="all, delete-orphan",
    )

    # ✅ リレーション（User → AddictionAssessment）
    addiction_assessments: Mapped[list["AddictionAssessment"]] = relationship(
        back_populates="user",
        cascade="all, delete-orphan",
    )
