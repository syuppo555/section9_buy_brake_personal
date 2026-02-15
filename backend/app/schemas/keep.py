#backend/app/schemas/keep.py
from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional


class CreateKeepRequest(BaseModel):
    source: str = Field(..., description="商品提供元（rakuten等）")
    external_product_id: str = Field(..., description="外部商品ID")
    product_name: str = Field(..., description="商品名")
    price_yen: int = Field(..., ge=0, description="価格（円）")
    product_url: str = Field(..., description="商品ページURL")
    image_url: Optional[str] = Field(None, description="商品画像URL")  # ★追加
    reason: str = Field(..., description="キープ理由")
    keep_duration_hours: int = Field(..., gt=0, description="待機時間（時間）")


class KeepResponse(BaseModel):
    id: str
    reason: str
    status: str
    keep_until: str


class KeepListItem(BaseModel):
    """
    keeps 一覧取得用レスポンス
    """
    id: str
    status: str

     # ✅ 追加：同じ商品判定に必要🍇
    source: str
    external_product_id: str

    # 商品情報
    product_name: str
    product_image_url: Optional[str]
    price_yen: int
    product_url: str

    # 期限・表示制御
    keep_until: str
    is_expired: bool
    remaining_seconds: int