// frontend/src/features/discovery/api.ts
// ここは「バックエンドに問い合わせてデータを取る場所」だよ

import type { ProductSearchResponse, Provider, ProductDetail } from "./types";

type SearchParams = {
  q: string;
  page: number;
  pageSize: number;
  providers: Provider[]; // 将来 amazon/yahoo が増えてもここはそのまま
};

// ブラウザ用（ユーザーの画面から叩く）: http://localhost:8000
const PUBLIC_API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

// サーバー用（Next.js/Node が叩く。docker compose 内）: http://backend:8000
const INTERNAL_API_BASE_URL = process.env.API_BASE_URL_INTERNAL;

function getBaseUrl(): string {
  // ✅ サーバー側（Server Component / Node）で動いている時
  if (typeof window === "undefined") {
    if (!INTERNAL_API_BASE_URL) {
      throw new Error("API_BASE_URL_INTERNAL が未設定です（例: http://backend:8000）");
    }
    return INTERNAL_API_BASE_URL;
  }

  // ✅ ブラウザ側（Client Component）で動いている時
  if (!PUBLIC_API_BASE_URL) {
    throw new Error("NEXT_PUBLIC_API_BASE_URL が未設定です（例: http://localhost:8000）");
  }
  return PUBLIC_API_BASE_URL;
}

export async function searchProducts(params: SearchParams): Promise<ProductSearchResponse> {
  const url = new URL("/api/v1/products/search", getBaseUrl());

  // クエリをくっつける（バックエンド仕様どおり）
  url.searchParams.set("q", params.q);
  url.searchParams.set("page", String(params.page));
  url.searchParams.set("pageSize", String(params.pageSize));
  url.searchParams.set("providers", params.providers.join(",")); // "rakuten,amazon" みたいにする

  const res = await fetch(url.toString(), {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`検索APIエラー: ${res.status} ${res.statusText} ${text}`);
  }

  return (await res.json()) as ProductSearchResponse;
}

export async function getProductDetail(externalProductId: string): Promise<ProductDetail> {
  // external_product_id は ":" などが入るのでURL用にエンコードして安全にする
  const encoded = encodeURIComponent(externalProductId);

  const url = new URL(`/api/v1/products/${encoded}`, getBaseUrl());

  const res = await fetch(url.toString(), {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`商品詳細APIエラー: ${res.status} ${res.statusText} ${text}`);
  }

  return (await res.json()) as ProductDetail;
}
