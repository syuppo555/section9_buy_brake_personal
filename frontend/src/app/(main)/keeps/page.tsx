"use client";

import KeepList from "@/features/keep/components/KeepList";
import { useKeeps } from "@/features/keep/hooks/useKeeps";
import ConfirmModal from "@/features/keep/modals/ConfirmModal";
import EncourageModal from "@/features/keep/modals/EncourageModal";
import { useSearchParams } from "next/navigation";

export default function KeepPage() {
  const { keeps, loading, deleteKeep } = useKeeps();
  const searchParams = useSearchParams();

  const modal = searchParams.get("modal");
  const keepId = searchParams.get("keepId");
  const priceYen = searchParams.get("priceYen");

  if (loading) {
    return <p className="text-sm text-gray-500">読み込み中...</p>;
  }

  // 選択中のkeepをここで決定（stateはここだけが持つ）
  const selectedKeep = keeps.find((k) => k.id === keepId);
  return (
    <>
      <KeepList keeps={keeps} onDelete={deleteKeep} />

      {/* confirm モーダル */}
      {modal === "confirm" && selectedKeep && (
        <ConfirmModal keep={selectedKeep} onDelete={deleteKeep} />
      )}

      {/* encourage は keep 不要 */}
      {modal === "encourage" && priceYen && <EncourageModal priceYen={Number(priceYen)} />}
    </>
  );
}
