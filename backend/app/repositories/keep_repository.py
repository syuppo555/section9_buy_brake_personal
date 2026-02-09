#backend/app/repositories/keep_repository.py
from sqlalchemy.orm import Session
from datetime import datetime
from app.models.keep import Keep

# Repository 内で使用する Keep のステータス定数
KEEP_STATUS_DELETED = "deleted"
KEEP_STATUS_PURCHASE_INTENT = "purchase_intent"
KEEP_STATUS_REDIRECTED = "redirected"

class KeepRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(
        self,
        *,
        user_id: str,
        source: str,
        external_product_id: str,
        status: str,
        keep_started_at: datetime,
        keep_until: datetime,
        product_name: str,
        price_yen: int,
        product_url: str,
        image_url: str | None,
        reason: str,
    ) -> Keep:
        """
        Keep をDBに保存する（DB操作のみ）
        """


        keep = Keep(
            user_id=user_id,
            source=source,
            external_product_id=external_product_id,
            status=status,
            keep_started_at=keep_started_at,
            keep_until=keep_until,
            product_name=product_name,
            price_yen=price_yen,
            product_url=product_url,
            image_url=image_url,
            reason=reason,
        )

        self.db.add(keep)
        self.db.commit()
        self.db.refresh(keep)

        return keep
    
    def list_by_user(
        self,
        *,
        user_id: str
    ) -> list[Keep]:
        """
        指定ユーザーの keeps 一覧を取得する（DB操作のみ）
        ※ deleted は一覧に含めない
        """
        return (
            self.db.query(Keep)
            .filter(
                Keep.user_id == user_id,
                Keep.status != KEEP_STATUS_DELETED,
            )
            .order_by(Keep.created_at.desc())
            .all()
        )
    
    def get_by_id_and_user(
        self,
        *,
        keep_id,
        user_id: str,
    ) -> Keep | None:
        """
        keep_id と user_id で Keep を1件取得する
        """
        return (
            self.db.query(Keep)
            .filter(
                Keep.id == keep_id,
                Keep.user_id == user_id,
                Keep.status != KEEP_STATUS_DELETED,
            )
            .first()
        )
    
    def mark_deleted(
        self,
        *,
        keep_id: str,
        user_id: str,
        deleted_at: datetime,
    ) -> int:
        """
        Keep を論理削除する（status=deleted）
        """
        result = (
            self.db.query(Keep)
            .filter(
                Keep.id == keep_id,
                Keep.user_id == user_id,
                Keep.status != KEEP_STATUS_DELETED,  # 冪等性
            )
            .update(
                {
                    Keep.status: "deleted",
                    Keep.deleted_at: deleted_at,
                }
            )
        )

        self.db.commit()
        return result

    def mark_redirected(
        self,
        *,
        keep_id: str,
        user_id: str,
        redirected_at: datetime,
    ) -> int:
        """
        Keep を redirected 状態にする（最終状態）
        成功した行数を返す
        """
        result = (
            self.db.query(Keep)
            .filter(
                Keep.id == keep_id,
                Keep.user_id == user_id,
                Keep.status == KEEP_STATUS_PURCHASE_INTENT,
            )
            .update(
                {
                    Keep.status: KEEP_STATUS_REDIRECTED,
                    Keep.redirected_at: redirected_at,
                },
                synchronize_session="fetch",
            )
        )
        
        self.db.commit()
        return result

    def update_status(
        self, 
        *,
        keep_id,
        status: str,
    ) -> None:
        """
        Keep の status を更新する（DB操作のみ）
        """
        (
            self.db.query(Keep)
            .filter(Keep.id == keep_id)
            .update(
                {
                    Keep.status: status,
                }
            )
        )
        self.db.commit()