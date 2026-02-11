# backend/app/schemas/product.py
# 返すJSONの形を「ここ」で固定する（フロントが安心して使える）

from __future__ import annotations

from typing import List, Optional

from pydantic import BaseModel, Field


class ProductSummary(BaseModel):
    # required: source, external_product_id, product_name, price_yen, product_url
    source: str = Field(..., example="rakuten", description="情報の出所（rakuten, amazon, yahoo等）")
    external_product_id: str = Field(..., description="各サイト固有ID")
    product_name: str
    price_yen: int
    product_url: str  # URLのバリデーションで落ちる事故を避けるため、まずは str にする
    image_url: Optional[str] = None
    shop_name: Optional[str] = None
    point_rate: Optional[int] = None
    review_average: Optional[float] = None
    review_count: Optional[int] = None


class ProductSearchResponse(BaseModel):
    # required: items, page, pageSize, total
    items: List[ProductSummary]
    page: int
    pageSize: int
    total: int


class ProductDetail(BaseModel):
    """
    商品詳細（MVP）
    - 検索結果と同等レベルの情報を返す（レビュー等のリッチ情報は不要）
    """
    source: str = Field(..., example="rakuten")
    external_product_id: str = Field(..., description="各サイト固有ID（例: shopcode:itemcode）")
    product_name: str
    price_yen: int
    product_url: str
    image_urls: List[str] = Field(default_factory=list)
    shop_name: Optional[str] = None
    description: Optional[str] = None