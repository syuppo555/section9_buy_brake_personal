// frontend/src/app/(main)/products/[external_product_id]/ProductDetailClient.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation"; // ✅ 追加：戻る操作に使う

import AppFrame from "@/components/ui/AppFrame";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";

import { getProductDetail } from "@/features/discovery/api";
import type { ProductDetail } from "@/features/discovery/types";
import { waitForAuthReady } from "@/lib/firebase/client";

// ✅ 追加：表示前整形（高画質URL / description整形）
import { formatProductDescription, upgradeRakutenImageUrl } from "@/features/discovery/utils";

// ✅ 既存：Keepフォーム（Client Component）
import KeepForm from "./KeepForm";

type Props = {
  externalProductId: string;
};

export default function ProductDetailClient({ externalProductId }: Props) {
  const router = useRouter(); // ✅ 追加

  // ✅ 画面状態
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // ✅ 追加：左上「戻る」を押したら、ひとつ前の画面（検索結果）へ戻す
  // コメント：検索条件・スクロール位置を保ちやすい（履歴で戻るため）
  const handleBack = (): void => {
    router.back();
  };

  useEffect(() => {
    let alive: boolean = true;

    const run = async (): Promise<void> => {
      setLoading(true);
      setErrorMsg(null);

      try {
        // ✅ 認証必須APIを叩く前に、Firebaseのログイン状態が確定するまで待つ
        await waitForAuthReady();

        const p: ProductDetail = await getProductDetail(externalProductId);
        if (!alive) return;
        setProduct(p);
      } catch (e: unknown) {
        if (!alive) return;
        const msg: string = e instanceof Error ? e.message : "不明なエラー";
        setErrorMsg(msg);
        setProduct(null);
      } finally {
        if (alive) setLoading(false);
      }
    };

    run();

    return (): void => {
      alive = false;
    };
  }, [externalProductId]);

  // ✅ 画像（1枚目）を「表示前に」高画質化して使う
  const mainImage: string | null = useMemo(() => {
    const raw: string | null = product?.image_urls?.[0] ?? null;
    if (!raw) return null;
    return upgradeRakutenImageUrl(raw, 1000);
  }, [product]);

  // ✅ description を「安全にテキスト化して」読みやすく整形する
  const formattedDescription: string | null = useMemo(() => {
    return formatProductDescription(product?.description ?? null);
  }, [product]);

  // ✅ 一時デバッグ：RAW と 整形後を比較する（確認できたら消す）
  useEffect((): void => {
    if (!product) return;
    // eslint-disable-next-line no-console
    console.log("RAW:", product?.description);
    // eslint-disable-next-line no-console
    console.log("FORMATTED:", formattedDescription);
  }, [product, formattedDescription]);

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

            {/* ✅ Keepフォーム（画像URLも高画質版を渡す） */}
            <KeepForm
              source={product.source}
              external_product_id={product.external_product_id}
              product_name={product.product_name}
              price_yen={product.price_yen}
              product_url={product.product_url}
              image_url={mainImage}
              shop_name={product.shop_name}
            />

            {formattedDescription ? (
              <p className="pt-2 text-sm text-gray-700 whitespace-pre-wrap">
                {formattedDescription}
              </p>
            ) : null}
          </div>
        </Card>
      </main>
    </AppFrame>
  );
}
