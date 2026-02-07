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

  useEffect(() => {
    getStatsSummary().then(setSummary).catch(console.error);
    getStatsWeekly().then(setWeekly).catch(console.error);
  }, []);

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
          {!summary ? (
            <p className="text-sm text-gray-500">読み込み中...</p>
          ) : (
            <div className="space-y-3">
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
                    const barH = Math.max(2, count * 18);
                    const label = item.day.slice(5);

                    return (
                      <div
                        key={String(item.day)}
                        className="flex w-full flex-col items-center justify-end"
                        title={`${item.day}：${count}件`}
                      >
                        <div className="text-[10px] text-gray-500 mb-1">{count}</div>
                        <div
                          className="w-full rounded-lg bg-purple-400/80"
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
