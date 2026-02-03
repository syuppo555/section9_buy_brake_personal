from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.llm import  (
    LlmConfirmRequest,
    LlmEncourageRequest,
    LlmMessageResponse,
)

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

# NOTE:
# - stageごとの文言は将来 dict に切り出す予定
# - stats.piggybank_tier を使った文面分岐は後続タスク
# TODO:
# - OpenAI API を使った動的メッセージ生成に置き換える

def post_llm_confirm(payload: LlmConfirmRequest, db: Session = Depends(get_db)):
    if payload.stage == 1:
        msg = "この商品、本当に今必要？一度だけ理由を確認してみよう。"
    else:
        msg = "最終確認：明日でも困らない？本当に買う？"

    return LlmMessageResponse(message=msg)

@router.post(
    "/encourage",
    response_model=LlmMessageResponse,
    summary="断念時のねぎらいメッセージを返す（MVP）",
)

# NOTE:
# - tierごとの文言は将来 dict / 定数に切り出す予定
# TODO:
# - OpenAI API を使った動的メッセージ生成に置き換える

def post_llm_encourage(
    payload: LlmEncourageRequest,
    db: Session = Depends(get_db),
):
    """
    keep を削除（断念）した直後に表示する
    ねぎらい・励ましメッセージを返す（MVP）。

    - 現在は固定文言＋tier分岐のみ
    - OpenAI 連携は後続タスク
    """

    tier = payload.stats.piggybank_tier if payload.stats else "black"

    if tier == "black":
        msg = "よく立ち止まりました。まずは1回守れたことが大切です。"
    elif tier == "pink":
        msg = "いい判断です。少しずつコントロールできていますよ。"
    elif tier == "silver":
        msg = "ここまで積み重ねてきた成果ですね。とても順調です。"
    else:  # gold
        msg = "素晴らしい判断です。習慣としてしっかり身についています。"

    return LlmMessageResponse(message=msg)

