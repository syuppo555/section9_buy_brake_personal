//frontend/src/features/outcome/summary/components/WeeklyBarChart.tsx
"use client";

import type { StatsWeeklyResponse } from "../../api/getStatsWeekly";

// --- UI constants（SummaryPage.tsx から移動）マジックナンバーの定数化 ---
const WEEKLY_BAR_HEIGHT_MAX_PX = 160;
const BAR_HEIGHT_UNIT_PX = 18;
const BAR_HEIGHT_MIN_PX = 2;
const DATE_DISPLAY_START = 5;
// ---------------------------------------------

type Props = {
  weekly: StatsWeeklyResponse;
};

export default function WeeklyBarChart({ weekly }: Props) {
  return (
    <div className="pt-2">
      <div className="flex items-end justify-between gap-2 h-44">
        {weekly.items.map((item) => {
          const count = item.deleted_count ?? 0;
          const barH = Math.min(
            WEEKLY_BAR_HEIGHT_MAX_PX,
            Math.max(BAR_HEIGHT_MIN_PX, count * BAR_HEIGHT_UNIT_PX),
          );
          const label = item.day.slice(DATE_DISPLAY_START);
          const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
          const isToday = item.day === today;

          return (
            <div
              key={String(item.day)}
              className="flex w-full flex-col items-center justify-end"
              title={`${item.day}：${count}件`}
            >
              <div className="text-[10px] text-gray-500 mb-1">{count}</div>

              <div
                className={`w-full rounded-lg ${isToday ? "bg-purple-600" : "bg-purple-400/80"}`}
                style={{ height: barH }}
              />

              <div className="mt-2 text-[10px] text-gray-500">{label}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
