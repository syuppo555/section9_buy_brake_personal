//frontend/src/features/keep/encourage/EncourageContent.tsx
"use client";

import Card from "@/components/ui/Card";
import OutlineButton from "@/components/ui/OutlineButton";
import PrimaryButton from "@/components/ui/PrimaryButton";
import { useSearchParams } from "next/navigation";

export default function EncourageContent({
  onClose,
  onGoSummary,
}: {
  onClose: () => void;
  onGoSummary: () => void;
}) {
  const searchParams = useSearchParams();

  // 🔐 遷移時に渡された「守れた金額」だけを使う
  const savedAmount = Number(searchParams.get("priceYen") ?? 0);

  return (
    <Card className="w-full border border-purple-200">
      <div className="space-y-3 text-center">
        <div className="text-sm font-semibold text-slate-900">リリースしました！</div>

        <div className="text-xs text-gray-600">
          この商品をキープ商品から削除しました。
          <br />
          賢い選択ですね！
        </div>

        {/* 💰 成果表示 */}
        <div className="rounded-xl bg-slate-50 px-3 py-2">
          <div className="text-xs text-slate-600">今回守れた金額</div>
          <div className="mt-1 text-lg font-bold text-purple-600">
            ¥{savedAmount.toLocaleString()}
          </div>
        </div>

        <PrimaryButton onClick={onGoSummary}>節約統計を見る</PrimaryButton>

        <OutlineButton onClick={onClose}>キープ商品に戻る</OutlineButton>
      </div>
    </Card>
  );
}
