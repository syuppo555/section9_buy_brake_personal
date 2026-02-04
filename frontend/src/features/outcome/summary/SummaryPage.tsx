// frontend/src/features/outcome/summary/SummaryPage.tsx

import { useEffect, useState } from "react";
import { getStatsSummary, StatsSummary } from "../api/getStatsSummary";
import { getStatsWeekly, StatsWeeklyResponse } from "../api/getStatsWeekly";

export const OutcomeSummaryPage = () => {
  const [summary, setSummary] = useState<StatsSummary | null>(null);
  const [weekly, setWeekly] = useState<StatsWeeklyResponse | null>(null);

  useEffect(() => {
    getStatsSummary().then(setSummary).catch(console.error);
    getStatsWeekly().then(setWeekly).catch(console.error);
  }, []);

  if (!summary) {
    return <div>読み込み中...</div>;
  }

  return (
    <div>
      <h1>どれだけ守ったか</h1>

      <div>
        <p>貯金箱：{summary.piggybank_tier}</p>
        <p>{summary.deleted_amount_yen} 円 守りました</p>
        <p>{summary.deleted_count} 回の衝動買いを防ぎました</p>
      </div>

      <div>
        <p>（ここに週次グラフが入る予定）</p>

        {!weekly ? (
          <p>週次データ 読み込み中...</p>
        ) : (
          <div
            style={{
              display: "flex",
              gap: 12,
              alignItems: "flex-end",
              height: 160,
              marginTop: 16,
            }}
          >
            {weekly.items.map((item) => (
              <div key={String(item.day)} style={{ textAlign: "center", fontSize: 12 }}>
                <div
                  style={{
                    width: 24,
                    height: item.deleted_count * 20,
                    backgroundColor: "#f4a261",
                    borderRadius: 4,
                    marginBottom: 4,
                  }}
                />
                <div>{item.day.slice(5)}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {summary.show_billing_cta && <button>課金する</button>}
    </div>
  );
};
