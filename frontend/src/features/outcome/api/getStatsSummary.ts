// frontend/src/features/outcome/api/getStatsSummary.ts
import { apiGet } from "@/lib/api";

export type StatsSummary = {
  deleted_count: number;
  deleted_amount_yen: number;
  piggybank_tier: "black" | "pink" | "silver" | "gold";
  show_billing_cta: boolean;
};

export const getStatsSummary = async (): Promise<StatsSummary> => {
  return apiGet<StatsSummary>("/api/v1/stats/summary");
};
