//frontend/src/features/keep/modals/confirmModal.tsx
"use client";

import ConfirmContent from "@/features/keep/confirm/ConfirmContent";
import { useRouter } from "next/navigation";

export default function ConfirmModal() {
  const router = useRouter();

  return (
    <div className="absolute inset-0 z-50 bg-black/40 flex items-end">
      <div className="w-full p-4">
        <ConfirmContent
          onConfirmSuccess={() => router.replace("/keeps")}
          onCancel={(price) => router.replace(`/keeps?modal=encourage&priceYen=${price}`)}
        />
      </div>
    </div>
  );
}
