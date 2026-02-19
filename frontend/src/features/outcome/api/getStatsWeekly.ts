// frontend/src/features/outcome/api/getStatsWeekly.ts
// バックエンドとフロントの橋渡し役のファイル

import { apiGet } from "@/lib/api";

export type WeeklyStatItem = {
  day: string; // "YYYY-MM-DD"
  deleted_count: number;
  deleted_amount_yen: number;
};

export type StatsWeeklyResponse = {
  items: WeeklyStatItem[];
};

export const getStatsWeekly = async (): Promise<StatsWeeklyResponse> => {
  return apiGet<StatsWeeklyResponse>("/api/v1/stats/weekly");
};
