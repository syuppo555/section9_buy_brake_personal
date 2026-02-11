// frontend/src/features/outcome/api/getStatsHistory.ts

/**
 * History API のレスポンス型
 * backend の StatsHistoryResponse と対応させる
 */

// 折れ線グラフ用
export type HistorySeriesItem = {
  period_start: string; // "YYYY-MM-DD"
  deleted_amount_cum_yen: number;
};

// 最近削除した商品用
export type HistoryListItem = {
  keep_id: string;
  deleted_at: string; // ISO文字列（例: "2026-02-10T07:05:22.758849Z"）
  product_name: string;
  price_yen: number;
};

// API全体のレスポンス
export type StatsHistoryResponse = {
  period: "weekly" | "monthly";
  series: HistorySeriesItem[];
  items: HistoryListItem[];
};

/**
 * history API を呼び出す関数
 *
 * @param period "weekly" | "monthly"
 * @param limit 最近表示する件数
 */
export const getStatsHistory = async (
  period: "weekly" | "monthly" = "weekly",
  limit: number = 10,
): Promise<StatsHistoryResponse> => {
  const res = await fetch(`/api/v1/stats/history?period=${period}&limit=${limit}`);

  if (!res.ok) {
    throw new Error("failed to fetch stats history");
  }

  return res.json();
};
