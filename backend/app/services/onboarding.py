# backend/app/services/onboarding.py
from __future__ import annotations

from dataclasses import dataclass
from typing import Iterable
from app.models.user import AddictionLevel

# --- 定数 ---

QUESTION_COUNT = 20

SELECTABLE_KEEP_HOURS = [24, 72, 192, 336]  # 24h / 3d / 8d / 14d

LEVEL_THRESHOLDS = [
    (4, AddictionLevel.low),        # 0-4
    (9, AddictionLevel.medium),    # 5-9
    (14, AddictionLevel.high),      # 10-14
    (20, AddictionLevel.critical),  # 15-20
]


@dataclass(frozen=True)
class AssessmentResult:
    score: int
    level: AddictionLevel
    recommended_keep_duration_hours: int


# --- 純粋関数群 ---

def score_answers(answers: list[int]) -> int:
    answers = list(answers)

    if len(answers) != QUESTION_COUNT:
        raise ValueError(f"Expected {QUESTION_COUNT} answers")
    
    if not all(a in (0, 1) for a in answers):
        raise ValueError("Answers must be 0 or 1")
    
    return sum(answers)


def classify(score: int) -> AddictionLevel:
    for max_score, level in LEVEL_THRESHOLDS:
        if score <= max_score:
            return level
        
    raise ValueError("Invalid score range")

def recommend_keep_hours(level: AddictionLevel) -> int:
    mapping = {
        AddictionLevel.low: SELECTABLE_KEEP_HOURS[0],
        AddictionLevel.medium: SELECTABLE_KEEP_HOURS[1],
        AddictionLevel.high: SELECTABLE_KEEP_HOURS[2],
        AddictionLevel.critical: SELECTABLE_KEEP_HOURS[3],
    }
    return mapping[level]


def evaluate_assessment(answers: list[int]) -> AssessmentResult:
    s = score_answers(answers)
    lvl = classify(s)
    rec = recommended_keep_hours(lvl)

    return AssessmentResult(
        score=s, 
        level=lvl, 
        recommended_keep_duration_hours=rec)

# --- DB連携系 ---
def create_assessment(
        user_id: UUID,
        answers: list[int],
        checklist_version: str,
        assessment_repo,
        user_repo,
) -> AssessmentResult:
    
    # ① ロジック評価（純粋関数）
    result = evaluate_assessment(answers)
    
    # ② assessment 保存
    assessment_repo.create(
        user_id=user_id,
        score=result.score,
        level=result.level,
        recommend_keep_duration_hours=result.recommended_keep_duration_hours,
        checklist_version=checklist_version,
    )

    # ③ users テーブル更新
    user_repo.update_recommended_keep_duration(
        user_id=user_id,
        recommended_keep_duration_hours=result.recommended_keep_duration_hours,
        addiction_level=result.level,
    )

    return result