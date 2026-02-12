// frontend/src/features/outcome/history/components/HistoryLineChart.tsx
"use client";

/**
 * HistoryLineChart
 *
 * このファイルの役割：
 * - /stats/history が返す series（累計貯金額の推移）を「折れ線グラフ風」に表示する
 * - 依存ライブラリは増やさず、WeeklyBarChart と同様に div + Tailwind で描画する
 *
 * 表示の考え方：
 * - series は (X=period_start, Y=deleted_amount_cum_yen) の点の配列
 * - 画面上の Y は 0〜max の比率で高さ（top位置）に変換する
 */

import type { HistorySeriesItem } from "@/features/outcome/api/getStatsHistory";

const CHART_HEIGHT_PX = 160; // 見た目の高さ（WeeklyBarChartの最大と揃え気味）
const DOT_SIZE_PX = 8;

type Props = {
  series: HistorySeriesItem[];
};

function formatYen(n: number) {
  return n.toLocaleString("ja-JP");
}

export default function HistoryLineChart({ series }: Props) {
  // データがない時は何も描けないので、呼び出し側でガードする想定
  const max = Math.max(...series.map((p) => p.deleted_amount_cum_yen), 0);

  // X軸ラベルは "MM-DD" か、monthlyなら "YYYY-MM" にするなども可能
  // MVPでは period_start の末尾だけ表示（weeklyもmonthlyも見やすい）
  const label = (s: string) => {
    // "YYYY-MM-DD" → "MM-DD"
    if (s.length >= 10) return s.slice(5);
    return s;
  };

  // 点を描画領域（0〜CHART_HEIGHT）に変換する
  // max=0 のときは 0除算になるので、比率は 0 に固定
  const yRatio = (value: number) => (max > 0 ? value / max : 0);

  return (
    <div className="w-full">
      {/* 上部：グラフ領域 */}
      <div className="relative w-full" style={{ height: CHART_HEIGHT_PX }}>
        {/* ベースの薄い横線（目盛りっぽく） */}
        <div className="absolute inset-0 rounded-lg bg-slate-50" />
        <div className="absolute left-0 right-0 top-1/2 border-t border-dashed border-gray-200" />
        <div className="absolute left-0 right-0 top-1/4 border-t border-dashed border-gray-200" />
        <div className="absolute left-0 right-0 top-3/4 border-t border-dashed border-gray-200" />

        {/* 折れ線（点同士を線でつなぐ） */}
        {series.map((p, i) => {
          const current = p;
          const next = series[i + 1];

          // X位置：点の数で等間隔に配置
          const xPercent = series.length === 1 ? 50 : (i / (series.length - 1)) * 100;

          // Y位置：max を基準に上からの位置（top）に変換
          const currentTop =
            CHART_HEIGHT_PX - yRatio(current.deleted_amount_cum_yen) * CHART_HEIGHT_PX;

          // 線は次の点があるときだけ描く
          let lineStyle: React.CSSProperties | null = null;
          if (next) {
            const nextXPercent = ((i + 1) / (series.length - 1)) * 100;
            const nextTop = CHART_HEIGHT_PX - yRatio(next.deleted_amount_cum_yen) * CHART_HEIGHT_PX;

            // 線の長さと角度を計算（CSS transformで回転）
            // percent → px に近い値へ変換するため、親要素の幅に依存するが、見た目目的なのでOK
            // ここは「それっぽい折れ線」を軽量に描くための実装（本格チャートはRecharts等）
            const dx = nextXPercent - xPercent;
            const dy = nextTop - currentTop;

            // 角度計算（deg）
            const angle = Math.atan2(dy, dx) * (180 / Math.PI);
            const length = Math.sqrt(dx * dx + dy * dy);

            // percent系を擬似的に px として扱う（見た目目的）
            lineStyle = {
              left: `${xPercent}%`,
              top: currentTop,
              width: `${length}%`,
              transform: `rotate(${angle}deg)`,
              transformOrigin: "0 0",
            };
          }

          return (
            <div key={p.period_start}>
              {/* 線 */}
              {lineStyle && <div className="absolute h-[2px] bg-purple-400/80" style={lineStyle} />}

              {/* 点 */}
              <div
                className="absolute rounded-full bg-purple-600"
                style={{
                  left: `calc(${xPercent}% - ${DOT_SIZE_PX / 2}px)`,
                  top: currentTop - DOT_SIZE_PX / 2,
                  width: DOT_SIZE_PX,
                  height: DOT_SIZE_PX,
                }}
                title={`${current.period_start}：¥${formatYen(current.deleted_amount_cum_yen)}`}
              />
            </div>
          );
        })}
      </div>

      {/* 下部：X軸ラベル */}
      <div className="mt-2 flex items-center justify-between text-[10px] text-gray-500">
        {series.map((p, i) => (
          <div key={`${p.period_start}-${i}`}>{label(p.period_start)}</div>
        ))}
      </div>
    </div>
  );
}
