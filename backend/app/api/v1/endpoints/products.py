# backend/app/api/v1/endpoints/products.py
# /api/v1/products/search を生やす

from __future__ import annotations

from fastapi import APIRouter, HTTPException, Query

# 認証を付けたい場合は下の2行を使う
# from fastapi import Depends
# from app.api.deps import get_current_user

from app.external.rakuten import RakutenApiError, RakutenNotFoundError
from app.schemas.product import ProductSearchResponse, ProductDetail
from app.services.discovery import search_products_rakuten, get_product_detail_rakuten

router = APIRouter()


@router.get("/search", response_model=ProductSearchResponse)
def search_products(
    q: str = Query(..., min_length=1, description="検索キーワード"),
    page: int = Query(1, ge=1),
    pageSize: int = Query(20, ge=1, le=30),
    providers: str = Query("rakuten", description="例: rakuten / rakuten,amazon"),
    # current_user = Depends(get_current_user),  # ログイン必須にするならON
) -> ProductSearchResponse:
    # providers は将来拡張用。いまは rakuten のみ対応
    provider_list = [p.strip() for p in providers.split(",") if p.strip()]
    if not provider_list:
        raise HTTPException(status_code=400, detail="providers is empty")

    if provider_list != ["rakuten"]:
        # MVPでは明示的に弾いておく（中途半端に無視しない）
        raise HTTPException(status_code=400, detail="Only providers=rakuten is supported for now")

    try:
        return search_products_rakuten(q=q, page=page, page_size=pageSize)
    except RakutenApiError as e:
        raise HTTPException(status_code=502, detail=str(e))


@router.get("/{external_product_id}", response_model=ProductDetail)
def get_product_detail(
    external_product_id: str,
    source: str = Query("rakuten", description="将来拡張用。いまはrakuten固定"),
) -> ProductDetail:
    # ✅ MVPでは source=rakuten だけ対応
    if source != "rakuten":
        raise HTTPException(status_code=400, detail="Only source=rakuten is supported for now")

    try:
        return get_product_detail_rakuten(external_product_id=external_product_id)

    except RakutenNotFoundError:
        # ✅ 見つからない → 404（文言は短く）
        raise HTTPException(status_code=404, detail="商品が見つかりません")

    except RakutenApiError:
        # ✅ 外部API起因 → 502（文言は短く）
        raise HTTPException(status_code=502, detail="外部サービス取得エラー")
