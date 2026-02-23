//frontend/src/features/keep/encourage/EncourageContent.tsx
"use client";

import { useEffect, useState } from "react";
import Card from "@/components/ui/Card";
import OutlineButton from "@/components/ui/OutlineButton";
import PrimaryButton from "@/components/ui/PrimaryButton";
import { postLlmEncourage } from "@/features/keep/api";
import { apiGet } from "@/lib/api"; // ★追加

type PiggybankTier = "black" | "pink" | "silver" | "gold";

type EncourageStatsPayload = {
  piggybank_tier: PiggybankTier;
  deleted_count: number;
  deleted_amount_yen: number;
};

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null;
}

function isPiggybankTier(v: unknown): v is PiggybankTier {
  return v === "black" || v === "pink" || v === "silver" || v === "gold";
}

function toNumberOrNull(v: unknown): number | null {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string") {
    const n = Number(v);
    if (Number.isFinite(n)) return n;
  }
  return null;
}

function extractStats(data: unknown): EncourageStatsPayload | null {
  if (!isRecord(data)) return null;

  const candidates: unknown[] = [data, data["summary"], data["stats"]];
  for (const c of candidates) {
    if (!isRecord(c)) continue;

    const tier = c["piggybank_tier"];
    const deletedCount = c["deleted_count"];
    const deletedAmount = c["deleted_amount_yen"];

    if (!isPiggybankTier(tier)) continue;

    const dc = toNumberOrNull(deletedCount);
    const da = toNumberOrNull(deletedAmount);
    if (dc == null || da == null) continue;

    return {
      piggybank_tier: tier,
      deleted_count: dc,
      deleted_amount_yen: da,
    };
  }

  return null;
}

async function fetchEncourageStats(): Promise<EncourageStatsPayload> {
  try {
    const stats = await apiGet<unknown>("/api/v1/stats/summary");
    return (
      extractStats(stats) ?? {
        piggybank_tier: "black",
        deleted_count: 0,
        deleted_amount_yen: 0,
      }
    );
  } catch {
    return { piggybank_tier: "black", deleted_count: 0, deleted_amount_yen: 0 };
  }
}

export default function EncourageContent({
  priceYen,
  keepId,
  onClose,
  onGoSummary,
}: {
  priceYen: number;
  keepId: string;
  onClose: () => void;
  onGoSummary: () => void;
}) {
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string>(
    "迷ったのに踏みとどまれたの、すごいです。今日の自分に拍手！",
  );

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        setLoading(true);

        const stats = await fetchEncourageStats(); // ★追加
        const res = await postLlmEncourage(keepId, stats);

        if (!cancelled) {
          setMessage(res.message);
        }
      } catch {
        // 失敗時はフォールバックのまま
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [keepId]);

  return (
    <Card className="w-full border border-purple-200">
      <div className="space-y-3 text-center">
        <div className="text-sm font-semibold text-slate-900">リリースしました！</div>

        <div className="text-xs text-gray-600">{loading ? "メッセージ取得中..." : message}</div>

        <div className="rounded-xl bg-slate-50 px-3 py-2">
          <div className="text-xs text-slate-600">今回守れた金額</div>
          <div className="mt-1 text-lg font-bold text-purple-600">¥{priceYen.toLocaleString()}</div>
        </div>

        <PrimaryButton onClick={onGoSummary}>節約統計を見る</PrimaryButton>

        <OutlineButton onClick={onClose}>キープ商品に戻る</OutlineButton>
      </div>
    </Card>
  );
}
