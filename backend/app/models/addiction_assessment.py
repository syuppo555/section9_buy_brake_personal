# backend/app/models/addiction_assessment.py
# 依存症度チェック履歴（answersは保存しない方針）

import uuid
import sqlalchemy as sa
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func

from app.db.base_class import Base  # ✅ base.py ではなく base_class.py を参照する


class AddictionAssessment(Base):
    __tablename__ = "addiction_assessments"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,  # Python側でUUID生成
    )

    # ✅ users に紐づく
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        sa.ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    # ✅ スコア
    score: Mapped[int] = mapped_column(sa.Integer, nullable=False)

    # ✅ 判定レベル
    level: Mapped[int] = mapped_column(sa.SmallInteger, nullable=False)

    # ✅ 推奨キープ時間（算出結果）
    recommended_keep_duration_hours: Mapped[int] = mapped_column(sa.Integer, nullable=False)

    # ✅ チェックリストバージョン（例：v1）
    checklist_version: Mapped[str] = mapped_column(
        sa.Text,
        nullable=False,
        server_default="v1",
    )

    created_at: Mapped[sa.DateTime] = mapped_column(
        sa.DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )

    # ✅ リレーション（親：User）
    user: Mapped["User"] = relationship(back_populates="addiction_assessments")
