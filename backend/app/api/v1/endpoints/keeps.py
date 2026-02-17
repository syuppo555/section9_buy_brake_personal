# backend/app/api/v1/endpoints/keeps.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError  # ✅ 🍇追加
from uuid import UUID


from app.schemas.keep import CreateKeepRequest, KeepResponse, KeepListItem
from app.schemas.keep_event import CreateKeepEventRequest, KeepEventResponse
from app.core.exceptions import KeepValidationError
from app.api.deps import get_current_user, get_db
from app.repositories.keep_repository import KeepRepository
from app.repositories.keep_event_repository import KeepEventRepository
from app.services.keep import KeepService
from app.schemas.errors import LockedResponse

router = APIRouter()

@router.post(
    "",
    response_model=KeepResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_keep(
    request: CreateKeepRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """
    キープを作成するAPI（最小実装）
    - バリデーションNG: 400
    - keeping重複（partial unique）: 409
    """

    # ✅ ここを追加：Noneなら 500 じゃなく 401 にする（原因が見えやすい）
    if current_user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="認証ユーザーを取得できません（current_user が None）",
        )

    keep_service = KeepService(
        keep_repo=KeepRepository(db),
        keep_event_repo=KeepEventRepository(db),
    )

    try:
        keep = keep_service.create_keep(
            user_id=current_user.id,
            source=request.source,
            external_product_id=request.external_product_id,
            product_name=request.product_name,
            price_yen=request.price_yen,
            product_url=request.product_url,
            image_url=request.image_url,
            reason=request.reason,
            keep_duration_hours=request.keep_duration_hours,
        )
        return {
        "id": str(keep.id),                          # UUID → str
        "reason": keep.reason,
        "status": keep.status,
        "keep_until": keep.keep_until.isoformat(),  # datetime → str
        }

    except KeepValidationError as e:
        # ✅ タイポ修正（HTTP_400）
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        )

    except IntegrityError:
        # ✅ DBエラー後はロールバック必須（次のSQLが動かなくなるのを防ぐ）
        db.rollback()

        # ✅ partial unique（status='keeping' の重複）でここに来る想定
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="すでにKeep中です",
        )

@router.get(
        "",
        response_model=list[KeepListItem]
)
def get_keeps(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """
    ログインユーザーの keeps 一覧を取得する
    """
    if current_user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="認証ユーザーを取得できません（current_user が None）",
        )

    keep_service = KeepService(
        keep_repo=KeepRepository(db),
        keep_event_repo=KeepEventRepository(db),
    )

    return keep_service.list_keeps(user_id=current_user.id)

# ==============================
# DELETE /api/v1/keeps/{id}
# ==============================
@router.delete(
    "/{keep_id}",
    status_code=status.HTTP_200_OK,
)
def delete_keep(
    keep_id: UUID,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """
    keep を論理削除する
    """

    keep_service = KeepService(
        keep_repo=KeepRepository(db),
        keep_event_repo=KeepEventRepository(db),
    )

    try:
        keep_service.delete_keep(
            keep_id=str(keep_id),
            user_id=current_user.id,
        )

        return {
            "id": str(keep_id),
            "status": "deleted",
        }

    except KeepValidationError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        )
    
# ==============================
# POST /api/v1/keeps/{id}/purchase-intent
# ==============================
@router.post(
    "/{keep_id}/purchase-intent",
    status_code=status.HTTP_200_OK,
    responses={
        403: {"model": LockedResponse},
    },
)
def purchase_intent(
    keep_id: UUID,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):  
    """
    購入意思表明
    - 期限前は 403
    """

    keep_service = KeepService(
        keep_repo=KeepRepository(db),
        keep_event_repo=KeepEventRepository(db),
    )

    try:
        keep = keep_service.request_purchase_intent(
            keep_id=str(keep_id),
            user_id=current_user.id,
        )

        return {
            "id": str(keep.id),
            "status": keep.status,
        }
    
    except KeepValidationError as e:
        # 期限前ロック
        if e.reason == "keep_locked":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=LockedResponse(
                    reason=e.reason,
                    keep_until=e.keep_until,
                    message="キープ期限前のため、まだ購入できません。",
                ).model_dump(mode="json"),
            )

        # その他の業務エラー（将来拡張用）
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=e.reason,
        )
    
# ==============================
# POST /api/v1/keeps/{id}/redirected
# ==============================
@router.post(
    "/{keep_id}/redirected",
    status_code=status.HTTP_200_OK,
)
def mark_redirected(
    keep_id: UUID,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """
    外部ECへ遷移したことを記録する
    """
    keep_service = KeepService(
        keep_repo=KeepRepository(db),
        keep_event_repo=KeepEventRepository(db),
    )

    try:
        keep = keep_service.mark_redirected(
            keep_id=str(keep_id),
            user_id=current_user.id,
        )

        return {
            "id": str(keep.id),
            "status": keep.status,
        }
    
    except KeepValidationError as e:
        # 状態不正・not found など
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        )
# ==============================
# POST /api/v1/keeps/{id}/events
# ==============================
@router.post(
    "/{keep_id}/events",
    status_code=status.HTTP_201_CREATED,
    response_model=KeepEventResponse,
    summary="keepの行動ログを記録する",
    description=(
        "keepに紐づくイベントを保存します。\n"
        "event_type: confirm_shown / confirm_yes / confirm_no\n"
        "payload: 任意（例: {\"from\": \"confirm_modal\"}）"
    ),
)
def create_keep_event(
    keep_id: UUID,
    payload: CreateKeepEventRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """
    keep に紐づく行動ログを記録する
    例：confirm_shown / confirm_yes / confirm_no
    """
    if current_user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="認証ユーザーを取得できません（current_user が None）",
        )

    keep_repo = KeepRepository(db)
    keep_event_repo = KeepEventRepository(db)

    # ① keep が「自分のもの」か確認
    keep = keep_repo.get_by_id_and_user(
        keep_id=keep_id,
        user_id=current_user.id,
    )
    if keep is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="keep not found",
        )

    # ② event を保存
    event = keep_event_repo.create(
        user_id=current_user.id,
        keep_id=keep_id,
        event_type=payload.event_type,
        payload=payload.payload,
    )

    return {
        "id": event.id,
        "keep_id": keep_id,
        "event_type": event.event_type,
    }
