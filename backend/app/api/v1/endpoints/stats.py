from fastapi import APIRouter

router = APIRouter()

@router.get("/summary")
def get_stats_summary():  # SQL draft: docs/stats_sql_draft.md を参照
    return {
        "deleted_count": 0,
        "deleted_amount_total": 0,
        "saved_total_yen": 0,
        "piggybank_tier": "seed",
    }
