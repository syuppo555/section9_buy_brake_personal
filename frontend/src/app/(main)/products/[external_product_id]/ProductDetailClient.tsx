// frontend/src/app/(main)/products/[external_product_id]/ProductDetailClient.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation"; // ✅ 追加：戻る操作に使う

import AppFrame from "@/components/ui/AppFrame";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";

import { useAuth } from "@/auth/useAuth";
import { getProductDetail } from "@/features/discovery/api";
import type { ProductDetail } from "@/features/discovery/types";

// ✅ 既存：Keepフォーム（Client Component）
import KeepForm from "./KeepForm";

type Props = {
  externalProductId: string;
};

export default function ProductDetailClient({ externalProductId }: Props) {
  const router = useRouter(); // ✅ 追加
  // ✅ Firebase token を取る
  const { getIdToken } = useAuth();

  // ✅ 画面状態
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // ✅ 追加：左上「戻る」を押したら、ひとつ前の画面（検索結果）へ戻す
  // コメント：検索条件・スクロール位置を保ちやすい（履歴で戻るため）
  const handleBack = () => {
    router.back();
  };

  useEffect(() => {
    let alive = true;

    const run = async () => {
      setLoading(true);
      setErrorMsg(null);

      try {
        // ✅ Authorization付きで商品詳細を取得（バックが認証必須でもOK）
        const p = await getProductDetail(externalProductId, { getIdToken });
        if (!alive) return;
        setProduct(p);
      } catch (e) {
        if (!alive) return;
        const msg = e instanceof Error ? e.message : "不明なエラー";
        setErrorMsg(msg);
        setProduct(null);
      } finally {
        if (alive) setLoading(false);
      }
    };

    run();

    return () => {
      alive = false;
    };
  }, [externalProductId, getIdToken]);

  const mainImage = useMemo(() => product?.image_urls?.[0] ?? null, [product]);

  // ✅ ローディング
  if (loading) {
    return (
      <AppFrame>
        {/* ✅ PageHeader 側に onBack を追加済みなら、ここで戻るが効く */}
        <PageHeader title="" onBack={handleBack} />
        <main className="flex-1 overflow-y-auto no-scrollbar px-4 pt-4 pb-6">
          <Card>
            <p className="text-sm text-gray-600">読み込み中…</p>
          </Card>
        </main>
      </AppFrame>
    );
  }

  // ✅ エラー
  if (errorMsg || !product) {
    return (
      <AppFrame>
        <PageHeader title="" onBack={handleBack} />
        <main className="flex-1 overflow-y-auto no-scrollbar px-4 pt-4 pb-6">
          <Card>
            <p className="text-sm font-bold">読み込みに失敗しました</p>
            <p className="mt-2 text-sm text-gray-600">もう一度試してね。</p>
            {errorMsg ? (
              <p className="mt-3 text-xs text-gray-500 whitespace-pre-wrap">{errorMsg}</p>
            ) : null}
          </Card>
        </main>
      </AppFrame>
    );
  }

  // ✅ 成功（既存の表示をほぼそのまま）
  return (
    <AppFrame>
      <PageHeader title="" onBack={handleBack} />
      <main className="flex-1 overflow-y-auto no-scrollbar px-4 pt-4 pb-6">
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

            {/* ✅ Keepフォーム */}
            <KeepForm
              source={product.source}
              external_product_id={product.external_product_id}
              product_name={product.product_name}
              price_yen={product.price_yen}
              product_url={product.product_url}
              image_url={mainImage}
              shop_name={product.shop_name}
            />

            {product.description ? (
              <p className="pt-2 text-sm text-gray-700 whitespace-pre-wrap">
                {product.description}
              </p>
            ) : null}
          </div>
        </Card>
      </main>
    </AppFrame>
  );
}
