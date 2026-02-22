// frontend/src/features/keep/encourage/EncourageContent.tsx
"use client";

import { useEffect, useState } from "react";
import Card from "@/components/ui/Card";
import OutlineButton from "@/components/ui/OutlineButton";
import PrimaryButton from "@/components/ui/PrimaryButton";
import { postLlmEncourage } from "@/features/keep/api";

type LlmEncourageResponse = {
  tone: string;
  message: string;
};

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

        const res = (await postLlmEncourage(keepId)) as LlmEncourageResponse;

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
