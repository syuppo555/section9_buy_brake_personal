#backend/app/services/keep.py
"""
Keep Service 重要ルール（最重要）

この Service は「キープ機能の唯一の判断基準（Single Source of Truth）」です。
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

from app.core.exceptions import KeepValidationError
from app.models.keep import Keep

class KeepService:
    """
    Keep機能の業務ロジックを一元管理するService（SSOT）
    """
    # ==============================
    # 設定
    # ==============================
    # API/要件の選択肢に合わせて「許可するキープ時間」を固定
    # （必要なら config/settings に移してもOK）
    ALLOWED_KEEP_DURATION_HOURS: set[int] = {24, 72, 192, 336}

    # ★ 追加：状態遷移マッピング
    ALLOWED_TRANSITIONS = {
        "keeping": {"purchase_intent", "deleted"},
        "purchase_intent": {"redirected", "deleted"},
        "redirected": set(),  # 最終状態
        "deleted": set(),     # 最終状態
    }

    # ★ 追加：遷移バリデーション共通化
    def _validate_transition(self, current_status: str, next_status: str):
        if next_status not in self.ALLOWED_TRANSITIONS.get(current_status, set()):
            raise KeepValidationError(
                f"Invalid transition: {current_status} -> {next_status}"
            )

    # ==============================

    def __init__(self, keep_repo, keep_event_repo):
        self.keep_repo = keep_repo
        self.keep_event_repo = keep_event_repo
    
    # ==============================
    # 作成（POST /keeps 用）
    # ==============================
    def create_keep(
        self,
        *,
        user_id: str,
        source: str,
        external_product_id: str,
        product_name: str,
        price_yen: int,
        product_url: str,
        image_url: str | None,
        reason: str,
        keep_duration_hours: int,
    ) -> Keep:
        """
        keep を新規作成する（DB設計変更対応版）
        """
        
        # --- validation（Serviceの責務） ---
        if not reason or not reason.strip():
            raise KeepValidationError("reason is required")
        
        if not source or not external_product_id:
            raise KeepValidationError("product identity is required")
        
        if not product_name or not product_name.strip():
            raise KeepValidationError("product_name is required")
        
        if price_yen is None or price_yen <= 0:
            raise KeepValidationError("invalid_price")
        
        if not product_url or not str(product_url).strip():
            raise KeepValidationError("product_url is required")
        
        if keep_duration_hours not in self.ALLOWED_KEEP_DURATION_HOURS:
            raise KeepValidationError("invalid_keep_duration")
        
        # --- time calculation ---
        now = datetime.now(timezone.utc)
        keep_started_at = now
        keep_until = now + timedelta(hours=keep_duration_hours)

        # --- create keep ---
        keep = self.keep_repo.create(
            user_id=user_id,
            source=source,
            external_product_id=external_product_id,
            status="keeping",
            keep_started_at=keep_started_at,
            keep_until=keep_until,
            product_name=product_name,
            price_yen=price_yen,
            product_url=product_url,
            image_url=image_url,
            reason=reason,
        )

        # --- event logging ---
        # keep を作成した瞬間の行動ログを1件残す
        self.keep_event_repo.create(
            user_id=user_id,          # ← ★追加（必須）
            keep_id=keep.id,
            event_type="created",
            payload={
                "reason": reason,
                "keep_duration_hours": keep_duration_hours,
            },
            # created_at は渡さない
            # → DB の server_default=now() が自動で入る
        )


        return keep
    
    # ==============================
    # 削除（DELETE /keeps/{id} 用）
    # ==============================
    def delete_keep(
        self, 
        *,
        keep_id: str,
        user_id: str,
    ) -> str:
        """
        keep を論理削除する
        - 既にdeletedなら冪等にOK
        - redirected は最終状態なので削除は不可（要件に合わせてここで禁止）
        """

        # --- fetch ---
        keep = self.keep_repo.get_by_id_and_user(
            keep_id=keep_id,
            user_id=user_id,
        )

        if keep is None:
            raise KeepValidationError("keep not found")
        
        # --- idempotency ---
        if keep.status == "deleted":
            return keep_id
        
        # ★ 修正：個別ガード削除 → 共通遷移チェックへ
        self._validate_transition(keep.status, "deleted")

        # --- update ---
        now = datetime.now(timezone.utc)

        updated = self.keep_repo.mark_deleted(
            keep_id=keep.id,
            user_id=user_id,
            deleted_at=now,
        )

        if updated == 0:
            raise KeepValidationError("failed_to_delete_keep")

        keep.status = "deleted"

        # --- event logging ---
        self.keep_event_repo.create(
            user_id=user_id,
            keep_id=keep.id,
            event_type="deleted",
            payload=None,
        )

        return keep_id
    
    # ==============================
    # purchase-intent（POST /keeps/{id}/purchase-intent 用）
    # ==============================  
    def request_purchase_intent(
        self,
        *,
        keep_id: str,
        user_id: str,
    ) -> Keep:
        """
        購入意思表明を行う
        - keep_until 前は必ず 403
        - status 遷移は Service が一元管理
        """
        # --- fetch ---
        keep = self.keep_repo.get_by_id_and_user(
            keep_id=keep_id,
            user_id=user_id,
        )

        if keep is None:
            raise KeepValidationError("keep not found")
        
        now = datetime.now(timezone.utc)

        # 期限ロック
        if now < keep.keep_until:
            # NOTE: ここはAPI層で 403 LockedResponse に変換される想定
            # （KeepValidationError をそのまま使うなら、例外→HTTPのマッピングで 403 を返す)
            raise KeepValidationError(
                "keep_locked",
                keep_until=keep.keep_until,
            )

        # --- idempotency（すでに purchase_intent 済み） ---
        if keep.status == "purchase_intent":
            return keep
        
        # ★ 修正：個別ガード削除 → 共通遷移チェックへ
        self._validate_transition(keep.status, "purchase_intent")
        
        self.keep_repo.update_status(
            keep_id=keep.id,
            status="purchase_intent",
        )
        keep.status = "purchase_intent"

        # --- event logging ---
        self.keep_event_repo.create(
            user_id=user_id,
            keep_id=keep.id,
            event_type="purchase_intent",
            payload=None,
        )

        return keep
    
    # ==============================
    # 期限・残り時間ロジック（表示用）
    # ==============================
    @staticmethod
    def calculate_expiration(keep: Keep) -> tuple[bool, int]:
        """
        keep の期限状態を計算する（表示用）
        """
        now = datetime.now(timezone.utc)

        if now >= keep.keep_until:
            return True, 0
            
        remaining_seconds = int(
            (keep.keep_until - now).total_seconds()
        )

        return False, remaining_seconds
    
    # ==============================
    # 一覧取得（GET /keeps 用）
    # ==============================
    def list_keeps(self, *, user_id: str) -> list[dict]:
        """
        ユーザーの keeps 一覧を取得する（表示用）
        """
        keeps = self.keep_repo.list_by_user(user_id=user_id)

        result = []
        for keep in keeps:
            is_expired, remaining_seconds = self.calculate_expiration(keep)

            result.append({
                "id": str(keep.id),
                "status": keep.status,
                "product_name": keep.product_name,
                "product_image_url": keep.image_url,
                "price_yen": keep.price_yen,
                "product_url": keep.product_url,
                "keep_until": keep.keep_until.isoformat(),
                "is_expired": is_expired,
                "remaining_seconds": remaining_seconds,
                # ✅ 追加b（同じ商品か判定するため）🍇
                "source": keep.source,
                "external_product_id": keep.external_product_id,
            })

        return result

    # ==============================
    # redirected（POST /keeps/{id}/redirected 用）
    # ==============================
    def mark_redirected(
        self,
        *,
        keep_id: str,
        user_id: str,
    ) -> Keep:
        """
        外部ECへ遷移したことを記録する
        redirected は最終状態
        """

        # --- fetch ---
        keep = self.keep_repo.get_by_id_and_user(
            keep_id=keep_id,
            user_id=user_id,
        )

        if keep is None:
            raise KeepValidationError("keep not found")
        
        # --- idempotency ---
        if keep.status == "redirected":
            return keep
        
        # ★ 修正：個別ガード削除 → 共通遷移チェックへ
        self._validate_transition(keep.status, "redirected")

        # --- update ---
        now = datetime.now(timezone.utc)

        updated = self.keep_repo.mark_redirected(
            keep_id=keep.id,
            user_id=user_id,
            redirected_at=now,
        )

        if updated == 0:
            raise KeepValidationError("failed_to_update_keep")
        
        keep.status = "redirected"

        # --- event logging ---
        self.keep_event_repo.create(
            user_id=user_id,
            keep_id=keep.id,
            event_type="redirected",
            payload=None,
        )

        return keep