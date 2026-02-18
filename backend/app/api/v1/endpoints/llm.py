# backend/app/api/v1/endpoints/llm.py
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.repositories.keep_repository import KeepRepository
from app.schemas.llm import (
    LlmConfirmRequest,
    LlmEncourageRequest,
    LlmMessageResponse,
    Tone,
)
from app.models.user import AddictionLevel

router = APIRouter()

# ==============================
# 補助関数（MVPルール分岐用）
# ==============================
def _format_yen(price_yen: Optional[int]) -> str:
    return f"¥{price_yen:,}" if isinstance(price_yen, int) else "¥?"

def _level_to_tone(level: Optional[int]) -> Tone:
    mapping: dict[AddictionLevel, Tone] = {
        AddictionLevel.low: "light",
        AddictionLevel.medium: "gentle",
        AddictionLevel.high: "coach",
        AddictionLevel.critical: "stop",
    }

    if level is None:
        return "gentle"
    
    try:
        enum_level = AddictionLevel(level)
    except ValueError:
        # 1-4以外の数値だった
        return "gentle"
    
    return mapping.get(enum_level, "gentle")
    
def _build_message(tone: Tone, price_yen: Optional[int]) -> str:
    price = _format_yen(price_yen)

    templates: dict[Tone, str] = {
        "light": (
            f"{price}のお買い物です。"
            "いま買う理由をひとことでまとめてみよう。明日でも困らないなら、少し置いてもいいかも。"
        ),
        "gentle": (
            f"{price}のお買い物です。"
            "迷っている時点で丁寧に考えられています。"
            "「いま買う理由」を1つだけ挙げてみよう。"
        ),
        "coach": (
            f"{price}のお買い物です。"
            "「必要」と「欲しい」を分けて確認しよう。"
            "代わりになるものや、待てる理由はある？"
        ),
        "stop": (
            f"{price}のお買い物です。"
            "勢いで決めやすいタイミングかも。"
            "深呼吸して、「今日買う必然性」だけ確認してみよう。"
        ),
    }

    return templates.get(tone, templates["gentle"])

# ==============================
# confirm
# ==============================

@router.post(
    "/confirm",
    response_model=LlmMessageResponse,
    summary="購入前の問いかけ文を生成（MVP: ルール分岐）",
)
def post_llm_confirm(
    payload: LlmConfirmRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    if current_user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="認証ユーザーを取得できません（current_user が None）",
        )

    keep_repo = KeepRepository(db)

    keep = keep_repo.get_by_id_and_user(
        keep_id=payload.keep_id,
        user_id=current_user.id,
    )

    if keep is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="keep not found",
        )

    tone = _level_to_tone(current_user.addiction_level)
    message = _build_message(tone, keep.price_yen)

    return LlmMessageResponse(tone=tone, message=message)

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
    current_user=Depends(get_current_user),
):
    """
    keep を削除（断念）した直後に表示する
    ねぎらい・励ましメッセージを返す（MVP）。

    - 現在は固定文言＋tier分岐のみ
    - OpenAI 連携は後続タスク
    """

    if current_user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="認証ユーザーを取得できません（current_user が None）",
        )

    keep_repo = KeepRepository(db)
    keep = keep_repo.get_by_id_and_user(
        keep_id=payload.keep_id,
        user_id=current_user.id,
    )

    if keep is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="keep not found",
        )

    # NOTE: stats が None の場合は暫定で "black" 扱い（現状挙動維持）。
    # stats を必須にするかはフロント送信仕様と合わせて要検討。

    tier = payload.stats.piggybank_tier if payload.stats else "black"

    if tier == "black":
        msg = "よく立ち止まりました。まずは1回守れたことが大切です。"
    elif tier == "pink":
        msg = "いい判断です。少しずつコントロールできていますよ。"
    elif tier == "silver":
        msg = "ここまで積み重ねてきた成果ですね。とても順調です。"
    else:  # gold
        msg = "素晴らしい判断です。習慣としてしっかり身についています。"

    return LlmMessageResponse(tone="gentle", message=msg)

