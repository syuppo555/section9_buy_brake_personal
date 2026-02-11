//frontend/src/features/keep/modals/EncourageModal.tsx
"use client";

import EncourageContent from "@/features/keep/encourage/EncourageContent";
import { useRouter } from "next/navigation";

export default function EncourageModal() {
  const router = useRouter();

  return (
    <div className="absolute inset-0 z-50 bg-black/40 flex items-end">
      <div className="w-full p-4">
        <EncourageContent
          onGoSummary={() => router.replace("/summary")}
          onClose={() => router.replace("/keeps")}
        />
      </div>
    </div>
  );
}
