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

  if (loading) {
    return <p className="text-sm text-gray-500">読み込み中...</p>;
  }

  return (
    <>
      <KeepList keeps={keeps} onDelete={deleteKeep} />

      {/* 👇 モーダル表示（relative基準内） */}
      {modal === "confirm" && <ConfirmModal />}
      {modal === "encourage" && <EncourageModal />}
    </>
  );
}
