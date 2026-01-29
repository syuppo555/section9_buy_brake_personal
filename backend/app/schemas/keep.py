#backend/app/schemas/keep.py
from pydantic import BaseModel, Field
from typing import Any


class CreateKeepRequest(BaseModel):
    reason: str = Field(..., description="キープ理由")
    keep_duration_hours: int = Field(..., gr=0, description="待機時間（時間）")
    product_snapshot: dict[str, Any] = Field(..., description="商品情報のスナップショット")


class KeepResponse(BaseModel):
    id: str
    reason: str
    status: str
    keep_until: str

    class Config:
        from_attributes = True