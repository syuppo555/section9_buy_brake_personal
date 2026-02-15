#backend/app/repositories/addiction_assessment_repository.py
from sqlalchemy.orm import Session
from app.models.addiction_assessment import AddictionAssessment
from uuid import UUID


class AddictionAssessmentRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(
        self,
        user_id: UUID,
        score: int,
        level: int,
        recommended_keep_duration_hours: int,
        checklist_version: str,
    ) -> AddictionAssessment:
        row = AddictionAssessment(
            user_id=user_id,
            score=score,
            level=level,
            recommended_keep_duration_hours=recommended_keep_duration_hours,
            checklist_version=checklist_version,
        )
        self.db.add(row)
        self.db.flush()
        return row
