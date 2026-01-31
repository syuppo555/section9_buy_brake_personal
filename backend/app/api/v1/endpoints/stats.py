# backend/app/api/v1/endpoints/stats.py

from datetime import datetime, date, time, timedelta, timezone
from typing import Dict

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from sqlalchemy.exc import ProgrammingError

from app.db.session import get_db
from app.schemas.stats import StatsSummaryResponse, StatsWeeklyResponse


# =========================
# Tier 判定ロジック
# =========================
def judge_tier(deleted_count: int) -> str:
    """
    keep を削除（断念）した累計件数から
    ブタの貯金箱 Tier を判定する
    """
    if deleted_count <= 2:
        return "black"
    elif deleted_count <= 9:
        return "pink"
    elif deleted_count <= 24:
        return "silver"
    else:
        return "gold"


router = APIRouter()

JST = timezone(timedelta(hours=9))


@router.get("/summary", response_model=StatsSummaryResponse)
def get_stats_summary(
    db: Session = Depends(get_db),
):
    try:
        from app.models.keep import Keep  # ←ここで import（遅延）
        
        row = (
            db.query(
                func.count(Keep.id).label("deleted_count"),
                func.coalesce(func.sum(Keep.price_yen), 0).label("deleted_amount_total"),
            )
            .filter(Keep.deleted_at.isnot(None))
            .one()
        )

        deleted_count = int(row.deleted_count or 0)
        deleted_amount_total = int(row.deleted_amount_total or 0)

    except (ProgrammingError, ModuleNotFoundError):
        # keeps テーブル未作成などの安全フォールバック
        deleted_count = 0
        deleted_amount_total = 0

    piggybank_tier = judge_tier(deleted_count)

    return StatsSummaryResponse(
        deleted_count=deleted_count,
        deleted_amount_total=deleted_amount_total,
        saved_total_yen=deleted_amount_total,
        piggybank_tier=piggybank_tier,
    )

@router.get(
    "/weekly",
    response_model=StatsWeeklyResponse,
    summary="週次の成果（直近7日・日別集計）",
)
def get_stats_weekly(db: Session = Depends(get_db)):
    """
    直近7日（今日含む）の keeps.deleted_at を基準に
    日別の deleted_count / deleted_amount を返す。
    0件の日も含めて必ず7日分返す（グラフ表示が安定するため）。
    """

    today_jst: date = datetime.now(JST).date()
    start_date: date = today_jst - timedelta(days=6)

    start_dt: datetime = datetime.combine(start_date, time.min, tzinfo=JST)
    end_dt: datetime = datetime.combine(today_jst + timedelta(days=1), time.min, tzinfo=JST)

    try:
        from app.models.keep import Keep  # ←遅延 import

        day_bucket = func.date_trunc("day", Keep.deleted_at).label("day")

        rows = (
            db.query(
                day_bucket,
                func.count(Keep.id).label("deleted_count"),
                func.coalesce(func.sum(Keep.price_yen), 0).label("deleted_amount"),
            )
            .filter(Keep.deleted_at.isnot(None))
            .filter(Keep.deleted_at >= start_dt, Keep.deleted_at < end_dt)
            .group_by(day_bucket)
            .order_by(day_bucket.asc())
            .all()
        )
    except (ProgrammingError, ModuleNotFoundError):
        rows = []

    # 3) DB結果を "YYYY-MM-DD" -> 集計値 dict にする
    aggregated: Dict[str, Dict[str, int]] = {}
    for r in rows:
        day_str = r.day.date().isoformat()  # 例: "2026-01-30"
        aggregated[day_str] = {
            "deleted_count": int(r.deleted_count or 0),
            "deleted_amount": int(r.deleted_amount or 0),
        }

    # 4) 0埋めして必ず7日分返す（古い→新しい）
    items = []
    for i in range(7):
        d = start_date + timedelta(days=i)
        day_str = d.isoformat()
        data = aggregated.get(day_str, {"deleted_count": 0, "deleted_amount": 0})

        items.append(
            {
                "day": day_str,
                "deleted_count": data["deleted_count"],
                "deleted_amount": data["deleted_amount"],
            }
        )

    return StatsWeeklyResponse(items=items)
