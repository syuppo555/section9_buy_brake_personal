# backend/app/services/discovery.py
# 外部API（楽天など）の結果を、アプリの共通フォーマットに揃える層
# ここで「必須の値が欠けた商品は返さない」ようにして、後でDB(keeps)に入れるとき困らないようにする

from __future__ import annotations

from typing import Any, Dict, List

from app.external.rakuten import RakutenApiError, search_ichiba_items
from app.schemas.product import ProductSearchResponse, ProductSummary


def _pick_first_image_url(item: Dict[str, Any]) -> str | None:
    """
    楽天は画像URLが配列で来ることが多いので、先頭の画像URLだけ拾う。
    例:
      item["mediumImageUrls"] = [{"imageUrl": "https://..."}]
    """
    urls = item.get("mediumImageUrls") or item.get("smallImageUrls") or item.get("imageUrls")
    if not urls or not isinstance(urls, list):
        return None

    first = urls[0]
    if isinstance(first, dict):
        # imageUrl の末尾に "?_ex=128x128" のような文字が付くことがあるが、今はそのまま返す
        return first.get("imageUrl")

    return None


def search_products_rakuten(q: str, page: int, page_size: int) -> ProductSearchResponse:
    """
    楽天で検索して、アプリ共通の ProductSearchResponse を返す。

    ✅ ポイント
    - DBの keeps に入れるときに必須な値（itemCode / itemName / itemUrl）が欠けてる商品は返さない
    - 返すJSONの形は app/schemas/product.py で固定される
    """
    raw = search_ichiba_items(keyword=q, page=page, hits=page_size)

    # 楽天: count = 検索ヒット総数
    total = int(raw.get("count", 0) or 0)

    # 楽天: Items = [{"Item": {...}}, {"Item": {...}} ...]
    items_raw = raw.get("Items") or []

    summaries: List[ProductSummary] = []

    for row in items_raw:
        item = row.get("Item") or {}

        # --- 必須項目（DB keeps に入れるのに必要）を安全に取り出す ---
        item_code = str(item.get("itemCode", "")).strip()
        name = str(item.get("itemName", "")).strip()
        url = str(item.get("itemUrl", "")).strip()

        # 必須が欠けてる商品はスキップ（返さない）
        if not item_code or not name or not url:
            continue

        # --- 価格（無い/壊れてても0に倒す） ---
        price_yen = int(item.get("itemPrice", 0) or 0)

        summaries.append(
            ProductSummary(
                source="rakuten",
                external_product_id=item_code,
                product_name=name,
                price_yen=price_yen,
                product_url=url,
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
