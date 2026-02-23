// frontend/src/app/(main)/products/page.tsx
// 商品検索ページ（検索 → 一覧表示）
// ここは「画面」なので、共通UIコンポーネントを組み合わせて作る
// 表示する情報：商品名 / 値段 / 画像 / 販売会社名
// 表示しない情報：レビュー / 外部リンク（商品ページへ）

"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";

import AppFrame from "@/components/ui/AppFrame";
import PageHeader from "@/components/ui/PageHeader";
import BottomTab from "@/components/ui/BottomTab";
import Card from "@/components/ui/Card";
import TextInput from "@/components/ui/TextInput";
import IconButton from "@/components/ui/IconButton";

import { truncateText } from "@/lib/text";
import { PRODUCT_NAME_MAX_LENGTH } from "@/constants/ui";

import { waitForAuthReady } from "@/lib/firebase/client";

import { searchProducts } from "@/features/discovery/api";
import type { ProductSummary } from "@/features/discovery/types";

import { LogOut, Search as SearchIcon, X } from "lucide-react";

type Provider = "rakuten" | "amazon" | "yahoo";

// ==============================
// ✅ スクロール復元用（sessionStorageキー）
// コメント：この画面は「一覧エリア」だけがスクロールするので、window.scrollY ではなく scrollTop を保存する
// ==============================
const STORAGE_RESTORE_FLAG = "products:restoreScroll"; // "1" の時だけ復元を試す
const STORAGE_SCROLL_KEY = (q: string, provider: Provider, page: number) =>
  `products:scroll:${provider}:${page}:${q}`;

export default function ProductsPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // ✅ URLクエリから初期値を取る（無ければ初期値）
  const qParam = (searchParams.get("q") ?? "").toString();
  const pageParam = Number(searchParams.get("page") ?? 1);
  const providerParam = (searchParams.get("provider") ?? "rakuten") as Provider;

  const [keyword, setKeyword] = useState<string>(qParam);
  const [provider, setProvider] = useState<Provider>(
    providerParam === "rakuten" || providerParam === "amazon" || providerParam === "yahoo"
      ? providerParam
      : "rakuten",
  ); // 今は楽天だけ有効
  const [page, setPage] = useState<number>(
    Number.isFinite(pageParam) && pageParam >= 1 ? pageParam : 1,
  );
  const pageSize = 10;

  const [items, setItems] = useState<ProductSummary[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const totalPages = useMemo(() => Math.max(1, Math.ceil(total / pageSize)), [total, pageSize]);

  // ✅ 一覧エリアだけスクロールする（新規登録画面と同じ方式）
  // コメント：スクロール復元・スクロールバー非表示・二重スクロール防止のため、スクロール担当を1つに固定する
  const listScrollRef = useRef<HTMLDivElement | null>(null);

  // ==============================
  // ✅ URLを更新する helper
  // コメント：検索条件を URL に残すことで、戻った時に同じ検索を復元できる
  // ==============================
  const pushQuery = useCallback(
    (next: { q: string; provider: Provider; page: number }, { replace = false } = {}) => {
      const sp = new URLSearchParams();
      if (next.q) sp.set("q", next.q);
      sp.set("provider", next.provider);
      sp.set("page", String(next.page));

      const url = `${pathname}?${sp.toString()}`;
      if (replace) router.replace(url);
      else router.push(url);
    },
    [pathname, router],
  );

  // ==============================
  // ✅ スクロール位置を保存する helper
  // ==============================
  const saveScroll = useCallback((q: string, pvd: Provider, p: number) => {
    const el = listScrollRef.current;
    if (!el) return;
    try {
      sessionStorage.setItem(STORAGE_SCROLL_KEY(q, pvd, p), String(el.scrollTop));
    } catch {
      // コメント：sessionStorage が使えない環境でも落とさない
    }
  }, []);

  // ==============================
  // ✅ スクロール位置を復元する helper
  // ==============================
  const restoreScroll = useCallback((q: string, pvd: Provider, p: number) => {
    const el = listScrollRef.current;
    if (!el) return;

    try {
      const flag = sessionStorage.getItem(STORAGE_RESTORE_FLAG);
      if (flag !== "1") return;

      const raw = sessionStorage.getItem(STORAGE_SCROLL_KEY(q, pvd, p));
      if (!raw) return;

      const y = Number(raw);
      if (!Number.isFinite(y)) return;

      // コメント：描画が終わってから scrollTop を戻す（即時だと効かないことがある）
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          el.scrollTop = y;
          // コメント：復元は1回だけでいいのでフラグを消す
          sessionStorage.removeItem(STORAGE_RESTORE_FLAG);
        });
      });
    } catch {
      // コメント：復元できなくてもアプリは落とさない
    }
  }, []);

  // ==============================
  // ✅ 検索本体
  // ==============================
  const doSearch = useCallback(
    async (
      nextPage: number,
      opts?: {
        // コメント：URL更新するか（Enter/検索ボタン/ページャは true、初期復元は false）
        updateUrl?: boolean;
        // コメント：初期復元時などで keyword state がまだ反映されていない時に使う
        qOverride?: string;
        providerOverride?: Provider;
        // コメント：検索したらスクロールを先頭に戻す（通常 true。復元時は false）
        resetScrollTop?: boolean;
      },
    ) => {
      const updateUrl = opts?.updateUrl ?? true;
      const resetScrollTop = opts?.resetScrollTop ?? true;

      const q = (opts?.qOverride ?? keyword).trim();
      const pvd = opts?.providerOverride ?? provider;

      // 空文字検索はしない（ユーザーが迷わない）
      if (!q) {
        setErrorMsg("検索キーワードを入れてね");
        setItems([]);
        setTotal(0);
        return;
      }

      // 今は楽天だけ対応（バックエンド側が providers=rakuten のみ）
      if (pvd !== "rakuten") {
        setErrorMsg("今は楽天だけ検索できます（Amazon/Yahooは準備中）");
        setItems([]);
        setTotal(0);
        return;
      }

      setLoading(true);
      setErrorMsg(null);

      try {
        // ✅ 認証必須APIを叩く前に、Firebaseのログイン状態が確定するまで待つ
        await waitForAuthReady();

        const res = await searchProducts({
          q,
          page: nextPage,
          pageSize,
          providers: ["rakuten"],
        });

        setItems(res.items);
        setTotal(res.total);
        setPage(res.page);

        // ✅ URLに検索条件を残す（戻ってきたら復元できる）
        if (updateUrl) {
          // コメント：新しい検索は履歴として残したいので push
          pushQuery({ q, provider: pvd, page: res.page }, { replace: false });
        }

        // ✅ 検索したら一覧スクロールを先頭へ（復元時はしない）
        if (resetScrollTop) {
          const el = listScrollRef.current;
          if (el) el.scrollTop = 0;
        }
      } catch (e) {
        const message = e instanceof Error ? e.message : "不明なエラー";
        setErrorMsg(message);
        setItems([]);
        setTotal(0);
      } finally {
        setLoading(false);
      }
    },
    [keyword, provider, pageSize, pushQuery],
  );

  // ==============================
  // ✅ URLクエリがあるなら自動で復元検索
  // コメント：/products?q=...&page=... に来たら、そのまま同じ結果を出す
  // ==============================
  useEffect(() => {
    const q = (searchParams.get("q") ?? "").toString();
    const p = Number(searchParams.get("page") ?? 1);
    const pvd = (searchParams.get("provider") ?? "rakuten") as Provider;

    const normalizedProvider: Provider =
      pvd === "rakuten" || pvd === "amazon" || pvd === "yahoo" ? pvd : "rakuten";
    const normalizedPage = Number.isFinite(p) && p >= 1 ? p : 1;

    // URLが変わったら state を合わせる
    setKeyword(q);
    setProvider(normalizedProvider);
    setPage(normalizedPage);

    // URLに q がある時だけ検索する（空なら初期状態のまま）
    if (q.trim()) {
      // コメント：URL復元の検索では、URLは更新しない・スクロールはあとで復元するので先頭に戻さない
      doSearch(normalizedPage, {
        updateUrl: false,
        qOverride: q,
        providerOverride: normalizedProvider,
        resetScrollTop: false,
      });
    } else {
      // コメント：クエリ無しなら初期状態
      setItems([]);
      setTotal(0);
      setErrorMsg(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // ==============================
  // ✅ items が描画されたタイミングでスクロール復元
  // コメント：検索→詳細→戻る の時だけ復元したいのでフラグで制御
  // ==============================
  useEffect(() => {
    if (loading) return;
    if (items.length === 0) return;
    restoreScroll(keyword.trim(), provider, page);
  }, [items, loading, restoreScroll, keyword, provider, page]);

  // ==============================
  // ✅ スクロール中に位置を保存（軽い）
  // コメント：戻る直前だけ保存でもいいが、確実性を上げるため常に保存
  // ==============================
  useEffect(() => {
    const el = listScrollRef.current;
    if (!el) return;

    const onScroll = () => {
      const q = keyword.trim();
      if (!q) return;
      saveScroll(q, provider, page);
    };

    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
    };
  }, [keyword, provider, page, saveScroll]);

  return (
    <AppFrame>
      {/* ✅ 新規登録画面と同じ：固定エリア＋「ここだけスクロール」 */}
      <div className="flex flex-col h-full overflow-hidden">
        {/* ヘッダー固定 */}
        <div className="shrink-0">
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
        </div>

        {/* 検索エリア固定（stickyにしない） */}
        <div className="shrink-0 px-4 pt-4">
          <Card>
            <div className="flex items-end gap-2">
              <div className="flex-1">
                <TextInput
                  placeholder="商品を検索…"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  onKeyDown={(e) => {
                    // Enterで検索できると便利
                    if (e.key === "Enter") doSearch(1, { updateUrl: true, resetScrollTop: true });
                  }}
                  rightSlot={
                    // ✅ 追加：入力クリア（入力も一覧も消して初期状態に戻す）
                    <button
                      type="button"
                      aria-label="入力を消す"
                      disabled={loading || !keyword.trim()}
                      onClick={() => {
                        // コメント：入力を空にする
                        setKeyword("");

                        // コメント：検索結果を消して「未検索状態」に戻す
                        setItems([]);
                        setTotal(0);
                        setErrorMsg(null);
                        setPage(1);

                        // コメント：URLクエリ保持している場合、URLも初期に戻す
                        router.replace("/products");

                        // コメント：一覧スクロールも先頭に戻す
                        const el = listScrollRef.current;
                        if (el) el.scrollTop = 0;

                        // コメント：スクロール復元フラグが残っていると邪魔なので消す
                        try {
                          sessionStorage.removeItem("products:restoreScroll");
                        } catch {
                          // sessionStorage が使えなくても落とさない
                        }
                      }}
                      className={`p-1 rounded-md ${
                        loading || !keyword.trim()
                          ? "text-gray-300"
                          : "text-gray-500 active:scale-95"
                      }`}
                    >
                      <X size={18} />
                    </button>
                  }
                />
              </div>

              {/* 🔍 検索ボタン（虫眼鏡 + 検索）※外枠つき */}
              <div className="h-10 rounded-xl border border-gray-200 bg-white flex items-center">
                <IconButton
                  disabled={loading}
                  onClick={() => doSearch(1, { updateUrl: true, resetScrollTop: true })}
                >
                  <div className="flex items-center gap-1 text-sm font-medium">
                    <SearchIcon size={16} />
                    <span>検索</span>
                  </div>
                </IconButton>
              </div>
            </div>

            {/* プロバイダ切替（将来の拡張点。今は楽天だけ有効） */}
            <div className="mt-3 flex gap-2">
              <ProviderChip
                label="楽天"
                active={provider === "rakuten"}
                onClick={() => {
                  setProvider("rakuten");
                  // コメント：provider を URL にも残す（検索ボタンを押した時に一緒に反映される）
                  // ただし、ここで勝手に検索はしない（ユーザーが押した時だけ検索）
                }}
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
        </div>

        {/* ✅ 追加：固定とスクロールの“境目のすき間”（影がかぶって見えるのを防ぐ） */}
        <div className="shrink-0 h-3" />

        {/* ✅ ここだけスクロール（復元・保存・no-scrollbarの対象） */}
        <div
          ref={(node) => {
            listScrollRef.current = node;
          }}
          className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar px-4 pt-0 pb-6 space-y-4"
        >
          {/* 検索結果一覧 */}
          {!loading && !errorMsg && items.length === 0 ? (
            <p className="text-sm text-gray-600 px-1">キーワードを入れて虫眼鏡を押してね</p>
          ) : null}

          {items.map((item) => (
            <ProductCard
              key={`${item.source}:${item.external_product_id}`}
              item={item}
              onClick={() => {
                // ✅ 詳細に行く直前に「スクロール位置」を保存して、戻ってきたら復元する
                const q = keyword.trim();
                if (q) {
                  saveScroll(q, provider, page);
                  try {
                    sessionStorage.setItem(STORAGE_RESTORE_FLAG, "1");
                  } catch {
                    // コメント：sessionStorage が使えなくても落とさない
                  }
                }

                // ":" などが入っても壊れないように encode してから遷移
                router.push(`/products/${encodeURIComponent(item.external_product_id)}`);
              }}
            />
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
                  onClick={() => doSearch(page - 1, { updateUrl: true, resetScrollTop: true })}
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
                  onClick={() => doSearch(page + 1, { updateUrl: true, resetScrollTop: true })}
                >
                  次へ
                </button>
              </div>
            </Card>
          )}
        </div>

        {/* 下タブ固定 */}
        <div className="shrink-0">
          <BottomTab />
        </div>
      </div>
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

function ProductCard({ item, onClick }: { item: ProductSummary; onClick: () => void }) {
  // 商品名は「長すぎないように切る」
  const name = truncateText(item.product_name, PRODUCT_NAME_MAX_LENGTH);

  return (
    <Card>
      {/* 後で詳細画面に行けるように、カード全体を押せる形にしておく（今は何もしない） */}
      <button type="button" onClick={onClick} className="w-full text-left">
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
            {/* 商品名 */}
            <p className="text-sm font-semibold text-purple-700 leading-snug">{name}</p>

            {/* 販売会社名（shop_name） */}
            {item.shop_name ? <p className="mt-1 text-xs text-gray-600">{item.shop_name}</p> : null}

            {/* 値段 */}
            <p className="mt-2 text-base font-bold text-purple-700">
              ¥{item.price_yen.toLocaleString()}
            </p>

            {/* ここでは表示しない：
                - レビュー
                - 外部リンク（商品ページへ）
              */}
          </div>
        </div>
      </button>
    </Card>
  );
}
