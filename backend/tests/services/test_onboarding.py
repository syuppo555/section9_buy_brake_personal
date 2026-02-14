# backend/tests/services/test_onboarding.py

import pytest
from app.services.onboarding import classify, evaluate_assessment
from app.models.user import AddictionLevel

@pytest.mark.parametrize(
    "score, expected",
    [
        (0, AddictionLevel.low),
        (4, AddictionLevel.low),
        (5, AddictionLevel.medium),
        (9, AddictionLevel.medium),
        (10, AddictionLevel.high),
        (14, AddictionLevel.high),
        (15, AddictionLevel.critical),
        (20, AddictionLevel.critical),
    ],
)
def test_classify_boundaries(score, expected):
    assert classify(score) == expected


def test_evaluate_assessment_low():
    answers = [0] * 20
    result = evaluate_assessment(answers)

    assert result.score == 0
    assert result.level == AddictionLevel.low
    assert result.recommended_keep_duration_hours == 24


def test_evaluate_assessment_critical():
    answers = [1] * 20
    result = evaluate_assessment(answers)

    assert result.score == 20
    assert result.level == AddictionLevel.critical
    assert result.recommended_keep_duration_hours == 336

def test_classify_invalid_score():
    with pytest.raises(ValueError):
        classify(-1)

    with pytest.raises(ValueError):
        classify(21)