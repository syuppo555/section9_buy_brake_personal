// frontend/src/features/discovery/api.ts
// ここは「バックエンドに問い合わせてデータを取る場所」だよ

import type { ProductSearchResponse, Provider } from "./types";
import type { ProductDetail } from "./types";

type SearchParams = {
  q: string;
  page: number;
  pageSize: number;
  providers: Provider[]; // 将来 amazon/yahoo が増えてもここはそのまま
};

// 環境変数：フロントから見えるように NEXT_PUBLIC_ が必要
// 例：NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export async function searchProducts(params: SearchParams): Promise<ProductSearchResponse> {
  if (!API_BASE_URL) {
    // ここで止めると「設定が足りない」がすぐ分かるよ
    throw new Error("NEXT_PUBLIC_API_BASE_URL が未設定です（例: http://localhost:8000）");
  }

  const url = new URL("/api/v1/products/search", API_BASE_URL);

  // クエリをくっつける（バックエンド仕様どおり）
  url.searchParams.set("q", params.q);
  url.searchParams.set("page", String(params.page));
  url.searchParams.set("pageSize", String(params.pageSize));
  url.searchParams.set("providers", params.providers.join(",")); // "rakuten,amazon" みたいにする

  const res = await fetch(url.toString(), {
    method: "GET",
    headers: { "Content-Type": "application/json" },
    // GET なので body は無し
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`検索APIエラー: ${res.status} ${res.statusText} ${text}`);
  }

  const data = (await res.json()) as ProductSearchResponse;
  return data;
}

export async function getProductDetail(externalProductId: string): Promise<ProductDetail> {
  if (!API_BASE_URL) {
    throw new Error("NEXT_PUBLIC_API_BASE_URL が未設定です（例: http://localhost:8000）");
  }

  // external_product_id は ":" などが入るのでURL用にエンコードして安全にする
  const encoded = encodeURIComponent(externalProductId);

  const url = new URL(`/api/v1/products/${encoded}`, API_BASE_URL);

  const res = await fetch(url.toString(), {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`商品詳細APIエラー: ${res.status} ${res.statusText} ${text}`);
  }

  const data = (await res.json()) as ProductDetail;
  return data;
}
