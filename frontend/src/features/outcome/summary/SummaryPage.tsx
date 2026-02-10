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

import WeeklyBarChart from "./components/WeeklyBarChart";

const formatYen = (n: number) => new Intl.NumberFormat("ja-JP").format(n);

// ============================
// 開発用：Tier切替（中間発表用）
// ============================
// ※中間発表が終わったら false のままでOK
const USE_MOCK_TIER_SWITCH = false;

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

  // mock用：tier切替（mock OFF のときは UI 出さない）
  const [mockTier, setMockTier] = useState<PiggybankTier>("black");

  // ============================
  // mockデータ（開発用）
  // ============================
  const mockSummaryByTier: Record<PiggybankTier, StatsSummary> = useMemo(
    () => ({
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
    }),
    [],
  );

  const mockWeekly: StatsWeeklyResponse = useMemo(
    () => ({
      items: [
        { day: "2026-02-02", deleted_count: 0, deleted_amount_yen: 0 },
        { day: "2026-02-03", deleted_count: 1, deleted_amount_yen: 0 },
        { day: "2026-02-04", deleted_count: 2, deleted_amount_yen: 0 },
        { day: "2026-02-05", deleted_count: 0, deleted_amount_yen: 0 },
        { day: "2026-02-06", deleted_count: 3, deleted_amount_yen: 0 },
        { day: "2026-02-07", deleted_count: 1, deleted_amount_yen: 0 },
        { day: "2026-02-08", deleted_count: 5, deleted_amount_yen: 0 },
      ],
    }),
    [],
  );

  // ============================
  // ✅ 表示用データ（mockならmock、そうでなければAPI結果）
  // ※ここがポイント：mockのためにsetStateしない（警告回避）
  // ============================
  const displaySummary = useMemo<StatsSummary | null>(() => {
    if (USE_MOCK_TIER_SWITCH) return mockSummaryByTier[mockTier];
    return summary;
  }, [USE_MOCK_TIER_SWITCH, mockSummaryByTier, mockTier, summary]);

  const displayWeekly = useMemo<StatsWeeklyResponse | null>(() => {
    if (USE_MOCK_TIER_SWITCH) return mockWeekly;
    return weekly;
  }, [USE_MOCK_TIER_SWITCH, mockWeekly, weekly]);

  // ============================
  // 本番：API呼び出し（1回だけ）
  // ============================
  useEffect(() => {
    if (USE_MOCK_TIER_SWITCH) return;

    getStatsSummary().then(setSummary).catch(console.error);
    getStatsWeekly().then(setWeekly).catch(console.error);
  }, []);

  const tier = useMemo<PiggybankTier>(() => {
    if (!displaySummary) return "black";
    return toPiggybankTier((displaySummary as Record<string, unknown>).piggybank_tier);
  }, [displaySummary]);

  const tierText = useMemo(() => tierLabel(tier), [tier]);

  return (
    <AppFrame>
      <PageHeader title="節約統計" />

      <main className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {/* サマリーカード */}
        <Card>
          <div className="min-h-[300px]">
            {!displaySummary ? (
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
                {/* 開発用：Tier切替ボタン（mock時だけ表示） */}
                {USE_MOCK_TIER_SWITCH && (
                  <div className="flex flex-wrap gap-2">
                    {PIGGYBANK_TIERS.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setMockTier(t)}
                        className={`rounded-full px-3 py-1 text-xs font-semibold transition
                          ${
                            mockTier === t
                              ? "bg-purple-600 text-white"
                              : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                          }`}
                      >
                        Tier: {t}
                      </button>
                    ))}
                  </div>
                )}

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
                    ¥{formatYen(displaySummary.deleted_amount_yen)}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-emerald-600">を守りました！</p>

                  <p className="mt-2 text-xs text-gray-500">
                    リリースした商品：
                    <span className="font-semibold"> {displaySummary.deleted_count}</span> 件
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
              <p className="text-xs text-gray-500">リリース件数（0件の日も表示）</p>
            </div>

            {!displayWeekly ? (
              <p className="text-sm text-gray-500">週次データ 読み込み中...</p>
            ) : (
              <WeeklyBarChart weekly={displayWeekly} />
            )}
          </div>
        </Card>

        {/* 課金ボタン（goldになったら表示） */}
        {displaySummary?.show_billing_cta && (
          <PrimaryButton onClick={() => alert("課金導線はこれから実装予定です")}>
            プレミアムにアップグレード
          </PrimaryButton>
        )}
      </main>

      <BottomTab />
    </AppFrame>
  );
};
