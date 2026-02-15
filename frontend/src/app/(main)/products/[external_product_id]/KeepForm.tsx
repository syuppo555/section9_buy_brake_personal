"use client";

// frontend/src/app/(main)/products/[external_product_id]/KeepForm.tsx
// 商品詳細ページに置く「理由入力 + Keep登録」フォーム（Client Component）

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
// ✅ 既存フロントのKeep一覧取得（すでにある前提）
import { useKeeps } from "@/features/keep/hooks/useKeeps";

type KeepFormProps = {
  source: string;
  external_product_id: string;
  product_name: string;
  price_yen: number;
  product_url: string;
  image_url?: string | null;
  shop_name?: string | null;
};

function getPublicBaseUrl(): string {
  // ✅ ブラウザ（Client）から叩くベースURL
  // 例: http://localhost:8000
  const base = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (!base) {
    // ✅ ここが未設定だと、押した瞬間にどこへ送ればいいか分からず失敗する
    throw new Error("NEXT_PUBLIC_API_BASE_URL が未設定です（例: http://localhost:8000）");
  }
  return base;
}

export default function KeepForm(props: KeepFormProps) {
  const router = useRouter();
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // ✅ loading を使う
  const { keeps, loading } = useKeeps();

  // ✅ loadingが終わってから「同じ商品がKeep中か」を判定
  const isKeepingThis = useMemo(() => {
    if (loading) return false;

    return keeps.some((k) => {
      return (
        k.source === props.source &&
        k.external_product_id === props.external_product_id &&
        k.status === "keeping"
      );
    });
  }, [keeps, loading, props.source, props.external_product_id]);

  // ✅ reasonが空なら押せない（次フェーズ要件をここで実装）
  const isReasonEmpty = reason.trim().length === 0;

  // ✅ 押せない条件：確認中 / 送信中 / reason空 / すでにKeep中
  const isDisabled = loading || isSubmitting || isReasonEmpty || isKeepingThis;

  // ✅ ボタン文言（スクショの状態にしやすい）
  const buttonLabel = loading
    ? "確認中..."
    : isKeepingThis
      ? "♡ すでにKeep中"
      : isSubmitting
        ? "送信中..."
        : "♡ キープに追加";

  // ... handleKeep は isDisabled ガード＋成功後 /keeps へ router.push("/keeps") のままでOK
  const handleKeep = async () => {
    // ✅ 入口でガード（ボタン無効でも保険で防ぐ）
    if (isDisabled) return;

    setIsSubmitting(true);
    setMessage(null);

    try {
      const url = new URL("/api/v1/keeps", getPublicBaseUrl());

      const res = await fetch(url.toString(), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // ✅ backend必須フィールドをsnake_caseで送る
        body: JSON.stringify({
          source: props.source,
          external_product_id: props.external_product_id,
          product_name: props.product_name,
          price_yen: Number(props.price_yen), // ✅ numberに揃える
          product_url: props.product_url,
          image_url: props.image_url ?? null,
          shop_name: props.shop_name ?? null,
          reason: reason.trim(), // ✅ 余計な空白を落とす
          keep_duration_hours: 24,
        }),
      });

      if (res.status === 201) {
        setMessage("保存しました");

        // ✅ 成功後：キープ商品画面へ遷移
        router.push("/keeps");
        return;
      }

      if (res.status === 409) {
        setMessage("すでにKeep中です");
        return;
      }

      if (res.status === 422) {
        setMessage("入力内容を確認してください");
        return;
      }

      const text = await res.text().catch(() => "");
      setMessage(`エラーが発生しました（${res.status}）${text ? `: ${text}` : ""}`);
    } catch {
      setMessage("通信エラーが発生しました");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mt-6 space-y-3">
      <p className="text-xs text-gray-600">キープする理由を入力してください</p>

      <textarea
        className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none"
        placeholder="例：これは私の新しいPCのためのものです"
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        rows={3}
        disabled={loading || isKeepingThis} // ✅ Keep中や確認中は入力も止める
      />

      <button
        type="button"
        className="w-full rounded-2xl py-3 text-sm font-semibold text-white bg-gradient-to-r from-purple-500 to-blue-500 disabled:opacity-60"
        onClick={handleKeep}
        disabled={isDisabled}
      >
        {buttonLabel}
      </button>

      {/* loading中はヒントを出さない */}
      {!loading && isReasonEmpty && !isKeepingThis ? (
        <p className="text-center text-xs text-gray-500">理由を入力するとボタンが押せます</p>
      ) : null}

      {message ? <p className="text-center text-xs text-gray-700">{message}</p> : null}
    </div>
  );
}
