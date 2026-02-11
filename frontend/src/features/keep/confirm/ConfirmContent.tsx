//frontend/src/features/keep/confirm/ConfirmContent.tsx
"use client";

import Card from "@/components/ui/Card";
import OutlineButton from "@/components/ui/OutlineButton";
import PrimaryButton from "@/components/ui/PrimaryButton";
import { deleteKeep, postPurchaseIntent, postRedirected } from "@/features/keep/api";
import { useKeeps } from "@/features/keep/hooks/useKeeps";
import { useSearchParams } from "next/navigation";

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

export default function ConfirmContent({
  onConfirmSuccess,
  onCancel,
}: {
  onConfirmSuccess: () => void;
  onCancel: (priceYen: number) => void;
}) {
  const searchParams = useSearchParams();
  const keepId = searchParams.get("keepId");
  const { keeps } = useKeeps();

  const keep = keeps.find((k) => k.id === keepId);
  if (!keep) return null;

  const handleYes = async () => {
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
    }
  };

  const handleNo = async () => {
    await deleteKeep(keep.id);
    onCancel(keep.price_yen);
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
