from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.repositories.user_repository import UserRepository
from app.repositories.addiction_assessment_repository import AddictionAssessmentRepository
from app.schemas.assessment import AssessmentSubmitIn, AssessmentResultOut
from app.services.onboarding import evaluate_assessment, SELECTABLE_KEEP_HOURS

# ✅ users.py と同じ認証依存を使う
from app.api.v1.endpoints.users import get_current_user  # ここが重要

router = APIRouter()


def _pick(mapping_or_obj, key: str):
    if mapping_or_obj is None:
        return None
    if isinstance(mapping_or_obj, dict):
        v = mapping_or_obj.get(key)
        return v if isinstance(v, str) and v else None
    v = getattr(mapping_or_obj, key, None)
    return v if isinstance(v, str) and v else None


def _level_to_int(level: str) -> int:
    """
    onboarding.evaluate_assessment の result.level（"low" 等）を
    DB（users.addiction_level / addiction_assessments.level）の int へ変換する。
    """
    mapping = {"low": 1, "medium": 2, "high": 3, "critical": 4}
    try:
        return mapping[level]
    except KeyError:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Unexpected assessment level: {level}",
        )


@router.post("/assessments", response_model=AssessmentResultOut)
async def submit_assessment(
    body: AssessmentSubmitIn,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(get_current_user),
):
    firebase_uid = _pick(current_user, "uid")
    email = _pick(current_user, "email")

    if not firebase_uid:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid auth context")

    # user upsert
    user_repo = UserRepository(db)
    user = await user_repo.upsert_from_firebase(firebase_uid=firebase_uid, email=email)

    # evaluate（result.level は "low" 等）
    result = evaluate_assessment(body.answers)

    # ✅ level を int に変換（DB保存用）
    level_int = _level_to_int(result.level)

    # save assessment row（DB: addiction_assessments.level は int）
    assess_repo = AddictionAssessmentRepository(db)
    await assess_repo.create(
        user_id=user.id,
        score=result.score,
        level=level_int,  # ✅ intで保存
        recommended_keep_duration_hours=result.recommended_keep_duration_hours,
        checklist_version=body.checklist_version,
    )

    # apply to user profile（users.addiction_level は int）
    await user_repo.apply_assessment_result(
        user=user,
        level=level_int,  # ✅ intで保存（user_repository.py は触らない）
        recommended_keep_duration_hours=result.recommended_keep_duration_hours,
        keep_duration_hours_if_empty=result.recommended_keep_duration_hours,
    )

    await db.commit()
    await db.refresh(user)

    return AssessmentResultOut(
        score=result.score,
        level=result.level,  # ✅ 文字列で返す（UI用）
        recommended_keep_duration_hours=result.recommended_keep_duration_hours,
        selectable_keep_durations_hours=SELECTABLE_KEEP_HOURS,
        keep_duration_hours=user.keep_duration_hours or result.recommended_keep_duration_hours,
    )

