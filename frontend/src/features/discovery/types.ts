// frontend/src/features/discovery/types.ts
// ここは「バックエンドのレスポンス形」をそのまま写す場所だよ

export type Provider = "rakuten" | "amazon" | "yahoo";

// バックエンドの ProductSummary と同じ形
export type ProductSummary = {
  source: string; // 例: "rakuten"
  external_product_id: string;
  product_name: string;
  price_yen: number;
  product_url: string;
  image_url: string | null;
  shop_name: string | null;
  review_average: number | null;
  review_count: number | null;
};

export type ProductSearchResponse = {
  items: ProductSummary[];
  page: number;
  pageSize: number;
  total: number;
};

// バックエンドの ProductDetail と同じ形
export type ProductDetail = {
  source: string;
  external_product_id: string;
  product_name: string;
  price_yen: number;
  product_url: string;
  image_urls: string[];
  shop_name: string | null;
  description: string | null;
};
