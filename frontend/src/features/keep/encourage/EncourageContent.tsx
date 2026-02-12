//frontend/src/features/keep/encourage/EncourageContent.tsx
"use client";

import Card from "@/components/ui/Card";
import OutlineButton from "@/components/ui/OutlineButton";
import PrimaryButton from "@/components/ui/PrimaryButton";

export default function EncourageContent({
  priceYen,
  onClose,
  onGoSummary,
}: {
  priceYen: number;
  onClose: () => void;
  onGoSummary: () => void;
}) {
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
          <div className="mt-1 text-lg font-bold text-purple-600">¥{priceYen.toLocaleString()}</div>
        </div>

        <PrimaryButton onClick={onGoSummary}>節約統計を見る</PrimaryButton>

        <OutlineButton onClick={onClose}>キープ商品に戻る</OutlineButton>
      </div>
    </Card>
  );
}
