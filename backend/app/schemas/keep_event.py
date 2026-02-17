# backend/app/schemas/keep_event.py
from pydantic import BaseModel, field_validator
from typing import Optional, Dict, Any

ALLOWED_EVENT_TYPES = {"confirm_shown", "confirm_yes", "confirm_no"}


class CreateKeepEventRequest(BaseModel):
    event_type: str
    payload: Optional[Dict[str, Any]] = None

    @field_validator("event_type")
    @classmethod
    def validate_event_type(cls, v: str) -> str:
        v2 = v.strip()
        if v2 not in ALLOWED_EVENT_TYPES:
            raise ValueError(f"event_type must be one of {sorted(ALLOWED_EVENT_TYPES)}")
        return v2

from uuid import UUID

class KeepEventResponse(BaseModel):
    id: UUID
    keep_id: UUID
    event_type: str
