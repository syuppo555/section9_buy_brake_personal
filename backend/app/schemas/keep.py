#backend/app/schemas/keep.py
from pydantic import BaseModel, Field
from datetime import datetime
from uuid import UUID


class CreateKeepRequest(BaseModel):
    source: str = Field(..., description="商品提供元（rakuten等）")
    external_product_id: str = Field(..., description="外部商品ID")
    product_name: str = Field(..., description="商品名")
    price_yen: int = Field(..., ge=0, description="価格（円）")
    product_url: str = Field(..., description="商品ページURL")
    reason: str = Field(..., description="キープ理由")
    keep_duration_hours: int = Field(..., gt=0, description="待機時間（時間）")


class KeepResponse(BaseModel):
    id: str
    reason: str
    status: str
    keep_until: str

    class Config:
        from_attributes = True

class KeepListItem(BaseModel):
    """
    keeps 一覧取得用レスポンス
    """
    id: UUID
    status: str
    product_name: str
    price_yen: int
    product_url: str
    keep_until: datetime
    is_expired: bool
    remaining_seconds: int