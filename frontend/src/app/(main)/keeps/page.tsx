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
  const keepIdParam = searchParams.get("keepId"); // string | null
  const priceYen = searchParams.get("priceYen");

  if (loading) {
    return <p className="text-sm text-gray-500">読み込み中...</p>;
  }

  const selectedKeep = keeps.find((k) => k.id === keepIdParam);

  return (
    <>
      <KeepList keeps={keeps} onDelete={deleteKeep} />

      {modal === "confirm" && selectedKeep && (
        <ConfirmModal keep={selectedKeep} onDelete={deleteKeep} />
      )}

      {modal === "encourage" && priceYen && keepIdParam && (
        <EncourageModal priceYen={Number(priceYen)} keepId={keepIdParam} />
      )}
    </>
  );
}
