#backend/app/api/v1/endpoints/keeps.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.schemas.keep import CreateKeepRequest, KeepResponse
from app.core.exceptions import KeepValidationError
from app.api.deps import get_current_user, get_db
from app.repositories.keep_repository import KeepRepository
from app.repositories.keep_event_repository import KeepEventRepository
from app.services.keep import KeepService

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
    キープを作成するAPI（DB設計変更対応）
    """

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
            reason=request.reason,
            keep_duration_hours=request.keep_duration_hours,
        )
    except KeepValidationError as e:
        raise HTTPException(
            status_code=status.Http_400_BAD_REQUEST,
            detail=str(e),
        )
    
    return keep

@router.get("",response_model=list[dict],
)
def get_keeps(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """
    ログインユーザーの keeps 一覧を取得する
    """
    keep_service = KeepService(
        keep_repo=KeepRepository(db),
        keep_event_repo=KeepEventRepository(db),
    )

    return keep_service.list_keeps(user_id=current_user.id)