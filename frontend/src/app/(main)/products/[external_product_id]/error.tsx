// frontend/src/app/(main)/products/[external_product_id]/error.tsx
// 失敗したときの「ごめんね」画面

"use client";

import AppFrame from "@/components/ui/AppFrame";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";
import PrimaryButton from "@/components/ui/PrimaryButton";

type Props = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function ErrorPage({ error, reset }: Props) {
  return (
    <AppFrame>
      <PageHeader title="戻る" />
      <main className="flex-1 overflow-y-auto px-4 pt-4 pb-6">
        <Card>
          <p className="font-semibold">読み込みに失敗しました</p>
          <p className="mt-2 text-sm text-gray-600">もう一度試してね。</p>

          <p className="mt-3 text-xs text-gray-400 break-all">{error.message}</p>

          <div className="mt-4">
            <PrimaryButton onClick={reset}>再読み込み</PrimaryButton>
          </div>
        </Card>
      </main>
    </AppFrame>
  );
}
