// frontend/src/features/keep/modals/EncourageModal.tsx
"use client";

import EncourageContent from "@/features/keep/encourage/EncourageContent";
import { useRouter } from "next/navigation";

export default function EncourageModal({ priceYen, keepId }: { priceYen: number; keepId: string }) {
  const router = useRouter();

  return (
    <div className="absolute inset-0 z-50 bg-black/40 flex items-end">
      <div className="w-full p-4">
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
