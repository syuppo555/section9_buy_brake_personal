# backend/app/models/keep.py
# キープ本体（購入保留の中心テーブル）

import uuid
import sqlalchemy as sa
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func

from app.db.base_class import Base  # ✅ base.py ではなく base_class.py を参照する


class Keep(Base):
    __tablename__ = "keeps"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )

    # ✅ FK（User）
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        sa.ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    # ✅ 情報源（rakuten / amazon / yahoo）
    source: Mapped[str] = mapped_column(sa.Text, nullable=False)

    # ✅ 外部商品ID（ASIN等）
    external_product_id: Mapped[str] = mapped_column(sa.Text, nullable=False)

    # ✅ 購入理由（MVP実装完了後に使用：設計上はカラムあり）
    # 必須にするなら nullable=False に変える
    reason: Mapped[str | None] = mapped_column(sa.Text, nullable=True)

    # ✅ keeping / deleted / purchase_intent / redirected
    status: Mapped[str] = mapped_column(sa.Text, nullable=False)

    # ✅ 時刻系
    keep_started_at: Mapped[sa.DateTime] = mapped_column(
        sa.DateTime(timezone=True),
        nullable=False,
    )
    keep_until: Mapped[sa.DateTime] = mapped_column(
        sa.DateTime(timezone=True),
        nullable=False,
    )
    deleted_at: Mapped[sa.DateTime | None] = mapped_column(sa.DateTime(timezone=True), nullable=True)
    purchase_intent_at: Mapped[sa.DateTime | None] = mapped_column(sa.DateTime(timezone=True), nullable=True)
    redirected_at: Mapped[sa.DateTime | None] = mapped_column(sa.DateTime(timezone=True), nullable=True)

    # ✅ 商品情報（最小スナップショット：列で保持）
    product_name: Mapped[str] = mapped_column(sa.Text, nullable=False)
    price_yen: Mapped[int] = mapped_column(sa.Integer, nullable=False)
    product_url: Mapped[str] = mapped_column(sa.Text, nullable=False)
    image_url: Mapped[str | None] = mapped_column(sa.Text, nullable=True)
    shop_name: Mapped[str | None] = mapped_column(sa.Text, nullable=True)

    # ✅ 作成/更新
    created_at: Mapped[sa.DateTime] = mapped_column(
        sa.DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )
    updated_at: Mapped[sa.DateTime] = mapped_column(
        sa.DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
        onupdate=func.now(),
    )

    # ✅ リレーション
    user: Mapped["User"] = relationship(back_populates="keeps")

    keep_events: Mapped[list["KeepEvent"]] = relationship(
        back_populates="keep",
        cascade="all, delete-orphan",
    )

    # ✅ よく検索する想定なのでインデックス（partial unique indexはmigrationで作る）
    __table_args__ = (
        sa.Index("ix_keeps_user_source_ext", "user_id", "source", "external_product_id"),
    )
