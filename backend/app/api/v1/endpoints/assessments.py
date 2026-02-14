#backend/app/api/v1/endpoints/assessments.py
from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.models.user import User
from app.repositories.user_repository import UserRepository
from app.repositories.addiction_assessment_repository import AddictionAssessmentRepository
from app.schemas.assessment import AssessmentSubmitIn, AssessmentResultOut
from app.services.onboarding import create_assessment, SELECTABLE_KEEP_HOURS

router = APIRouter()


@router.post("", response_model=AssessmentResultOut)
def submit_assessment(
    body: AssessmentSubmitIn,
    db: Session = Depends(get_db),
    current_user: User =Depends(get_current_user),
):

    user_repo = UserRepository(db)
    assessment_repo = AddictionAssessmentRepository(db)

    # ---------------------------------
    # assessment実行（Serviceに委譲）
    # ---------------------------------
    result = create_assessment(
        user=current_user,
        answers=body.answers,
        checklist_version=body.checklist_version,
        assessment_repo=assessment_repo,
        user_repo=user_repo,
        db=db,
    )

    # ---------------------------------
    # レスポンス
    # ---------------------------------
    return AssessmentResultOut(
        score=result.score,
        level=result.level.name,
        recommended_keep_duration_hours=result.recommended_keep_duration_hours,
        selectable_keep_durations_hours=SELECTABLE_KEEP_HOURS,
        keep_duration_hours=current_user.keep_duration_hours
        or result.recommended_keep_duration_hours,
    )