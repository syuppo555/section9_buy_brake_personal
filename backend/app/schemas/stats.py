# backend/app/schemas/stats.py
# APIが返すJSONの“形（型）”を定義する場所
from pydantic import BaseModel, Field
from typing import List, Literal
from datetime import date, datetime

class StatsSummaryResponse(BaseModel):
    deleted_count: int = Field(..., description="守った件数（keeps.status='deleted' の件数）", example=0)
    deleted_amount_yen: int = Field(..., description="守った金額合計（円）", example=0)
    piggybank_tier: str = Field(..., description="貯金箱ティア", example="black")
    show_billing_cta: bool = Field(..., description="課金導線を表示するかどうか", example=False)

class WeeklyStatItem(BaseModel):
    day: date = Field(..., description="日付（YYYY-MM-DD）")
    deleted_count: int = Field(..., description="その日に守った件数", example=0)
    deleted_amount_yen: int = Field(..., description="その日に守った金額（円）", example=0)

class StatsWeeklyResponse(BaseModel):
    items: List[WeeklyStatItem] = Field(..., description="直近1週間の守った実績（配列）")

# =========================
# History（守った履歴）用 Schema
# =========================

class HistorySeriesItem(BaseModel):
    """
    折れ線グラフ用の点（1期間＝1点）
    period_start をX軸、累計金額をY軸として使う想定。
    """
    period_start: date = Field(..., description="週/月の開始日（YYYY-MM-DD）")
    deleted_amount_cum_yen: int = Field(..., description="その期間までの累計節約金額（円）", example=10000)

class HistoryListItem(BaseModel):
    """
    最近削除した（リリースした）商品のリスト用
    """
    keep_id: str = Field(..., description="keeps.id（UUID文字列）")
    deleted_at: datetime = Field(..., description="削除日時（ISO8601）")
    product_name: str = Field(..., description="商品名")
    price_yen: int = Field(..., description="節約金額（円）", example=5980)

class StatsHistoryResponse(BaseModel):
    """
    /stats/history のレスポンス全体
    series：折れ線グラフ用
    items：最近削除した商品リスト用
    """
    period: Literal["weekly", "monthly"] = Field(..., description="集計単位（weekly / monthly）")
    series: List[HistorySeriesItem] = Field(..., description="累計節約額の推移（折れ線グラフ用）")
    items: List[HistoryListItem] = Field(..., description="最近削除した商品（最新順）")