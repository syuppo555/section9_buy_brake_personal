from fastapi import APIRouter
from app.schemas.stats import StatsSummaryResponse

router = APIRouter()

@router.get("/summary", response_model=StatsSummaryResponse)
def get_stats_summary():  # SQL draft: docs/stats_sql_draft.md を参照
    return StatsSummaryResponse(
        deleted_count=0,
        deleted_amount_total=0,
        saved_total_yen=0,
        piggybank_tier="black",
    )
