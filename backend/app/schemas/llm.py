# backend/app/schemas/llm.py

from pydantic import BaseModel
from typing import Optional, Literal
from uuid import UUID

PiggybankTier = Literal["black", "pink", "silver", "gold"]

class StatsSnapshot(BaseModel):
    deleted_count: int
    deleted_amount_yen: int
    piggybank_tier: PiggybankTier

class LlmConfirmRequest(BaseModel):
    keep_id: UUID
    stage: Literal[1, 2]
    stats: Optional[StatsSnapshot] = None

class LlmEncourageRequest(BaseModel):
    keep_id: UUID
    stats: Optional[StatsSnapshot] = None
    
class LlmMessageResponse(BaseModel):
    message: str

