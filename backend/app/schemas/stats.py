# backend/app/schemas/stats.py
from pydantic import BaseModel, Field
from typing import List
from datetime import date

class StatsSummaryResponse(BaseModel):
    deleted_count: int = Field(..., description="守った件数（keeps.status='deleted' の件数）", example=0)
    deleted_amount_total: int = Field(..., description="守った金額合計（円）", example=0)
    saved_total_yen: int = Field(..., description="累計節約額（円）。MVPではdeleted_amount_totalと同義でもOK", example=0)
    piggybank_tier: str = Field(..., description="貯金箱ティア", example="black")


class WeeklyStatItem(BaseModel):
    day: date = Field(..., description="日付（YYYY-MM-DD）")
    deleted_count: int = Field(..., description="その日に守った件数", example=0)
    deleted_amount: int = Field(..., description="その日に守った金額（円）", example=0)


class StatsWeeklyResponse(BaseModel):
    items: List[WeeklyStatItem] = Field(..., description="直近1週間の守った実績（配列）")