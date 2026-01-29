# backend/app/schemas/stats.py
from pydantic import BaseModel, Field


class StatsSummaryResponse(BaseModel):
    deleted_count: int = Field(..., description="守った件数（keeps.status='deleted' の件数）", example=0)
    deleted_amount_total: int = Field(..., description="守った金額合計（円）", example=0)
    saved_total_yen: int = Field(..., description="累計節約額（円）。MVPではdeleted_amount_totalと同義でもOK", example=0)
    piggybank_tier: str = Field(..., description="貯金箱ティア（例: seed/bronze/silver...）", example="seed")
