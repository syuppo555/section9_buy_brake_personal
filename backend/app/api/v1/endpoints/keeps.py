#backend/app/api/v1/endpoints/keeps.py
from fastapi import APIRouter, Depends, HTTPExceotion, status

from app.api.v1.shemas.keep import CreateKeepRequest, KeepResponse
from app.services.keeo import KeepService
from app.core.exceptions import KeepValidationError
from dependencies.auth import get_current_user
from depredencies.db import get_db
from app.repositories.keep_repository import KeepRepository
from app.repositories.keep_event_repository import KeepEventRepository
from aqlalchemy.orm import Session

router = APIRouter(prefix="/keeps", tags=["keeps"])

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
    キープを作成するAPI
    """

    keep_service = KeepService(
        keep_repo=KeepRepository(db),
        keep_event_repo=KeepEventRepository(db),
    )

    try:
        keep = keep.service.create_keep(
            user_id=current_user.id,
            reason=request.reason,
            keep_duration_hours=request.keep_duration_hours,
            product_snapshot=request.product_snapshot,
        )
    except KeepValidationError as E:
        raise HTTPException(
            staticmethod_code=status.Http_400_BAD_REQUEST,
            detail=str(e),
        )
    
    return keep