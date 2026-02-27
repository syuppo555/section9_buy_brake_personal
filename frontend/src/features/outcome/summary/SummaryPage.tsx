// frontend/src/features/outcome/summary/SummaryPage.tsx
"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";

import AppFrame from "@/components/ui/AppFrame";
import BottomTab from "@/components/ui/BottomTab";
import Card from "@/components/ui/Card";
import HeaderRightActions from "@/components/ui/HeaderRightActions";
import PageHeader from "@/components/ui/PageHeader";
import PrimaryButton from "@/components/ui/PrimaryButton";

import { getStatsSummary, StatsSummary } from "../api/getStatsSummary";
import { getStatsWeekly, StatsWeeklyResponse } from "../api/getStatsWeekly";

import WeeklyBarChart from "./components/WeeklyBarChart";

import { AuthContext } from "@/auth/AuthProvider";
import { useContext } from "react";

const formatYen = (n: number) => new Intl.NumberFormat("ja-JP").format(n);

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
    default:
      // TSのための保険（ここには来ない想定）
      return "ブラック貯金箱";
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

  const authCtx = useContext(AuthContext);

  useEffect(() => {
    if (!authCtx?.ready) return;
    // ============================
    // 本来のAPI呼び出し
    // ============================
    getStatsSummary().then(setSummary).catch(console.error);
    getStatsWeekly().then(setWeekly).catch(console.error);
  }, [authCtx?.ready]);

  const tier = useMemo<PiggybankTier>(() => {
    if (!summary) return "black";
    return toPiggybankTier((summary as Record<string, unknown>).piggybank_tier);
  }, [summary]);

  const tierText = useMemo(() => tierLabel(tier), [tier]);

  return (
    <AppFrame>
      <PageHeader title="節約統計" rightSlot={<HeaderRightActions />} />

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
              <div className="space-y-1.5">
                {/* tierラベル */}
                <div className="text-center">
                  <p className="text-sm font-medium text-gray-700">あなたの貯金箱レベル</p>
                  <p className="mt-1 text-lg font-bold text-purple-600 tracking-wide">{tierText}</p>
                </div>

                {/* ぶたアイコン（tierに応じて差し替え） */}
                <div className="flex justify-center pt-1 pb-0">
                  <div className="w-full max-w-[220px] aspect-square relative">
                    <Image
                      src={piggybankImageSrc[tier]}
                      alt={`貯金箱（${tier}）`}
                      fill
                      className="object-contain"
                      priority
                    />
                  </div>
                </div>

                {/* 金額・件数 */}
                <div className="text-center">
                  <p className="text-3xl font-extrabold text-slate-900">
                    ¥{formatYen(summary.deleted_amount_yen)}
                  </p>
                  <p className="text-base font-semibold text-green-600">を守りました！</p>
                  <p className="mt-2 text-sm text-gray-700">
                    リリースした商品：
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
              <p className="text-xs text-gray-500">リリース件数（0件の日も表示）</p>
            </div>

            {!weekly ? (
              <p className="text-sm text-gray-500">週次データ 読み込み中...</p>
            ) : (
              <WeeklyBarChart weekly={weekly} />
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
