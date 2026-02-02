from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.llm import LlmConfirmRequest, LlmMessageResponse

router = APIRouter()

@router.post(
    "/confirm",
    response_model=LlmMessageResponse,
    summary="購入前の問いかけ文を生成（MVP: 定型文）",
    description=(
        "購入前の確認メッセージを返します。\n"
        "- MVPでは定型文で返却\n"
        "- stats は将来の文面分岐のため任意で受け取れる形"
    ),
)
def post_llm_confirm(payload: LlmConfirmRequest, db: Session = Depends(get_db)):
    if payload.stage == 1:
        msg = "この商品、本当に今必要？一度だけ理由を確認してみよう。"
    else:
        msg = "最終確認：明日でも困らない？本当に買う？"

    return LlmMessageResponse(message=msg)
