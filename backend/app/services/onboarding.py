from __future__ import annotations

from dataclasses import dataclass
from app.models.user import AddictionLevel


SELECTABLE_KEEP_HOURS = [24, 72, 192, 336]  # 24h / 3d / 8d / 14d


@dataclass(frozen=True)
class AssessmentResult:
    score: int
    level: AddictionLevel
    recommended_keep_duration_hours: int


def score_answers(answers: list[int]) -> int:
    # answers: 0/1 の配列を想定
    return sum(1 for a in answers if int(a) == 1)


def classify(score: int) -> AddictionLevel:
    # v1: 4段階（境界は運用で調整可能）
    # 例: 0-2 low / 3-5 medium / 6-8 high / 9+ critical
    if score <= 2:
        return AddictionLevel.low
    if score <= 5:
        return AddictionLevel.medium
    if score <= 8:
        return AddictionLevel.high
    return AddictionLevel.critical


def recommended_keep_hours(level: AddictionLevel) -> int:
    return {
        AddictionLevel.low: 24,
        AddictionLevel.medium: 72,
        AddictionLevel.high: 192,
        AddictionLevel.critical: 336,
    }[level]


def evaluate_assessment(answers: list[int]) -> AssessmentResult:
    s = score_answers(answers)
    lvl = classify(s)
    rec = recommended_keep_hours(lvl)
    return AssessmentResult(score=s, level=lvl, recommended_keep_duration_hours=rec)
