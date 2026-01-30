# backend/app/api/v1/endpoints/stats.py

from datetime import datetime, date, time, timedelta, timezone
from typing import Dict

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from sqlalchemy.exc import ProgrammingError

from app.db.session import get_db
from app.schemas.stats import StatsSummaryResponse, StatsWeeklyResponse
from app.models.keep import Keep

router = APIRouter()

JST = timezone(timedelta(hours=9))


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
    summary="週次の成果（直近7日・日別集計）",
)
def get_stats_weekly(db: Session = Depends(get_db)):
    """
    直近7日（今日含む）の keeps.deleted_at を基準に
    日別の deleted_count / deleted_amount を返す。
    0件の日も含めて必ず7日分返す（グラフ表示が安定するため）。
    """

    # 1) 期間を作る（JST 기준）
    today_jst: date = datetime.now(JST).date()
    start_date: date = today_jst - timedelta(days=6)

    start_dt: datetime = datetime.combine(start_date, time.min, tzinfo=JST)  # 7日前 00:00
    end_dt: datetime = datetime.combine(today_jst + timedelta(days=1), time.min, tzinfo=JST)  # 明日 00:00

    # 2) DB集計（PostgreSQL想定：date_trunc('day', deleted_at)）
    day_bucket = func.date_trunc("day", Keep.deleted_at).label("day")

    try:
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
    except ProgrammingError:
        # keeps テーブルがまだ無い / 構築途中の環境では 0 埋めで返す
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
