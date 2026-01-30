# backend/app/api/v1/endpoints/stats.py

from fastapi import APIRouter
from app.schemas.stats import (
    StatsSummaryResponse,
    StatsWeeklyResponse,   
)

router = APIRouter()

@router.get("/summary", response_model=StatsSummaryResponse)
def get_stats_summary():  # SQL draft: docs/stats_sql_draft.md を参照
    return StatsSummaryResponse(
        deleted_count=0,
        deleted_amount_total=0,
        saved_total_yen=0,
        piggybank_tier="black",
    )

@router.get(
    "/weekly",
    response_model=StatsWeeklyResponse,
    summary="週次の成果（仮実装）",
)
def get_stats_weekly():
    # 仮の固定値（SQLは明日実装）
    return {
        "items": [
            {
                "day": "2026-01-23",
                "deleted_count": 0,
                "deleted_amount": 0,
            },
            {
                "day": "2026-01-24",
                "deleted_count": 1,
                "deleted_amount": 3200,
            },
        ]
    }
