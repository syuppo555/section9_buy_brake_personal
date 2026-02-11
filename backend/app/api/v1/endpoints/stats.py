# backend/app/api/v1/endpoints/stats.py
# 役割：APIの入口、ルーティング＋集計を持っている

from datetime import datetime, date, time, timedelta, timezone
from typing import Dict, Literal, List

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from sqlalchemy.exc import ProgrammingError

from app.db.session import get_db
from app.schemas.stats import StatsSummaryResponse, StatsWeeklyResponse, StatsHistoryResponse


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
                func.coalesce(func.sum(Keep.price_yen), 0).label("deleted_amount_yen"),
            )
            .filter(Keep.deleted_at.isnot(None))
            .one()
        )

        deleted_count = int(row.deleted_count or 0)
        deleted_amount_yen = int(row.deleted_amount_yen or 0)

    except (ProgrammingError, ModuleNotFoundError):
        # keeps テーブル未作成などの安全フォールバック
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
def get_stats_weekly(db: Session = Depends(get_db)):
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

@router.get(
    "/history",
    response_model=StatsHistoryResponse,
    summary="守った履歴（週次/月次の累計遷移 + 最近リリースした商品）",
    description=(
        "履歴画面（history）用。\n"
        "- period=weekly|monthly で集計単位を切り替えます。\n" 
        "- series は累計金額の推移（折れ線グラフ用）です。\n"
        "- items は最近リリースした商品リスト（最新順）です。\n"
        "※ MVPでは user_id スコープは未対応（全体集計）"
    ),
)
def get_stats_history(
    period: Literal["weekly", "monthly"] = Query("weekly", description="集計単位（weekly / monthly）"),
    limit: int = Query(10, ge=1, le=50, description="最近リリースした商品リストの件数"),
    db: Session = Depends(get_db),
):
    """
    このエンドポイントの役割：
    - keeps.deleted_at が入っている行（＝リリース（削除）＝守れた）を集計し、
      1) 累計金額の推移（series）
      2) 最近リリースした商品リスト（items）
      を返す。

    実装方針（初心者向けメモ）：
    - SQL（DB）は「期間ごとの合計」まで作るのが得意
    - 「累計」は Python 側で足し上げる（シンプルで読みやすい）
    """

    # --- 0) 集計期間を決める（MVPの固定レンジ） ---
    today_jst: date = datetime.now(JST).date()

    if period == "weekly":
        # 直近8週間（今週含む）
        start_date = today_jst - timedelta(weeks=7)
        trunc_unit = "week"
    else:
        # monthly: 直近6ヶ月（今月含む）
        start_date = (today_jst.replace(day=1) - timedelta(days=31 * 5))  # だいたい6ヶ月前
        trunc_unit = "month"

    start_dt: datetime = datetime.combine(start_date, time.min, tzinfo=JST)
    end_dt: datetime = datetime.combine(today_jst + timedelta(days=1), time.min, tzinfo=JST)

    try:
        from app.models.keep import Keep  # 遅延 import（既存と揃える）

        # --- 1) series（期間ごとの合計）をDBで作る ---
        # timezone("Asia/Tokyo", Keep.deleted_at) で JST基準に揃えたあと date_trunc する
        bucket = func.date_trunc(trunc_unit, func.timezone("Asia/Tokyo", Keep.deleted_at)).label("bucket")

        rows = (
            db.query(
                bucket,
                func.coalesce(func.sum(Keep.price_yen), 0).label("amount_sum"),
            )
            .filter(Keep.deleted_at.isnot(None))
            .filter(Keep.deleted_at >= start_dt, Keep.deleted_at < end_dt)
            .group_by(bucket)
            .order_by(bucket.asc())
            .all()
        )

        # --- 2) items（最近リリースした商品）をDBから取る ---
        item_rows = (
            db.query(
                Keep.id,
                Keep.deleted_at,
                Keep.product_name,
                Keep.price_yen,
            )
            .filter(Keep.deleted_at.isnot(None))
            .order_by(Keep.deleted_at.desc())
            .limit(limit)
            .all()
        )

    except (ProgrammingError, ModuleNotFoundError):
        # keeps テーブル未作成などの安全フォールバック
        rows = []
        item_rows = []

    # --- 3) series を「累計」に変換 ---
    # DBからは「期間ごとの合計（差分）」が返ってくるので、
    # ここで順番に足して「累計」にする（折れ線グラフ用）
    cumulative = 0
    series: List[dict] = []
    for r in rows:
        amount = int(r.amount_sum or 0)
        cumulative += amount

        # r.bucket は datetime（週や月の開始）なので date に変換して返す
        series.append(
            {
                "period_start": r.bucket.date(),
                "deleted_amount_cum_yen": cumulative,
            }
        )

    # --- 4) items をレスポンス形式に整形 ---
    items: List[dict] = []
    for r in item_rows:
        items.append(
            {
                "keep_id": str(r.id),  # UUID → JSONでは文字列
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