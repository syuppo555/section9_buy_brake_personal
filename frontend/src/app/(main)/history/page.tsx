//frontend/src/app/(main)/history/page.tsx
"use client";

import { useEffect, useState } from "react";

import AppFrame from "@/components/ui/AppFrame";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";
import BottomTab from "@/components/ui/BottomTab";

import { getStatsWeekly, StatsWeeklyResponse } from "@/features/outcome/api/getStatsWeekly";
import WeeklyBarChart from "@/features/outcome/summary/components/WeeklyBarChart";

type HistoryItem = {
  id: string;
  name: string;
  priceYen: number;
  dateLabel: string; // "2026/2/8 11:49" みたいな表示用
};

const DUMMY_ITEMS: HistoryItem[] = [
  { id: "1", name: "ポータブルSSD 1TB", priceYen: 11500, dateLabel: "2026/2/8 11:49" },
  {
    id: "2",
    name: "ワイヤレスイヤホン Bluetooth 5.0",
    priceYen: 5980,
    dateLabel: "2026/2/8 11:49",
  },
  { id: "3", name: "スマートウォッチ 健康管理", priceYen: 12800, dateLabel: "2026/2/8 11:49" },
];

function formatYen(n: number) {
  return n.toLocaleString("ja-JP");
}

export default function HistoryPage() {
  const [weekly, setWeekly] = useState<StatsWeeklyResponse | null>(null);

  useEffect(() => {
    getStatsWeekly().then(setWeekly).catch(console.error);
  }, []);

  return (
    <AppFrame>
      <div className="flex h-full flex-col">
        <PageHeader title="守った履歴" />

        {/* 本文スクロール領域 */}
        <main className="flex-1 overflow-y-auto px-4 py-4">
          <div className="space-y-4">
            {/* カード①：グラフ（MVPはプレースホルダーでOK） */}
            <Card className="border border-purple-200">
              <div className="space-y-2">
                <div className="text-sm font-semibold text-gray-800">累計貯金額の推移</div>
                <div className="text-xs text-purple-600">時間間隔ごとに増える貯金額</div>

                {/* Figmaのグラフ枠っぽく見せる */}
                <div className="mt-3 rounded-xl border border-dashed border-gray-300 bg-white p-3">
                  {!weekly ? (
                    <div className="h-44 w-full flex items-center justify-center text-xs text-gray-400">
                      週次データ 読み込み中...
                    </div>
                  ) : (
                    <WeeklyBarChart weekly={weekly} />
                  )}
                </div>

                <div className="mt-2 text-center text-xs text-gray-500">← 累計貯金額 →</div>
              </div>
            </Card>

            {/* カード②：最近リリースした商品 */}
            <Card className="border border-purple-200">
              <div className="space-y-3">
                <div>
                  <div className="text-sm font-semibold text-gray-800">最近リリースした商品</div>
                  <div className="text-xs text-purple-600">最新10件の履歴</div>
                </div>

                <div className="space-y-2">
                  {DUMMY_ITEMS.map((item) => (
                    <div key={item.id} className="rounded-xl bg-purple-50/60 px-3 py-2">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="truncate text-sm text-gray-800">{item.name}</div>
                          <div className="mt-1 text-xs text-gray-500">{item.dateLabel}</div>
                        </div>

                        <div className="shrink-0 text-right">
                          <div className="text-sm font-semibold text-green-600">
                            ¥{formatYen(item.priceYen)}
                          </div>
                          <div className="text-xs text-gray-500">リリース</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Card>

            {/* 下に余白（BottomTabに被らない保険） */}
            <div className="h-6" />
          </div>
        </main>

        <BottomTab />
      </div>
    </AppFrame>
  );
}
