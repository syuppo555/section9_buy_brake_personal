# backend/app/schemas/user.py
from __future__ import annotations

from uuid import UUID
from pydantic import BaseModel, ConfigDict




class MeOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    firebase_uid: str
    email: str | None = None
    addiction_level: int | None = None  # ← int
    keep_duration_hours: int | None = None
    recommended_keep_duration_hours: int | None = None
    plan_status: str | None = None      # ← str


class MePatchIn(BaseModel):
    keep_duration_hours: int | None = None
