"use client";

import { useRouter } from "next/navigation";

import AppFrame from "@/components/ui/AppFrame";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";
import BottomTab from "@/components/ui/BottomTab";
import PrimaryButton from "@/components/ui/PrimaryButton";
import OutlineButton from "@/components/ui/OutlineButton";

export default function EncouragePage() {
  const router = useRouter();

  return (
    <AppFrame>
      <div className="flex h-full flex-col">
        {/* keepsの上に出るモーダルっぽいので、ヘッダーはキープ画面に寄せる */}
        <PageHeader title="キープ商品" />

        <main className="flex-1 px-4 py-4">
          {/* 背景を暗くしてモーダル感 */}
          <div className="h-full rounded-2xl bg-black/10 p-3 flex items-end">
            <Card className="w-full border border-purple-200">
              <div className="space-y-3 text-center">
                <div className="text-sm font-semibold text-slate-900">リリースしました！</div>
                <div className="text-xs text-gray-600">
                  この商品をキープ商品から削除しました。賢い選択ですね！
                </div>

                <PrimaryButton onClick={() => router.push("/summary")}>
                  節約設計を見る
                </PrimaryButton>

                <OutlineButton onClick={() => router.push("/keeps")}>
                  キープ商品に戻る
                </OutlineButton>
              </div>
            </Card>
          </div>
        </main>

        <BottomTab />
      </div>
    </AppFrame>
  );
}
