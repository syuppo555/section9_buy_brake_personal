// frontend/src/features/keep/modals/EncourageModal.tsx
"use client";

import EncourageContent from "@/features/keep/encourage/EncourageContent";
import { useRouter } from "next/navigation";

export default function EncourageModal({ priceYen, keepId }: { priceYen: number; keepId: string }) {
  const router = useRouter();

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center">
      {/* 背景（暗転 + ぼかし + クリックで閉じる） */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={() => router.replace("/keeps")}
      />

      {/* モーダル本体（中央） */}
      <div className="relative w-full max-w-md mx-4 p-4">
        <EncourageContent
          priceYen={priceYen}
          keepId={keepId}
          onGoSummary={() => router.replace("/summary")}
          onClose={() => router.replace("/keeps")}
        />
      </div>
    </div>
  );
}
