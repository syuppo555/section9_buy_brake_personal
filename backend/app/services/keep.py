# backend/app/services/keep.py
"""
Keep Service 重要ルール（最重要）

この Service は「キープ昨日の唯一の判断基準（Single Source ot Truth）」です。
keep に関するすべての挙動・制御は、必ずこの Service 層で決定します。

【基本ルール】
- reason (キープ理由) は必須
- keep_until = 作成時刻（created_at） + keep_duration_hours
- keep_until より前（期限前）は：
    - purchase_intent（購入意思表明）は **絶対に禁止**
    - 必ず 403 + LockedResponse を返す
- keep_until を過ぎた後（期限後）のみ：
    - purchase_intent を許可する

【status のライフサイクル】
- keeping（初期状態）
- purchase_intent
- redirected
- deleted

【イベント記録ルール（重要）】
- すべての操作で必ず keep_event を作成する
    - created（作成）
    - deleted（削除）
    - purchase_intent（購入意思）
    - redirected（外部遷移）

【設計方針】
- 業務ロジックは **Service 層のみに** 記述する
- Repository は **DB操作のみ** を担当する
- フロントエンドの判定ロジックは **一切信用しない**
"""

from datetime import datetime, timedelta, timezone
from app.models.keep import Keep
from app.models.keep_event import KeepEvent
from app.repositories.keep_repository import KeepRepository
from app.repositories.keeo_event_repository import KeepEventRepository
from app.core.exceptions import KeepValidationError

class KeepService:
    def __init__(
            self,
            keep_repo: KeepRepository,
            keep_event_repo: KeepEventRepository,
    ):
            self.keep_repo = keep_repo
            self.keep_event_repo = keep_event_repo

    def create_keep(
            self,
            *,
            user_id: str,
            reason:str,
            keep_duration_hours: int,
            product_snapshot: dict,
    ) -> Keep:
        """
        keep を新規作成する。

        Rules:
        - reason は必須
        - keep_until = now + keep_duration_hour
        - 初期 status = keeping
        - keep_event(created) を必ず作成
        """
        
        # --- validation ---
        if not reason or not reason.strip():
            raise KeepValidationError("reason is required")
        
        if keep_duration_hours <= 0:
            raise KeepValidationError("keep_duration_hours must be positive")
        
        if not product_snapshot:
            raise KeepValidationError("product_snapshot is required")
        
        # --- time calculation ---
        now = datetime.now(timezone.utc)
        keep_until = now + timedelta(hours=keep_duration_hours)

        # --- create keep ---
        keep = self.keep_repo.create(
            user_id=user_id,
            reason=reason,
            status="keeping",
            keep_until=keep_until,
            product_snapshot=product_snapshot,
        )

        # --- create event ---
        self.keep_event_repo.create(
            keep_id=keep_id,
            event_type="created",
            occurred_at=now,
            payload={
                "reason": reason,
                "keep_duration_hours": keep_duration_hours,
    },
        )

        return keep