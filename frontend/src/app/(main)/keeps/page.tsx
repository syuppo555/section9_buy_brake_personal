//frontend/src/app/(main)/keeps/page.tsx

"use client";

import AppFrame from "@/components/ui/AppFrame";
import BottomTab from "@/components/ui/BottomTab";
import PageHeader from "@/components/ui/PageHeader";
import KeepList from "@/features/keep/components/KeepList";
import { useKeeps } from "@/features/keep/hooks/useKeeps";

export default function KeepPage() {
  const { keeps, loading, deleteKeep, setKeeps } = useKeeps();

  const handlePurchaseIntentSuccess = (id: string) => {
    setKeeps((prev) => prev.map((k) => (k.id === id ? { ...k, status: "purchase_intent" } : k)));
  };

  return (
    <AppFrame>
      <PageHeader title="キープ商品" />

      {/* メインコンテンツ（スクロール領域） */}
      <div className="flex-1 overflow-y-auto p-4">
        {loading ? (
          <p className="text-sm text-gray-500">読み込み中...</p>
        ) : (
          <KeepList
            keeps={keeps}
            onDelete={deleteKeep}
            onPurchaseIntentSuccess={handlePurchaseIntentSuccess}
          />
        )}
      </div>

      <BottomTab />
    </AppFrame>
  );
}
