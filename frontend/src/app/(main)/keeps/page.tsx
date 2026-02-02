//frontend/src/app/(main)/keeps/page.tsx

"use client";

import AppFrame from "@/components/ui/AppFrame";
import PageHeader from "@/components/ui/PageHeader";
import KeepList from "@/features/keep/components/KeepList";
import { useKeeps } from "@/features/keep/hooks/useKeeps";

export default function KeeosPage() {
  const { keeps, loading, deleteKeep } = useKeeps();

  return (
    <AppFrame>
      <PageHeader title="キープ一覧" />

      <div className="p-4">
        {loading ? (
          <p className="text-sm text-gray-500">読み込み中...</p>
        ) : (
          <KeepList keeps={keeps} onDelete={deleteKeep} />
        )}
      </div>
    </AppFrame>
  );
}
