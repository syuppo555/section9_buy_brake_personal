// frontend/src/app/(main)/products/page.tsx
// 商品検索ページ（検索 → 一覧表示）
// ここは「画面」なので、共通UIコンポーネントを組み合わせて作る

"use client";

import { useCallback, useMemo, useState } from "react";
import Image from "next/image";

import AppFrame from "@/components/ui/AppFrame";
import PageHeader from "@/components/ui/PageHeader";
import BottomTab from "@/components/ui/BottomTab";
import Card from "@/components/ui/Card";
import TextInput from "@/components/ui/TextInput";
import PrimaryButton from "@/components/ui/PrimaryButton";
import IconButton from "@/components/ui/IconButton";

import { truncateText } from "@/lib/text";
import { PRODUCT_NAME_MAX_LENGTH } from "@/constants/ui";

import { searchProducts } from "@/features/discovery/api";
import type { ProductSummary } from "@/features/discovery/types";

import { LogOut, Search as SearchIcon } from "lucide-react";

type Provider = "rakuten" | "amazon" | "yahoo";

export default function ProductsPage() {
  const [keyword, setKeyword] = useState("");
  const [provider, setProvider] = useState<Provider>("rakuten"); // 今は楽天だけ有効
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const [items, setItems] = useState<ProductSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const totalPages = useMemo(() => Math.max(1, Math.ceil(total / pageSize)), [total, pageSize]);

  const doSearch = useCallback(
    async (nextPage: number) => {
      // からっぽ検索はしない（迷わない）
      if (!keyword.trim()) {
        setErrorMsg("検索キーワードを入れてね");
        setItems([]);
        setTotal(0);
        return;
      }

      // 今は楽天だけ対応（バックエンド側が providers=rakuten のみ）
      if (provider !== "rakuten") {
        setErrorMsg("今は楽天だけ検索できます（Amazon/Yahooは準備中）");
        setItems([]);
        setTotal(0);
        return;
      }

      setLoading(true);
      setErrorMsg(null);

      try {
        const res = await searchProducts({
          q: keyword.trim(),
          page: nextPage,
          pageSize,
          providers: ["rakuten"],
        });

        setItems(res.items);
        setTotal(res.total);
        setPage(res.page);
      } catch (e) {
        const message = e instanceof Error ? e.message : "不明なエラー";
        setErrorMsg(message);
        setItems([]);
        setTotal(0);
      } finally {
        setLoading(false);
      }
    },
    [keyword, provider, pageSize],
  );

  return (
    <AppFrame>
      {/* ヘッダー（スクショの上の帯） */}
      <PageHeader
        title="商品検索"
        rightSlot={
          <IconButton
            onClick={() => {
              // 認証が未完成なので仮。ログアウト導線だけ置く。
              // 実装が来たらここで signOut() を呼ぶ。
              alert("ログアウトは未実装（仮）");
            }}
          >
            <LogOut size={18} />
          </IconButton>
        }
      />

      {/* 本体（スクロール領域） */}
      <main className="flex-1 overflow-y-auto px-4 pt-4 pb-6 space-y-4">
        {/* 検索エリア */}
        <Card>
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <TextInput
                placeholder="商品を検索…"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
              />
            </div>

            {/* PrimaryButton は w-full 固定なので「幅を囲う」 */}
            <div className="w-24">
              <PrimaryButton disabled={loading} onClick={() => doSearch(1)}>
                検索
              </PrimaryButton>
            </div>

            {/* 虫眼鏡アイコン（見た目用・押しても検索できる） */}
            <IconButton disabled={loading} onClick={() => doSearch(1)}>
              <SearchIcon size={18} />
            </IconButton>
          </div>

          {/* プロバイダ切替（将来の拡張点。今は楽天だけ有効） */}
          <div className="mt-3 flex gap-2">
            <ProviderChip
              label="楽天"
              active={provider === "rakuten"}
              onClick={() => setProvider("rakuten")}
            />
            <ProviderChip
              label="Amazon"
              active={provider === "amazon"}
              onClick={() => setProvider("amazon")}
              disabled
            />
            <ProviderChip
              label="Yahoo"
              active={provider === "yahoo"}
              onClick={() => setProvider("yahoo")}
              disabled
            />
          </div>

          {errorMsg && <p className="mt-3 text-sm text-red-600">{errorMsg}</p>}
          {loading && <p className="mt-3 text-sm text-gray-600">検索中…</p>}
        </Card>

        {/* 検索結果一覧 */}
        {!loading && !errorMsg && items.length === 0 ? (
          <p className="text-sm text-gray-600 px-1">キーワードを入れて「検索」を押してね</p>
        ) : null}

        {items.map((item) => (
          <ProductCard key={`${item.source}:${item.external_product_id}`} item={item} />
        ))}

        {/* ページャ */}
        {items.length > 0 && (
          <Card>
            <div className="flex items-center justify-between">
              <button
                type="button"
                className={`rounded-xl px-4 py-2 text-sm ${
                  page <= 1 || loading
                    ? "bg-gray-100 text-gray-400"
                    : "bg-white text-gray-700 border"
                }`}
                disabled={page <= 1 || loading}
                onClick={() => doSearch(page - 1)}
              >
                前へ
              </button>

              <div className="text-sm text-gray-700">
                {page} / {totalPages}
              </div>

              <button
                type="button"
                className={`rounded-xl px-4 py-2 text-sm ${
                  page >= totalPages || loading
                    ? "bg-gray-100 text-gray-400"
                    : "bg-white text-gray-700 border"
                }`}
                disabled={page >= totalPages || loading}
                onClick={() => doSearch(page + 1)}
              >
                次へ
              </button>
            </div>
          </Card>
        )}
      </main>

      {/* 下タブ */}
      <BottomTab />
    </AppFrame>
  );
}

function ProviderChip(props: {
  label: string;
  active: boolean;
  onClick: () => void;
  disabled?: boolean;
}) {
  const { label, active, onClick, disabled = false } = props;

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`
        rounded-full px-3 py-1 text-xs border transition
        ${active ? "bg-purple-50 border-purple-300 text-purple-700" : "bg-white border-gray-200 text-gray-600"}
        ${disabled ? "opacity-40 cursor-not-allowed" : "active:scale-95"}
      `}
    >
      {label}
    </button>
  );
}

function ProductCard({ item }: { item: ProductSummary }) {
  const name = truncateText(item.product_name, PRODUCT_NAME_MAX_LENGTH);

  return (
    <Card>
      <div className="flex gap-3">
        {/* 画像（なければ灰色の箱） */}
        <div className="h-16 w-16 rounded-xl bg-gray-100 overflow-hidden flex-shrink-0">
          {item.image_url ? (
            <Image
              src={item.image_url}
              alt=""
              width={64}
              height={64}
              className="h-full w-full object-cover"
              // 外部画像なので next.config の images 設定が無いとエラーになる場合がある
              // その場合は一旦 unoptimized を true にして回避できる
              unoptimized
            />
          ) : null}
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-purple-700 leading-snug">{name}</p>

          {/* サブ情報（レビューや店名） */}
          <div className="mt-1 text-xs text-gray-600 space-y-0.5">
            {item.shop_name ? <p>{item.shop_name}</p> : null}
            {item.review_average !== null && item.review_count !== null ? (
              <p>
                ★{item.review_average}（{item.review_count}件）
              </p>
            ) : null}
          </div>

          <p className="mt-2 text-base font-bold text-purple-700">
            ¥{item.price_yen.toLocaleString()}
          </p>

          {/* 詳細画面は後回し：外部リンクだけ */}
          <a
            href={item.product_url}
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-block text-xs text-blue-600 underline"
          >
            商品ページへ
          </a>
        </div>
      </div>
    </Card>
  );
}
