# backend/app/api/v1/endpoints/stats.py
# 役割：APIの入口、ルーティング＋集計を持っている

from datetime import datetime, date, time, timedelta, timezone
from typing import Dict, Literal, List
import logging

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from sqlalchemy.exc import ProgrammingError

from app.db.session import get_db
from app.schemas.stats import StatsSummaryResponse, StatsWeeklyResponse, StatsHistoryResponse
from app.api.deps import get_current_user
from app.models.user import User

logger = logging.getLogger(__name__)

router = APIRouter()

JST = timezone(timedelta(hours=9))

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

# ============================================================
# GET /summary
# ============================================================

@router.get("/summary", response_model=StatsSummaryResponse)
def get_stats_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),  # ✅ 追加
):
    try:
        from app.models.keep import Keep  # ←ここで import（遅延）
        
        row = (
            db.query(
                func.count(Keep.id).label("deleted_count"),
                func.coalesce(func.sum(Keep.price_yen), 0).label("deleted_amount_yen"),
            )
            .filter(Keep.user_id == current_user.id)  # ✅ 追加（最重要）
            .filter(Keep.status == "deleted")
            .filter(Keep.deleted_at.isnot(None))
            .one()
        )

        deleted_count = int(row.deleted_count or 0)
        deleted_amount_yen = int(row.deleted_amount_yen or 0)

    except (ProgrammingError, ModuleNotFoundError):
        logger.exception("Stats summary query failed")
        deleted_count = 0
        deleted_amount_yen = 0

    piggybank_tier = judge_tier(deleted_count)

    show_billing_cta = piggybank_tier == "gold"

    return StatsSummaryResponse(
        deleted_count=deleted_count,
        deleted_amount_yen=deleted_amount_yen,
        piggybank_tier=piggybank_tier,
        show_billing_cta=show_billing_cta,
    )

# ============================================================
# GET /weekly
# ============================================================

@router.get(
    "/weekly",
    response_model=StatsWeeklyResponse,
    summary="週次の成果（直近7日・日別集計）",
    description=(
        "成果画面（直近7日推移）用。\n"
        "- 今日を含む直近7日を日別で返します（棒グラフ想定）。\n"
        "- items は古い日付→新しい日付の順で返却します。\n"
        "- day は JST（日本時間）基準の日付（YYYY-MM-DD）です。\n"
        "- データがない日は 0 埋めで必ず7日分返します。"
    ),
)
def get_stats_weekly(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),  # ✅ 追加,
):
    """
    直近7日（今日含む）の keeps.deleted_at を基準に
    日別の deleted_count / deleted_amount_yen を返す。
    0件の日も含めて必ず7日分返す（グラフ表示が安定するため）。
    """

    today_jst: date = datetime.now(JST).date()
    start_date: date = today_jst - timedelta(days=6)

    start_dt: datetime = datetime.combine(start_date, time.min, tzinfo=JST)
    end_dt: datetime = datetime.combine(today_jst + timedelta(days=1), time.min, tzinfo=JST)

    try:
        from app.models.keep import Keep  # ←遅延 import

        day_bucket = func.date_trunc("day", func.timezone("Asia/Tokyo", Keep.deleted_at)).label("day")

        rows = (
            db.query(
                day_bucket,
                func.count(Keep.id).label("deleted_count"),
                func.coalesce(func.sum(Keep.price_yen), 0).label("deleted_amount_yen"),
            )
            .filter(Keep.user_id == current_user.id)  # ✅ 追加（最重要）
            .filter(Keep.status == "deleted")
            .filter(Keep.deleted_at.isnot(None))
            .filter(Keep.deleted_at >= start_dt, Keep.deleted_at < end_dt)
            .group_by(day_bucket)
            .order_by(day_bucket.asc())
            .all()
        )
    except (ProgrammingError, ModuleNotFoundError):
        logger.exception("Stats weekly query failed")
        rows = []

    # 3) DB結果を "YYYY-MM-DD" -> 集計値 dict にする
    aggregated: Dict[str, Dict[str, int]] = {}
    for r in rows:
        day_str = r.day.date().isoformat()  # 例: "2026-01-30"
        aggregated[day_str] = {
            "deleted_count": int(r.deleted_count or 0),
            "deleted_amount_yen": int(r.deleted_amount_yen or 0),
        }

    # 4) 0埋めして必ず7日分返す（古い→新しい）
    items = []
    for i in range(7):
        d = start_date + timedelta(days=i)
        day_str = d.isoformat()
        data = aggregated.get(day_str, {"deleted_count": 0, "deleted_amount_yen": 0})

        items.append(
            {
                "day": d,
                "deleted_count": data["deleted_count"],
                "deleted_amount_yen": data["deleted_amount_yen"],
            }
        )

    return StatsWeeklyResponse(items=items)

# ============================================================
# GET /history
# ============================================================

@router.get(
    "/history",
    response_model=StatsHistoryResponse,
    summary="守った履歴（週次/月次の累計推移 + 最近リリースした商品）",
    description=(
        "履歴画面（history）用。\n"
        "- period=weekly|monthly で集計単位を切り替えます。\n"
        "- series は累計金額の推移（折れ線グラフ用）です。\n"
        "- items は最近リリースした商品リスト（最新順）です。\n"
    ),
)
def get_stats_history(
    period: Literal["weekly", "monthly"] = Query("weekly", description="集計単位（weekly / monthly）"),
    limit: int = Query(10, ge=1, le=50, description="最近リリースした商品リストの件数"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),  # ✅ 追加
):
    """
    履歴画面用の集計API。

    DBからは「期間ごとの合計（差分）」を取り、
    Python側で順に足して「累計」に変換して返す（折れ線グラフ用）。
    """

    today_jst: date = datetime.now(JST).date()

    if period == "weekly":
        start_date = today_jst - timedelta(weeks=7)  # 直近8週間（今週含む）
        trunc_unit = "week"
    else:
        # monthly: 直近6ヶ月（今月含む）※概算（依存追加を避けるためMVPはこれでOK）
        start_date = today_jst.replace(day=1) - timedelta(days=31 * 5)
        trunc_unit = "month"

    start_dt: datetime = datetime.combine(start_date, time.min, tzinfo=JST)
    end_dt: datetime = datetime.combine(today_jst + timedelta(days=1), time.min, tzinfo=JST)

    try:
        from app.models.keep import Keep  # 遅延 import（起動時の循環参照回避）

        # 期間の開始（週なら月曜、月なら1日）に丸める
        bucket = func.date_trunc(trunc_unit, func.timezone("Asia/Tokyo", Keep.deleted_at)).label("bucket")

        # --- series（期間ごとの合計） ---
        rows = (
            db.query(
                bucket,
                func.coalesce(func.sum(Keep.price_yen), 0).label("amount_sum"),
            )
            # KPI定義「守れた＝deleted」を明示（将来の状態拡張に備える）
            .filter(Keep.user_id == current_user.id)  # ✅ 追加（最重要）
            .filter(Keep.status == "deleted")
            .filter(Keep.deleted_at.isnot(None))
            .filter(Keep.deleted_at >= start_dt, Keep.deleted_at < end_dt)
            .group_by(bucket)
            .order_by(bucket.asc())
            .all()
        )

        # --- items（最近削除した商品） ---
        item_rows = (
            db.query(
                Keep.id,
                Keep.deleted_at,
                Keep.product_name,
                Keep.price_yen,
            )
            .filter(Keep.user_id == current_user.id)  # ✅ 追加（最重要）
            .filter(Keep.status == "deleted")
            .filter(Keep.deleted_at.isnot(None))
            .filter(Keep.deleted_at >= start_dt, Keep.deleted_at < end_dt)
            .order_by(Keep.deleted_at.desc())
            .limit(limit)
            .all()
        )

    except (ProgrammingError, ModuleNotFoundError):
        logger.exception("Stats history query failed")
        rows = []
        item_rows = []

    # --- series を「累計」に変換 ---
    # NOTE: 累計（cumulative）は表示期間内で計算しています（start_dt を 0 として加算します）。
    cumulative = 0
    series: List[dict] = []
    for r in rows:
        amount = int(r.amount_sum or 0)
        cumulative += amount
        series.append(
            {
                "period_start": r.bucket.date(),
                "deleted_amount_cum_yen": cumulative,
            }
        )

    # --- items をレスポンス形式に整形 ---
    items: List[dict] = []
    for r in item_rows:
        items.append(
            {
                "keep_id": str(r.id),
                "deleted_at": r.deleted_at,
                "product_name": r.product_name,
                "price_yen": int(r.price_yen or 0),
            }
        )

    return StatsHistoryResponse(
        period=period,
        series=series,
        items=items,
    )
