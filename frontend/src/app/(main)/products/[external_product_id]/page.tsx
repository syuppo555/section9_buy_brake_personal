// frontend/src/app/(main)/products/[external_product_id]/page.tsx
// 商品詳細ページ（実APIで1件取得して表示）

import Image from "next/image";

import AppFrame from "@/components/ui/AppFrame";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";

import { getProductDetail } from "@/features/discovery/api";
import type { ProductDetail } from "@/features/discovery/types";

type Props = {
  params: Promise<{ external_product_id: string }>; // ✅ Promise にする
};

export default async function ProductDetailPage({ params }: Props) {
  const { external_product_id } = await params; // ✅ awaitしてから使う
  // params は Next.js がURLから取り出してくれる
  const externalProductId = external_product_id;

  // 実APIで商品を1件取る
  const product: ProductDetail = await getProductDetail(externalProductId);

  const mainImage = product.image_urls?.[0] ?? null;

  return (
    <AppFrame>
      <PageHeader title="戻る" />

      <main className="flex-1 overflow-y-auto px-4 pt-4 pb-6">
        <Card>
          {/* 画像 */}
          <div className="rounded-2xl overflow-hidden bg-gray-100">
            <div className="relative aspect-square">
              {mainImage ? (
                <Image
                  src={mainImage}
                  alt={product.product_name}
                  fill
                  className="object-cover"
                  // 外部画像で next.config 設定が無いと落ちることがあるので回避
                  unoptimized
                />
              ) : (
                <div className="h-full w-full flex items-center justify-center text-sm text-gray-400">
                  画像なし
                </div>
              )}
            </div>
          </div>

          {/* テキスト */}
          <div className="mt-4 space-y-2">
            <p className="text-xl font-semibold text-purple-700">{product.product_name}</p>

            {product.shop_name ? (
              <p className="text-sm text-gray-600">{product.shop_name}</p>
            ) : null}

            <p className="text-2xl font-bold text-purple-700">
              ¥{product.price_yen.toLocaleString()}
            </p>

            {product.description ? (
              <p className="pt-2 text-sm text-gray-700 whitespace-pre-wrap">
                {product.description}
              </p>
            ) : null}
          </div>

          {/* 次のタスクでここに「キープ理由入力＋キープ追加ボタン」を入れる */}
          <div className="mt-6 text-xs text-gray-500">
            次：キープ理由入力UIとPOST /keeps をここに追加
          </div>
        </Card>
      </main>
    </AppFrame>
  );
}
