from __future__ import annotations

from sqlalchemy.ext.asyncio import AsyncSession

from app.models.addiction_assessment import AddictionAssessment


class AddictionAssessmentRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create(
        self,
        user_id,
        score: int,
        level: int,  # ✅ DBが int なので int にする
        recommended_keep_duration_hours: int,
        checklist_version: str,
    ) -> AddictionAssessment:
        row = AddictionAssessment(
            user_id=user_id,
            score=score,
            level=level,  # ✅ int を保存
            recommended_keep_duration_hours=recommended_keep_duration_hours,
            checklist_version=checklist_version,
        )
        self.db.add(row)
        await self.db.flush()
        return row
