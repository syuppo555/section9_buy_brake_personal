from __future__ import annotations

from pydantic import BaseModel, Field
from typing import List, Literal


AddictionLevel = Literal["low", "medium", "high", "critical"]


class AssessmentSubmitIn(BaseModel):
    # 例：チェックリストの回答を0/1で送る（v1想定）
    # UI側でチェック数を作るのが簡単＆拡張しやすい
    answers: List[int] = Field(min_length=1)
    checklist_version: str = Field(default="v1", max_length=50)


class AssessmentResultOut(BaseModel):
    score: int
    level: AddictionLevel
    recommended_keep_duration_hours: int

    # UI表示用：選べる候補（要件固定の 24h/3d/8d/14d）
    selectable_keep_durations_hours: List[int]

    # 現在のユーザー選択（初回は推奨が入る）
    keep_duration_hours: int
