// frontend/src/features/outcome/history/components/HistoryLineChart.tsx
"use client";

/**
 * HistoryLineChart（SVG版）
 *
 * このファイルの役割：
 * - /stats/history の series（累計貯金額の推移）を折れ線グラフとして表示する
 * - WeeklyBarChart と同様「依存追加なし」で描画する
 *
 * 実装のポイント：
 * - “線”は CSS回転よりも SVG polyline のほうが安定してカード内に収まる
 * - viewBox 内で座標を計算するので、画面サイズが変わっても崩れにくい
 */

import { useMemo } from "react";

import type { HistorySeriesItem } from "@/features/outcome/api/getStatsHistory";
import { formatYen } from "@/utils/format";

type Props = {
  series: HistorySeriesItem[];
};

// 見た目の高さ（Figma/既存の枠に合わせやすい）
const CHART_HEIGHT_PX = 160;

// SVG座標系の設定（数値は「描画のしやすさ」目的）
const VB_WIDTH = 320;
const VB_HEIGHT = 160;

// 余白（点や線が枠に当たらないようにする）
const PAD_LEFT = 18;
const PAD_RIGHT = 18;
const PAD_TOP = 12;
const PAD_BOTTOM = 18;

// 点のサイズ
const DOT_R = 4;

// 日付ラベル用（APIの "YYYY-MM-DD" を想定）
const ISO_DATE_LEN = 10; // "YYYY-MM-DD"
const ISO_DATE_MMDD_START = 5; // "MM-DD" の開始位置

export default function HistoryLineChart({ series }: Props) {
  const max = useMemo(() => Math.max(...series.map((p) => p.deleted_amount_cum_yen), 0), [series]);

  // X軸ラベル： "YYYY-MM-DD" -> "MM-DD"
  const label = (s: string) => (s.length >= ISO_DATE_LEN ? s.slice(ISO_DATE_MMDD_START) : s);

  const points = useMemo(() => {
    // 描画可能領域
    const W = VB_WIDTH - PAD_LEFT - PAD_RIGHT;
    const H = VB_HEIGHT - PAD_TOP - PAD_BOTTOM;

    // series -> (x,y) 点配列へ変換
    return series.map((p, i) => {
      const x = series.length === 1 ? PAD_LEFT + W / 2 : PAD_LEFT + (W * i) / (series.length - 1);

      // max=0 のときは全部0扱い（0除算防止）
      const ratio = max > 0 ? p.deleted_amount_cum_yen / max : 0;

      // SVGのYは上が0なので、値が大きいほど上へ行くように反転
      const y = PAD_TOP + (1 - ratio) * H;

      return { x, y, raw: p };
    });
  }, [series, max]);

  // polyline用の "x,y x,y ..." 文字列
  const polylinePoints = useMemo(() => points.map((pt) => `${pt.x},${pt.y}`).join(" "), [points]);

  // 描画可能領域（グリッド線用）
  const W = VB_WIDTH - PAD_LEFT - PAD_RIGHT;
  const H = VB_HEIGHT - PAD_TOP - PAD_BOTTOM;

  // 最新点（ラベル表示用）
  const lastPt = points.length > 0 ? points[points.length - 1] : null;

  // 最新点のラベル位置（右端なら左へ / 上端なら下へ）
  const lastLabel = useMemo(() => {
    if (!lastPt) return null;

    const margin = 6;
    const text = `¥${formatYen(lastPt.raw.deleted_amount_cum_yen)}`;

    // 1文字あたり約7px（フォント12pxの場合の目安）
    const approxCharWidth = 7;
    const boxW = text.length * approxCharWidth + 12; // 左右padding込み
    const boxH = 18;

    let x = lastPt.x + margin;
    let y = lastPt.y - margin;

    if (x + boxW > VB_WIDTH - PAD_RIGHT) {
      x = lastPt.x - boxW - margin;
    }
    if (x < PAD_LEFT) {
      x = PAD_LEFT;
    }
    if (y - boxH < PAD_TOP) {
      y = lastPt.y + boxH;
    }

    return { x, y, text, boxW };
  }, [lastPt]);

  return (
    <div className="w-full">
      {/* グラフ領域 */}
      <div className="w-full">
        <svg
          viewBox={`0 0 ${VB_WIDTH} ${VB_HEIGHT}`}
          className="w-full"
          style={{ height: CHART_HEIGHT_PX }}
          aria-label="累計貯金額の推移"
          role="img"
        >
          {/* 背景（薄い） */}
          <rect x="0" y="0" width={VB_WIDTH} height={VB_HEIGHT} rx="10" fill="#F8FAFC" />

          {/* 目盛りっぽい横線（点線） */}
          <line
            x1={PAD_LEFT}
            x2={VB_WIDTH - PAD_RIGHT}
            y1={PAD_TOP + H * 0.25}
            y2={PAD_TOP + H * 0.25}
            stroke="#E5E7EB"
            strokeDasharray="4 4"
          />
          <line
            x1={PAD_LEFT}
            x2={VB_WIDTH - PAD_RIGHT}
            y1={PAD_TOP + H * 0.5}
            y2={PAD_TOP + H * 0.5}
            stroke="#E5E7EB"
            strokeDasharray="4 4"
          />
          <line
            x1={PAD_LEFT}
            x2={VB_WIDTH - PAD_RIGHT}
            y1={PAD_TOP + H * 0.75}
            y2={PAD_TOP + H * 0.75}
            stroke="#E5E7EB"
            strokeDasharray="4 4"
          />

          {/* 折れ線 */}
          {points.length >= 2 && (
            <polyline
              points={polylinePoints}
              fill="none"
              stroke="#A855F7" // purple-500相当（線だけなので固定でOK）
              strokeWidth="2"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          )}

          {/* 点（最新点だけ少し強調） */}
          {points.map((pt, idx) => {
            const isLast = idx === points.length - 1;
            return (
              <circle
                key={pt.raw.period_start}
                cx={pt.x}
                cy={pt.y}
                r={isLast ? DOT_R + 1 : DOT_R}
                fill={isLast ? "#6D28D9" : "#7C3AED"} // purple濃いめで強調
              >
                <title>
                  {pt.raw.period_start}：¥{formatYen(pt.raw.deleted_amount_cum_yen)}
                </title>
              </circle>
            );
          })}

          {/* 最新点の金額ラベル */}
          {lastPt && lastLabel && (
            <>
              <rect
                x={lastLabel.x}
                y={lastLabel.y - 14}
                width={lastLabel.boxW}
                height={18}
                rx={6}
                fill="#FFFFFF"
                opacity={0.95}
              />
              <text
                x={lastLabel.x + 6}
                y={lastLabel.y}
                fontSize={12}
                fill="#6D28D9"
                fontWeight={700}
              >
                {lastLabel.text}
              </text>
            </>
          )}
        </svg>
      </div>

      {/* X軸ラベル（下） */}
      {/* NOTE: series が増えるとラベルが重なる可能性あり。
          現状は週次/⽉次で点数が少ない想定のため justify-between で表示。
          将来的に点数が増える場合は、間引き（例: 2件に1件表示）や両端のみ表示などを検討する。 */}
      <div className="mt-2 flex items-center justify-between text-[10px] text-gray-500">
        {series.map((p, i) => (
          <div key={`${p.period_start}-${i}`}>{label(p.period_start)}</div>
        ))}
      </div>
    </div>
  );
}
