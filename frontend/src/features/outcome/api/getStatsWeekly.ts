// frontend/src/features/outcome/api/getStatsWeekly.ts
// バックエンドとフロントの橋渡し役のファイル
export type WeeklyStatItem = {
  day: string; // "YYYY-MM-DD"
  deleted_count: number;
  deleted_amount_yen: number;
};

export type StatsWeeklyResponse = {
  items: WeeklyStatItem[];
};

export const getStatsWeekly = async (): Promise<StatsWeeklyResponse> => {
  const res = await fetch("/api/v1/stats/weekly");
  if (!res.ok) throw new Error("failed to fetch stats weekly");
  return res.json();
};
