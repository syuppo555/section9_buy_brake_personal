// frontend/src/features/outcome/api/getStatsSummary.ts
export type StatsSummary = {
  deleted_count: number;
  deleted_amount_yen: number;
  piggybank_tier: "black" | "pink" | "silver" | "gold";
  show_billing_cta: boolean;
};

export const getStatsSummary = async (): Promise<StatsSummary> => {
  const res = await fetch("/api/v1/stats/summary");

  if (!res.ok) {
    throw new Error("failed to fetch stats summary");
  }

  return res.json();
};
