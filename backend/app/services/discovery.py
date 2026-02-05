# backend/app/services/discovery.py
# 外部APIの結果を、アプリの共通フォーマットに揃える層

from __future__ import annotations

from typing import Any, Dict, List

from app.external.rakuten import RakutenApiError, search_ichiba_items
from app.schemas.product import ProductSearchResponse, ProductSummary


def _pick_first_image_url(item: Dict[str, Any]) -> str | None:
    # 楽天は画像が配列で来ることが多いので、先頭だけ取る
    # 例: item["mediumImageUrls"] = [{"imageUrl": "..."}]
    urls = item.get("mediumImageUrls") or item.get("smallImageUrls") or item.get("imageUrls")
    if not urls or not isinstance(urls, list):
        return None
    first = urls[0]
    if isinstance(first, dict):
        return first.get("imageUrl")
    return None


def search_products_rakuten(q: str, page: int, page_size: int) -> ProductSearchResponse:
    """
    楽天で検索して、ProductSearchResponse を返す
    """
    raw = search_ichiba_items(keyword=q, page=page, hits=page_size)

    total = int(raw.get("count", 0))
    items_raw = raw.get("Items") or []

    summaries: List[ProductSummary] = []
    for row in items_raw:
        item = row.get("Item") or {}

        summaries.append(
            ProductSummary(
                source="rakuten",
                external_product_id=str(item.get("itemCode", "")),
                product_name=str(item.get("itemName", "")),
                price_yen=int(item.get("itemPrice", 0) or 0),
                product_url=str(item.get("itemUrl", "")),
                image_url=_pick_first_image_url(item),
                shop_name=item.get("shopName"),
                point_rate=item.get("pointRate"),
                review_average=item.get("reviewAverage"),
                review_count=item.get("reviewCount"),
            )
        )

    return ProductSearchResponse(
        items=summaries,
        page=page,
        pageSize=page_size,
        total=total,
    )
