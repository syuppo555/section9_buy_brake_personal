# backend/app/schemas/stats.py
from pydantic import BaseModel, Field


class StatsSummaryResponse(BaseModel):
    deleted_count: int = Field(..., description="守った件数（keepsのstatus=deleted または deleted_at が入った件数）", example=0)
    deleted_amount_total: int = Field(..., description="守った金額の合計（円）", example=0)
    saved_total_yen: int = Field(..., description="守った金額（円）（MVPでは deleted_amount_total と同じ）", example=0)
    piggybank_tier: str = Field(..., description="貯金箱tier（black/pink/silver/gold）", example="black")
