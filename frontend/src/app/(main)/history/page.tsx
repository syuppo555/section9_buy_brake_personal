// frontend/src/app/(main)/history/page.tsx
"use client";

import { useEffect, useState } from "react";

import AppFrame from "@/components/ui/AppFrame";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";
import BottomTab from "@/components/ui/BottomTab";

import { getStatsHistory, StatsHistoryResponse } from "@/features/outcome/api/getStatsHistory";

function formatYen(n: number) {
  return n.toLocaleString("ja-JP");
}

export default function HistoryPage() {
  const [history, setHistory] = useState<StatsHistoryResponse | null>(null);

  useEffect(() => {
    getStatsHistory("weekly", 10).then(setHistory).catch(console.error);
  }, []);

  return (
    <AppFrame>
      <div className="flex h-full flex-col">
        <PageHeader title="守った履歴" />

        <main className="flex-1 overflow-y-auto px-4 py-4">
          <div className="space-y-4">
            {/* カード①：グラフ（いったんプレースホルダー。次に折れ線にする） */}
            <Card className="border border-purple-200">
              <div className="space-y-2">
                <div className="text-sm font-semibold text-gray-800">累計貯金額の推移</div>
                <div className="text-xs text-purple-600">時間間隔ごとに増える貯金額</div>

                <div className="mt-3 rounded-xl border border-dashed border-gray-300 bg-white p-3">
                  <div className="h-44 w-full flex items-center justify-center text-xs text-gray-400">
                    （次に折れ線グラフを接続します）
                  </div>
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
                  {!history ? (
                    <div className="text-xs text-gray-400">履歴読み込み中...</div>
                  ) : history.items.length === 0 ? (
                    <div className="text-xs text-gray-400">まだ履歴がありません</div>
                  ) : (
                    history.items.map((item) => (
                      <div key={item.keep_id} className="rounded-xl bg-purple-50/60 px-3 py-2">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="truncate text-sm text-gray-800">
                              {item.product_name}
                            </div>
                            <div className="mt-1 text-xs text-gray-500">
                              {new Date(item.deleted_at).toLocaleString("ja-JP")}
                            </div>
                          </div>

                          <div className="shrink-0 text-right">
                            <div className="text-sm font-semibold text-green-600">
                              ¥{formatYen(item.price_yen)}
                            </div>
                            <div className="text-xs text-gray-500">リリース</div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </Card>

            <div className="h-6" />
          </div>
        </main>

        <BottomTab />
      </div>
    </AppFrame>
  );
}
