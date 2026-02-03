# backend/app/schemas/user.py
from __future__ import annotations

from typing import Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict

# 既に enum を app.models.user 側で定義している前提
from app.models.user import AddictionLevel, PlanStatus


class MeOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    firebase_uid: str
    email: str | None = None
    addiction_level: AddictionLevel | None = None
    keep_duration_hours: int | None = None
    recommended_keep_duration_hours: int | None = None
    plan_status: PlanStatus | None = None


class MePatchIn(BaseModel):
    keep_duration_hours: int | None = None
