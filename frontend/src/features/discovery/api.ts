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

// // ✅ 認証オプション（AuthProvider の getIdToken を渡す）
// type AuthOption = {
//   getIdToken?: (forceRefresh?: boolean) => Promise<string>;
// };

// // ブラウザ用（ユーザーの画面から叩く）: http://localhost:8000
// const PUBLIC_API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

// // サーバー用（Next.js/Node が叩く。docker compose 内）: http://backend:8000
// const INTERNAL_API_BASE_URL = process.env.API_BASE_URL_INTERNAL;

// function getBaseUrl(): string {
//   // ✅ サーバー側（Server Component / Node）で動いている時
//   if (typeof window === "undefined") {
//     if (!INTERNAL_API_BASE_URL) {
//       throw new Error("API_BASE_URL_INTERNAL が未設定です（例: http://backend:8000）");
//     }
//     return INTERNAL_API_BASE_URL;
//   }

//   // ✅ ブラウザ側（Client Component）で動いている時
//   if (!PUBLIC_API_BASE_URL) {
//     throw new Error("NEXT_PUBLIC_API_BASE_URL が未設定です（例: http://localhost:8000）");
//   }
//   return PUBLIC_API_BASE_URL;
// }

// // ✅ 必要なら Authorization を付ける（getIdToken があるときだけ）
// async function buildHeaders(auth?: AuthOption): Promise<Record<string, string>> {
//   const headers: Record<string, string> = {
//     "Content-Type": "application/json",
//   };

//   if (auth?.getIdToken) {
//     try {
//       // ✅ 未ログインなどで失敗しても落とさない
//       const token = await auth.getIdToken(false);
//       headers.Authorization = `Bearer ${token}`;
//     } catch {
//       // トークン取得失敗時は Authorization を付けないで続行
//     }
//   }

//   return headers;
// }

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
