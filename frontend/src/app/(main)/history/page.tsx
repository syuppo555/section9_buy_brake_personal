// frontend/src/app/(main)/history/page.tsx
"use client";

/**
 * HistoryPage（守った履歴ページ）
 *
 * このファイルの役割：
 * - /history にアクセスしたときに表示される「ページ」
 * - 画面の状態（週次/月次、取得したデータ、読み込み状態）を持つ
 * - API呼び出し（通信）は getStatsHistory.ts に任せる
 * - グラフ描画は HistoryLineChart.tsx に任せる
 *
 * 重要：
 * - “表示（ページ）” と “通信（API）” と “描画（グラフ）” を分けると、
 *   変更に強く、初心者でも追いやすい構造になります。
 */

import { useContext, useEffect, useState } from "react";

import AppFrame from "@/components/ui/AppFrame";
import BottomTab from "@/components/ui/BottomTab";
import Card from "@/components/ui/Card";
import HeaderRightActions from "@/components/ui/HeaderRightActions";
import PageHeader from "@/components/ui/PageHeader";
import { formatYen } from "@/utils/format";

import { AuthContext } from "@/auth/AuthProvider";
import {
  getStatsHistory,
  StatsHistoryResponse,
  type HistorySeriesItem,
} from "@/features/outcome/api/getStatsHistory";
import { getStatsWeekly, type StatsWeeklyResponse } from "@/features/outcome/api/getStatsWeekly";
import HistoryLineChart from "@/features/outcome/history/components/HistoryLineChart";

type Period = "weekly" | "monthly";

// ✅ weekly.items（7日分）→ HistoryLineChart 用の累計 series に変換
function weeklyToCumSeries(weekly: StatsWeeklyResponse): HistorySeriesItem[] {
  const items = [...weekly.items].sort((a, b) => a.day.localeCompare(b.day));

  let cum = 0;
  return items.map((it) => {
    cum += it.deleted_amount_yen ?? 0;
    return {
      period_start: it.day, // "YYYY-MM-DD"
      deleted_amount_cum_yen: cum,
    };
  });
}

export default function HistoryPage() {
  // 週次／月次の切替状態（Figmaには無いが、右上に控えめに追加）
  const [period, setPeriod] = useState<Period>("weekly");

  // APIから取得した履歴データ
  const [history, setHistory] = useState<StatsHistoryResponse | null>(null);

  // 折れ線グラフに渡す series（週次は /stats/weekly から作る）
  const [lineSeries, setLineSeries] = useState<HistorySeriesItem[]>([]);

  // 読み込み中・エラー表示（通信失敗でも画面を落とさないため）
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * period が変わったら API を再取得する
   * - useEffect は「状態変化に応じて通信などの副作用を行う」仕組み
   * - [period] により、週次↔月次の切替時に自動で再fetchされる
   */
  const authCtx = useContext(AuthContext);

  useEffect(() => {
    if (!authCtx?.ready) return;
    let cancelled = false;

    async function load() {
      setLoading(true);
      // ✅ ここに追加（古い折れ線データを一旦クリア）
      if (!cancelled) setLineSeries([]);
      setError(null);

      try {
        // ① 最近リリース一覧はこれまで通り /stats/history で取得
        const historyData = await getStatsHistory(period, 10);
        if (!cancelled) setHistory(historyData);

        // ② 折れ線だけ、週次は /stats/weekly から「7日分の累計」に変換する
        if (period === "weekly") {
          const weekly = await getStatsWeekly();
          const series = weeklyToCumSeries(weekly);
          if (!cancelled) setLineSeries(series);
        } else {
          // monthly は従来の history.series をそのまま使う
          if (!cancelled) setLineSeries(historyData.series);
        }
      } catch (e) {
        console.error(e);
        if (!cancelled) setError("履歴の取得に失敗しました");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();

    // 画面遷移などでコンポーネントが消えた後に setState しないための保険
    return () => {
      cancelled = true;
    };
  }, [period, authCtx?.ready]);

  return (
    <AppFrame>
      <div className="flex h-full flex-col">
        <PageHeader title="守った履歴" rightSlot={<HeaderRightActions />} />

        <main className="flex-1 overflow-y-auto no-scrollbar px-4 py-4">
          <div className="space-y-4">
            {/* カード①：累計貯金額の推移（折れ線） */}
            <Card className="border border-purple-200">
              <div className="space-y-2">
                {/* タイトル行 + 切替（右上に控えめに配置） */}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-gray-800">累計貯金額の推移</div>
                    <div className="text-xs text-purple-600">時間間隔ごとに増える貯金額</div>
                  </div>

                  {/* 週次／月次の切替（Figmaを崩さないため小さめ） */}
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setPeriod("weekly")}
                      aria-pressed={period === "weekly"}
                      aria-label="週次表示に切り替える"
                      className={[
                        "rounded-full px-3 py-1 text-xs border",
                        period === "weekly"
                          ? "bg-purple-600 text-white border-purple-600"
                          : "bg-white text-gray-700 border-gray-300",
                      ].join(" ")}
                    >
                      週次
                    </button>
                    <button
                      type="button"
                      onClick={() => setPeriod("monthly")}
                      aria-pressed={period === "monthly"}
                      aria-label="月次表示に切り替える"
                      className={[
                        "rounded-full px-3 py-1 text-xs border",
                        period === "monthly"
                          ? "bg-purple-600 text-white border-purple-600"
                          : "bg-white text-gray-700 border-gray-300",
                      ].join(" ")}
                    >
                      月次
                    </button>
                  </div>
                </div>

                {/* グラフ枠 */}
                <div className="mt-3 rounded-xl border border-dashed border-gray-300 bg-white p-3">
                  {loading && (
                    <div className="h-44 w-full flex items-center justify-center text-xs text-gray-400">
                      データ読み込み中...
                    </div>
                  )}

                  {!loading && error && (
                    <div className="h-44 w-full flex items-center justify-center text-xs text-red-500">
                      {error}
                    </div>
                  )}

                  {!loading && !error && !history && (
                    <div className="h-44 w-full flex items-center justify-center text-xs text-gray-400">
                      （データを取得しています）
                    </div>
                  )}

                  {!loading && !error && lineSeries.length === 0 && (
                    <div className="h-44 w-full flex items-center justify-center text-xs text-gray-400">
                      まだ履歴がありません
                    </div>
                  )}

                  {!loading && !error && lineSeries.length > 0 && (
                    <HistoryLineChart series={lineSeries} />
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
                  {loading && <div className="text-xs text-gray-400">履歴読み込み中...</div>}

                  {!loading && error && <div className="text-xs text-red-500">{error}</div>}

                  {!loading && !error && (!history || history.items.length === 0) && (
                    <div className="text-xs text-gray-400">まだ履歴がありません</div>
                  )}

                  {!loading &&
                    !error &&
                    history &&
                    history.items.length > 0 &&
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
                    ))}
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
