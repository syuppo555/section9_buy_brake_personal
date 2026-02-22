// frontend/src/features/keep/confirm/ConfirmContent.tsx
"use client";

import { useEffect, useRef, useState } from "react";

import Card from "@/components/ui/Card";
import OutlineButton from "@/components/ui/OutlineButton";
import PrimaryButton from "@/components/ui/PrimaryButton";
import {
  postKeepEvent,
  postLlmConfirm,
  postPurchaseIntent,
  postRedirected,
} from "@/features/keep/api";

import type { LlmTone } from "@/features/keep/api";

import { useKeeps } from "@/features/keep/hooks/useKeeps";

function extractLockedMessage(err: unknown): string | null {
  if (!(err instanceof Error)) return null;
  if (!("status" in err)) return null;

  const e = err as Error & { status: number; body?: unknown };
  if (e.status !== 403) return null;
  if (!e.body || typeof e.body !== "object") return null;

  if ("message" in e.body && typeof (e.body as { message?: unknown }).message === "string") {
    return (e.body as { message: string }).message;
  }
  return "ロックされています";
}

type Keep = ReturnType<typeof useKeeps>["keeps"][number];

export default function ConfirmContent({
  keep,
  onConfirmSuccess,
  onCancel,
  onDelete,
}: {
  keep: Keep;
  onConfirmSuccess: () => void;
  onCancel: (priceYen: number) => void;
  onDelete: (id: string) => Promise<void>;
}) {
  // ✅ StrictMode等での二重送信を防ぐ
  const shownSentRef = useRef(false);
  const yesInFlightRef = useRef(false);
  const noInFlightRef = useRef(false);

  const [llmTone, setLlmTone] = useState<LlmTone>("gentle");
  const [llmMessage, setLlmMessage] = useState<string>("");
  const [llmLoading, setLlmLoading] = useState<boolean>(true);

  // ✅ keep が変わったら、shown 送信フラグをリセット（keepごとに1回送れるようにする）
  useEffect(() => {
    shownSentRef.current = false;
  }, [keep.id]);

  // ✅ confirm_shown：表示されたら1回だけ送る（失敗は握りつぶす）
  useEffect(() => {
    if (shownSentRef.current) return;
    shownSentRef.current = true;

    postKeepEvent(keep.id, "confirm_shown").catch(() => {});
  }, [keep.id]);

  // ✅ LLM confirm：keep.id が切り替わった際の Race Condition を防ぐ（ignore + cleanup）
  useEffect(() => {
    let ignore = false;

    // 初期化（keepが変わったら必ずリセット）
    setLlmLoading(true);
    setLlmMessage("");
    setLlmTone("gentle");

    const fetchLlm = async () => {
      try {
        const res = await postLlmConfirm(keep.id);
        if (!ignore) {
          setLlmTone(res.tone);
          setLlmMessage(res.message);
        }
      } catch {
        // フォールバック（MVP）
        if (!ignore) {
          setLlmTone("gentle");
          setLlmMessage("少しだけ立ち止まって、いま買う理由を一言にしてみよう。");
        }
      } finally {
        if (!ignore) setLlmLoading(false);
      }
    };

    fetchLlm();

    return () => {
      ignore = true;
    };
  }, [keep.id]);

  const handleYes = async () => {
    if (yesInFlightRef.current) return;
    yesInFlightRef.current = true;

    // ✅ confirm_yes：押下ログ（失敗は握りつぶす）
    postKeepEvent(keep.id, "confirm_yes").catch(() => {});

    try {
      await postPurchaseIntent(keep.id);

      const w = window.open(keep.product_url, "_blank", "noopener,noreferrer");
      if (!w) {
        alert("ポップアップがブロックされました");
        return;
      }

      await postRedirected(keep.id);
      onConfirmSuccess();
    } catch (err) {
      const msg = extractLockedMessage(err);
      alert(msg ?? "エラーが発生しました");
    } finally {
      yesInFlightRef.current = false;
    }
  };

  const handleNo = async () => {
    if (noInFlightRef.current) return;
    noInFlightRef.current = true;

    // ✅ confirm_no：押下ログ（失敗は握りつぶす）
    postKeepEvent(keep.id, "confirm_no").catch(() => {});

    try {
      await onDelete(keep.id);
      onCancel(keep.price_yen);
    } finally {
      noInFlightRef.current = false;
    }
  };

  return (
    <Card className="w-full border border-purple-200">
      <div className="space-y-3 text-center">
        <div className="text-sm font-semibold">購入しますか？</div>

        {/* LLMメッセージ枠（Layout Shift防止のため min-height を確保） */}
        <div
          className={[
            "rounded-xl px-3 py-2 text-left text-sm",
            "min-h-[3.5rem] whitespace-pre-wrap",
            llmTone === "stop" ? "bg-red-50 border border-red-200" : "bg-slate-50",
          ].join(" ")}
        >
          {llmLoading ? "メッセージを準備中…" : llmMessage || " "}
        </div>

        <div className="rounded-xl bg-slate-50 px-3 py-2 text-left">
          <div className="text-xs font-medium line-clamp-2">{keep.product_name}</div>
          <div className="mt-1 text-right text-sm font-semibold">
            ¥{keep.price_yen.toLocaleString()}
          </div>
        </div>

        <PrimaryButton onClick={handleYes}>はい</PrimaryButton>
        <OutlineButton onClick={handleNo}>いいえ</OutlineButton>
      </div>
    </Card>
  );
}
