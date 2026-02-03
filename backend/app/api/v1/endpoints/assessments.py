from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user
from app.db.session import get_db
from app.repositories.user_repository import UserRepository
from app.repositories.addiction_assessment_repository import AddictionAssessmentRepository
from app.schemas.assessment import AssessmentSubmitIn, AssessmentResultOut
from app.services.onboarding import evaluate_assessment, SELECTABLE_KEEP_HOURS

router = APIRouter()


@router.post("/assessments", response_model=AssessmentResultOut)
async def submit_assessment(
    body: AssessmentSubmitIn,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(get_current_user),
):
    firebase_uid = getattr(current_user, "uid", None) or current_user.get("uid")  # type: ignore
    email = getattr(current_user, "email", None) or current_user.get("email")  # type: ignore

    if not firebase_uid:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid auth context")

    # user upsert
    user_repo = UserRepository(db)
    user = await user_repo.upsert_from_firebase(firebase_uid=firebase_uid, email=email)

    # evaluate
    result = evaluate_assessment(body.answers)

    # save assessment row
    assess_repo = AddictionAssessmentRepository(db)
    await assess_repo.create(
        user_id=user.id,
        score=result.score,
        level=result.level,
        recommended_keep_duration_hours=result.recommended_keep_duration_hours,
        checklist_version=body.checklist_version,
    )

    # apply to user profile
    await user_repo.apply_assessment_result(
        user=user,
        level=result.level,
        recommended_keep_duration_hours=result.recommended_keep_duration_hours,
        keep_duration_hours_if_empty=result.recommended_keep_duration_hours,
    )

    await db.commit()
    await db.refresh(user)

    return AssessmentResultOut(
        score=result.score,
        level=result.level.value,
        recommended_keep_duration_hours=result.recommended_keep_duration_hours,
        selectable_keep_durations_hours=SELECTABLE_KEEP_HOURS,
        keep_duration_hours=user.keep_duration_hours or result.recommended_keep_duration_hours,
    )
