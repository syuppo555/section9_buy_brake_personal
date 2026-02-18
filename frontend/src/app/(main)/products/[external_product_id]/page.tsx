// frontend/src/app/(main)/products/[external_product_id]/page.tsx
// 商品詳細ページ（Client側で token を付けて1件取得して表示）
//
// 理由：バックエンドの /products/{id} が認証必須のため
// Server Component だと Firebase の idToken を取れないので、Client Component に寄せる

import ProductDetailClient from "./ProductDetailClient";

type Props = {
  params: Promise<{ external_product_id: string }>;
};

export default async function ProductDetailPage({ params }: Props) {
  const { external_product_id } = await params;

  // ✅ ここでは fetch しない（Serverでは token を取れないため）
  return <ProductDetailClient externalProductId={external_product_id} />;
}
