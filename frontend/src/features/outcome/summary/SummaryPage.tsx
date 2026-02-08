// frontend/src/features/outcome/summary/SummaryPage.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";

import AppFrame from "@/components/ui/AppFrame";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";
import BottomTab from "@/components/ui/BottomTab";
import PrimaryButton from "@/components/ui/PrimaryButton";

import { getStatsSummary, StatsSummary } from "../api/getStatsSummary";
import { getStatsWeekly, StatsWeeklyResponse } from "../api/getStatsWeekly";

const formatYen = (n: number) => new Intl.NumberFormat("ja-JP").format(n);

// --- UI constants（マジックナンバーを定数化） ---
const WEEKLY_CHART_HEIGHT_PX = 176; // h-44 相当
const WEEKLY_BAR_HEIGHT_MAX_PX = 160; // ここを超えない（余白を残す）
const BAR_HEIGHT_UNIT_PX = 18; // 1件あたりの高さ
const BAR_HEIGHT_MIN_PX = 2; // 0件でも見える最低値
const DATE_DISPLAY_START = 5; // "YYYY-MM-DD" -> "MM-DD"
// -----------------------------------------------

// tierの想定値を固定（型と実行時の両方で安全にする）
const PIGGYBANK_TIERS = ["black", "pink", "silver", "gold"] as const;
type PiggybankTier = (typeof PIGGYBANK_TIERS)[number];

const piggybankImageSrc: Record<PiggybankTier, string> = {
  black: "/images/piggybank/black.png",
  pink: "/images/piggybank/pink.png",
  silver: "/images/piggybank/silver.png",
  gold: "/images/piggybank/gold.png",
};

const tierLabel = (tier: PiggybankTier) => {
  switch (tier) {
    case "black":
      return "ブラック貯金箱";
    case "pink":
      return "ピンク貯金箱";
    case "silver":
      return "シルバー貯金箱";
    case "gold":
      return "ゴールド貯金箱";
  }
};

// APIの値が想定外でも落ちないようにガード
const toPiggybankTier = (value: unknown): PiggybankTier => {
  return (PIGGYBANK_TIERS as readonly string[]).includes(String(value))
    ? (String(value) as PiggybankTier)
    : "black";
};

export const OutcomeSummaryPage = () => {
  const [summary, setSummary] = useState<StatsSummary | null>(null);
  const [weekly, setWeekly] = useState<StatsWeeklyResponse | null>(null);
  const [mockTier, setMockTier] = useState<PiggybankTier>("black");

  useEffect(() => {
    // ============================
    // 開発用：画面上でTier切替（ボタン式）
    // ============================
    const USE_MOCK_TIER_SWITCH = false; // ←中間発表が終わったら false に戻す

    if (USE_MOCK_TIER_SWITCH) {
      // Tierごとに「それっぽい数値」を固定で変える（見た目確認用）
      const mockSummaryByTier: Record<PiggybankTier, StatsSummary> = {
        black: {
          deleted_amount_yen: 0,
          deleted_count: 1,
          piggybank_tier: "black",
          show_billing_cta: false,
        },
        pink: {
          deleted_amount_yen: 3200,
          deleted_count: 5,
          piggybank_tier: "pink",
          show_billing_cta: false,
        },
        silver: {
          deleted_amount_yen: 12800,
          deleted_count: 12,
          piggybank_tier: "silver",
          show_billing_cta: false,
        },
        gold: {
          deleted_amount_yen: 55800,
          deleted_count: 30,
          piggybank_tier: "gold",
          show_billing_cta: true,
        },
      };

      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSummary(mockSummaryByTier[mockTier] as unknown as StatsSummary);

      // 週次は共通の仮データ（必要ならTierごとに変えてもOK）
      setWeekly({
        items: [
          { day: "2026-02-02", deleted_count: 0 },
          { day: "2026-02-03", deleted_count: 1 },
          { day: "2026-02-04", deleted_count: 2 },
          { day: "2026-02-05", deleted_count: 0 },
          { day: "2026-02-06", deleted_count: 3 },
          { day: "2026-02-07", deleted_count: 1 },
          { day: "2026-02-08", deleted_count: 5 },
        ],
      } as unknown as StatsWeeklyResponse);

      return;
    }

    // ============================
    // 本来のAPI呼び出し
    // ============================
    getStatsSummary().then(setSummary).catch(console.error);
    getStatsWeekly().then(setWeekly).catch(console.error);
  }, [mockTier]);

  const tier = useMemo<PiggybankTier>(() => {
    if (!summary) return "black";
    // StatsSummary側の型が string でもOKにする
    return toPiggybankTier((summary as Record<string, unknown>).piggybank_tier);
  }, [summary]);

  const tierText = useMemo(() => tierLabel(tier), [tier]);

  return (
    <AppFrame>
      <PageHeader title="節約統計" />

      <main className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {/* サマリーカード */}
        <Card>
          <div className="min-h-[300px]">
            {!summary ? (
              <div className="space-y-3 animate-pulse">
                <div>
                  <div className="h-4 w-32 rounded bg-slate-200" />
                  <div className="mt-2 h-5 w-40 rounded bg-slate-200" />
                </div>

                <div className="flex justify-center py-2">
                  <div className="h-28 w-28 rounded-full bg-slate-200" />
                </div>

                <div className="space-y-2 text-center">
                  <div className="mx-auto h-8 w-48 rounded bg-slate-200" />
                  <div className="mx-auto h-4 w-28 rounded bg-slate-200" />
                  <div className="mx-auto h-4 w-40 rounded bg-slate-200" />
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {/* 開発用：Tier切替ボタン（確認が終わったら消す/スイッチOFF） */}
                <div className="flex flex-wrap gap-2">
                  {PIGGYBANK_TIERS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setMockTier(t)}
                      className={`rounded-full px-3 py-1 text-xs font-semibold transition
        ${mockTier === t ? "bg-purple-600 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}
      `}
                    >
                      Tier: {t}
                    </button>
                  ))}
                </div>

                <div>
                  <p className="text-xs font-semibold text-gray-500">あなたの貯金箱レベル</p>
                  <p className="text-sm font-semibold text-purple-600">{tierText}</p>
                </div>

                {/* ぶたアイコン（tierに応じて差し替え） */}
                <div className="flex justify-center py-2">
                  <div className="h-28 w-28 rounded-full grid place-items-center shadow-md overflow-hidden">
                    <Image
                      src={piggybankImageSrc[tier]}
                      alt={`貯金箱（${tier}）`}
                      width={112}
                      height={112}
                      className="object-contain"
                      priority
                    />
                  </div>
                </div>

                <div className="text-center">
                  <p className="text-3xl font-extrabold text-slate-900">
                    ¥{formatYen(summary.deleted_amount_yen)}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-emerald-600">を守りました！</p>

                  <p className="mt-2 text-xs text-gray-500">
                    削除した商品：
                    <span className="font-semibold"> {summary.deleted_count}</span> 件
                  </p>
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* 週次カード */}
        <Card>
          <div className="space-y-2">
            <div>
              <p className="text-sm font-semibold text-slate-900">過去7日間の推移</p>
              <p className="text-xs text-gray-500">削除件数（0件の日も表示）</p>
            </div>

            {!weekly ? (
              <p className="text-sm text-gray-500">週次データ 読み込み中...</p>
            ) : (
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
            )}
          </div>
        </Card>

        {/* 課金ボタン（goldになったら表示） */}
        {summary?.show_billing_cta && (
          <PrimaryButton onClick={() => alert("課金導線はこれから実装予定です")}>
            プレミアムにアップグレード
          </PrimaryButton>
        )}
      </main>

      <BottomTab />
    </AppFrame>
  );
};
