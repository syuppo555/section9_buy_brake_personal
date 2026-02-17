// frontend/src/features/keep/confirm/ConfirmContent.tsx
"use client";

import { useEffect, useRef } from "react";

import Card from "@/components/ui/Card";
import OutlineButton from "@/components/ui/OutlineButton";
import PrimaryButton from "@/components/ui/PrimaryButton";
import { postKeepEvent, postPurchaseIntent, postRedirected } from "@/features/keep/api";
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

  // ✅ confirm_shown：表示されたら1回だけ送る（失敗は握りつぶす）
  useEffect(() => {
    if (shownSentRef.current) return;
    shownSentRef.current = true;

    console.log("confirm_shown effect fired", keep.id);
    postKeepEvent(keep.id, "confirm_shown").catch(() => {});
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
