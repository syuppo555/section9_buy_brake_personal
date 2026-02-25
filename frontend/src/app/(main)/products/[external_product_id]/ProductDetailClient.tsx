// frontend/src/app/(main)/products/[external_product_id]/ProductDetailClient.tsx
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation"; // ✅ 追加：戻る操作に使う

import AppFrame from "@/components/ui/AppFrame";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";

import { getProductDetail } from "@/features/discovery/api";
import type { ProductDetail } from "@/features/discovery/types";
import { waitForAuthReady } from "@/lib/firebase/client";

// ✅ 追加：表示前整形（高画質URL / description整形）
import { formatDescription, formatImageUrlForDisplay } from "@/features/discovery/utils";

// ✅ 既存：Keepフォーム（Client Component）
import KeepForm from "./KeepForm";

type Props = {
  externalProductId: string;
};

type DisplayImage = {
  // ✅ 元URL（失敗時のフォールバック用）
  raw: string;
  // ✅ 高画質化URL（通常はこちらを使う）
  hi: string;
};

export default function ProductDetailClient({ externalProductId }: Props) {
  const router = useRouter(); // ✅ 追加

  // ✅ 画面状態
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // ✅ 今表示している画像の番号
  const [selectedImageIndex, setSelectedImageIndex] = useState<number>(0);

  // ✅ 高画質URLが404などで失敗したら、そのindexだけ元URLへ戻す
  const [brokenImageIndexes, setBrokenImageIndexes] = useState<Record<number, boolean>>({});

  // ✅ メイン画像の横スワイプ用
  const carouselRef = useRef<HTMLDivElement | null>(null);
  const rafIdRef = useRef<number | null>(null);

  // ✅ PCマウスドラッグ用（掴んで横スクロール）
  const isPointerDownRef = useRef<boolean>(false);
  const startXRef = useRef<number>(0);
  const startScrollLeftRef = useRef<number>(0);

  // ✅ 追加：左右ボタンで移動中かどうか（連打で暴れないようにする）
  const isNavAnimatingRef = useRef<boolean>(false);

  // ✅ 戻る
  const handleBack = (): void => {
    router.back();
  };

  useEffect(() => {
    let alive: boolean = true;

    const run = async (): Promise<void> => {
      setLoading(true);
      setErrorMsg(null);

      try {
        await waitForAuthReady();

        const p: ProductDetail = await getProductDetail(externalProductId);
        if (!alive) return;

        setProduct(p);

        // ✅ 商品が変わったら初期化
        setSelectedImageIndex(0);
        setBrokenImageIndexes({});

        // ✅ スクロール位置も先頭へ
        requestAnimationFrame(() => {
          if (!carouselRef.current) return;
          carouselRef.current.scrollTo({ left: 0, behavior: "auto" });
        });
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
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, [externalProductId]);

  // ✅ 全画像を「表示前に」高画質化して使う（既存ロジックは触らない）
  const displayImages: DisplayImage[] = useMemo(() => {
    const raws: string[] = product?.image_urls ?? [];
    if (raws.length === 0) return [];

    const source: string = product?.source ?? "unknown";
    return raws.map((raw: string) => ({
      raw,
      hi: formatImageUrlForDisplay(raw, source),
    }));
  }, [product]);

  // ✅ メイン画像の src を決める（壊れてたら元URLへ）
  const getMainSrc = (idx: number): string | null => {
    if (displayImages.length === 0) return null;

    const safeIndex: number = idx >= 0 && idx < displayImages.length ? idx : 0;
    const isBroken: boolean = brokenImageIndexes[safeIndex] === true;

    return isBroken
      ? (displayImages[safeIndex]?.raw ?? null)
      : (displayImages[safeIndex]?.hi ?? null);
  };

  // ✅ description 整形（既存維持）
  const formattedDescription: string | null = useMemo(() => {
    const source: string = product?.source ?? "unknown";
    return formatDescription(product?.description ?? null, source);
  }, [product]);

  // ✅ 横スワイプ（スクロール）で index を更新する
  const handleCarouselScroll = (): void => {
    if (!carouselRef.current) return;

    // ✅ スクロール中に何回も setState しない（1フレーム1回）
    if (rafIdRef.current !== null) return;

    rafIdRef.current = requestAnimationFrame(() => {
      rafIdRef.current = null;
      if (!carouselRef.current) return;

      const width: number = carouselRef.current.clientWidth;
      if (width <= 0) return;

      const left: number = carouselRef.current.scrollLeft;
      const nextIndex: number = Math.round(left / width);

      const clamped: number =
        nextIndex < 0
          ? 0
          : nextIndex >= displayImages.length
            ? displayImages.length - 1
            : nextIndex;

      setSelectedImageIndex(clamped);
    });
  };

  // ✅ サムネを押したら、そのページへ移動
  const scrollToIndex = (idx: number): void => {
    if (!carouselRef.current) return;

    const width: number = carouselRef.current.clientWidth;
    if (width <= 0) return;

    const clamped: number =
      idx < 0 ? 0 : idx >= displayImages.length ? displayImages.length - 1 : idx;

    setSelectedImageIndex(clamped);

    carouselRef.current.scrollTo({
      left: clamped * width,
      behavior: "smooth",
    });
  };

  // ✅ 追加：左右ボタンで移動（前/次）
  const goToPrev = (): void => {
    if (!carouselRef.current) return;
    if (displayImages.length <= 1) return;
    if (isNavAnimatingRef.current) return;

    const nextIndex: number = selectedImageIndex <= 0 ? 0 : selectedImageIndex - 1;
    isNavAnimatingRef.current = true;
    scrollToIndex(nextIndex);

    // ✅ smooth が終わるタイミングは取得しづらいので短くロック（安全側）
    window.setTimeout(() => {
      isNavAnimatingRef.current = false;
    }, 350);
  };

  const goToNext = (): void => {
    if (!carouselRef.current) return;
    if (displayImages.length <= 1) return;
    if (isNavAnimatingRef.current) return;

    const last: number = displayImages.length - 1;
    const nextIndex: number = selectedImageIndex >= last ? last : selectedImageIndex + 1;
    isNavAnimatingRef.current = true;
    scrollToIndex(nextIndex);

    window.setTimeout(() => {
      isNavAnimatingRef.current = false;
    }, 350);
  };

  // ✅ PC：マウスで「掴んでドラッグ」できるようにする
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>): void => {
    // ✅ マウスのときだけ有効（スマホは素のスワイプでOK）
    if (e.pointerType !== "mouse") return;
    if (!carouselRef.current) return;

    // ✅ 画像を掴んで外に出る挙動を防ぐ
    e.preventDefault();

    isPointerDownRef.current = true;
    startXRef.current = e.clientX;
    startScrollLeftRef.current = carouselRef.current.scrollLeft;

    // ✅ ここでキャプチャ（ドラッグ中に要素外に出ても追従）
    carouselRef.current.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>): void => {
    if (e.pointerType !== "mouse") return;
    if (!carouselRef.current) return;
    if (!isPointerDownRef.current) return;

    e.preventDefault();

    const dx: number = e.clientX - startXRef.current;
    carouselRef.current.scrollLeft = startScrollLeftRef.current - dx;
  };

  const endPointerDrag = (e: React.PointerEvent<HTMLDivElement>): void => {
    if (e.pointerType !== "mouse") return;
    if (!carouselRef.current) return;

    isPointerDownRef.current = false;

    try {
      carouselRef.current.releasePointerCapture(e.pointerId);
    } catch {
      // ✅ releaseできないケースがあっても落とさない
    }
  };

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

  // ✅ 成功
  return (
    <AppFrame>
      <PageHeader title="" onBack={handleBack} />

      {/* ✅ 縦スクロールは main だけ（二重スクロールを増やさない） */}
      <main className="flex-1 overflow-y-auto no-scrollbar px-4 pt-4 pb-6">
        <Card>
          {/* =========================
              メイン画像：横スワイプ（ページング）
              ========================= */}
          <div className="rounded-2xl overflow-hidden bg-gray-100">
            <div className="relative aspect-square">
              {displayImages.length > 0 ? (
                <>
                  <div
                    ref={carouselRef}
                    onScroll={handleCarouselScroll}
                    // ✅ PCマウスドラッグ対応
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={endPointerDrag}
                    onPointerCancel={endPointerDrag}
                    className={[
                      "absolute inset-0 flex overflow-x-auto",
                      "snap-x snap-mandatory",
                      "no-scrollbar",
                      // ✅ PCで「掴んで動かす」感じのカーソル
                      "cursor-grab active:cursor-grabbing",
                      // ✅ 文字選択やドラッグっぽさを減らす
                      "select-none",
                    ].join(" ")}
                  >
                    {displayImages.map((img: DisplayImage, idx: number) => {
                      const isBroken: boolean = brokenImageIndexes[idx] === true;
                      const src: string = isBroken ? img.raw : img.hi;

                      return (
                        <div
                          key={`${img.raw}-${idx}`}
                          // ✅ 追加：ドラッグで外に出ないようにする
                          onDragStart={(e) => e.preventDefault()}
                          className="relative aspect-square w-full shrink-0 snap-center select-none"
                        >
                          <Image
                            src={src}
                            alt={product.product_name}
                            fill
                            className="object-cover select-none"
                            unoptimized
                            // ✅ 追加：画像そのものをドラッグ不可にする
                            draggable={false}
                            // ✅ 追加：Chrome/Safariで画像が掴めるのを抑止
                            style={{ WebkitUserDrag: "none", userSelect: "none" } as CSSProperties}
                            onError={() => {
                              // ✅ 高画質が失敗したら、そのindexだけ元URLへ戻す
                              setBrokenImageIndexes((prev: Record<number, boolean>) => ({
                                ...prev,
                                [idx]: true,
                              }));
                            }}
                          />
                        </div>
                      );
                    })}
                  </div>

                  {/* ✅ 追加：左右ボタン（画像の上に重ねる） */}
                  {displayImages.length > 1 ? (
                    <>
                      <button
                        type="button"
                        onClick={goToPrev}
                        aria-label="前の画像へ"
                        className={[
                          "absolute left-2 top-1/2 -translate-y-1/2",
                          "h-10 w-10 rounded-full",
                          "bg-white/80 backdrop-blur",
                          "shadow",
                          "flex items-center justify-center",
                          "active:scale-95",
                        ].join(" ")}
                      >
                        <span className="text-lg font-bold text-gray-700">‹</span>
                      </button>

                      <button
                        type="button"
                        onClick={goToNext}
                        aria-label="次の画像へ"
                        className={[
                          "absolute right-2 top-1/2 -translate-y-1/2",
                          "h-10 w-10 rounded-full",
                          "bg-white/80 backdrop-blur",
                          "shadow",
                          "flex items-center justify-center",
                          "active:scale-95",
                        ].join(" ")}
                      >
                        <span className="text-lg font-bold text-gray-700">›</span>
                      </button>
                    </>
                  ) : null}
                </>
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-sm text-gray-400">
                  画像なし
                </div>
              )}
            </div>
          </div>

          {/* ✅ サムネ一覧（残す） */}
          {/* ✅ 404を減らすため、サムネは raw を基本にする（高画質URLはメインでだけ試す） */}
          {displayImages.length > 1 ? (
            <div className="mt-3 -mx-1 overflow-x-auto no-scrollbar">
              <div className="flex gap-2 px-1">
                {displayImages.map((img: DisplayImage, idx: number) => {
                  const isSelected: boolean = idx === selectedImageIndex;

                  return (
                    <button
                      key={`${img.raw}-thumb-${idx}`}
                      type="button"
                      onClick={() => scrollToIndex(idx)}
                      className={[
                        "shrink-0 rounded-xl overflow-hidden",
                        isSelected ? "ring-2 ring-purple-500" : "ring-1 ring-gray-200",
                      ].join(" ")}
                      aria-label={`画像を表示 ${idx + 1}`}
                    >
                      <div className="relative h-16 w-16 bg-gray-100">
                        <Image
                          // ✅ サムネは raw（ここで高画質URLを叩かない）
                          src={img.raw}
                          alt={`${product.product_name} サムネ ${idx + 1}`}
                          fill
                          className="object-cover select-none"
                          unoptimized
                          draggable={false}
                          style={{ WebkitUserDrag: "none", userSelect: "none" } as CSSProperties}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          {/* テキスト */}
          <div className="mt-4 space-y-2">
            {/* ✅ 改善：商品名を一回り小さく（text-xl → text-lg） */}
            <p className="text-lg font-semibold text-purple-700">{product.product_name}</p>

            {product.shop_name ? (
              <p className="text-sm text-gray-600">{product.shop_name}</p>
            ) : null}

            {/* ✅ 改善：価格を一回り小さく（text-2xl → text-xl） */}
            <p className="text-xl font-bold text-purple-700">
              ¥{product.price_yen.toLocaleString()}
            </p>

            {/* ✅ Keepフォーム：今表示しているメイン画像URLを渡す（高画質→失敗なら元URL） */}
            <KeepForm
              source={product.source}
              external_product_id={product.external_product_id}
              product_name={product.product_name}
              price_yen={product.price_yen}
              product_url={product.product_url}
              image_url={getMainSrc(selectedImageIndex)}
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
