// frontend/src/features/discovery/api.ts
// ここは「バックエンドに問い合わせてデータを取る場所」だよ

import { apiGet } from "@/lib/api";
import type { ProductDetail, ProductSearchResponse, Provider } from "./types";

type SearchParams = {
  q: string;
  page: number;
  pageSize: number;
  providers: Provider[]; // 将来 amazon/yahoo が増えてもここはそのまま
};

export async function searchProducts(params: SearchParams): Promise<ProductSearchResponse> {
  // ✅ URL組み立ては query string を作って apiGet に渡す
  const query = new URLSearchParams({
    q: params.q,
    page: String(params.page),
    pageSize: String(params.pageSize),
    providers: params.providers.join(","),
  });

  return apiGet<ProductSearchResponse>(`/api/v1/products/search?${query.toString()}`);
}

export async function getProductDetail(externalProductId: string): Promise<ProductDetail> {
  // external_product_id の二重エンコード防止
  const normalized = decodeURIComponent(externalProductId);
  const encoded = encodeURIComponent(normalized);

  // ✅ CHANGED: fetch → apiGet
  return apiGet<ProductDetail>(`/api/v1/products/${encoded}`);
}
