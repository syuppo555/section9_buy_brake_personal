//frontend/src/features/keep/modals/ConfirmModal.tsx
"use client";

import ConfirmContent from "@/features/keep/confirm/ConfirmContent";
import { useKeeps } from "@/features/keep/hooks/useKeeps";
import { useRouter } from "next/navigation";

type Keep = ReturnType<typeof useKeeps>["keeps"][number];

export default function ConfirmModal({
  keep,
  onDelete,
}: {
  keep: Keep;
  onDelete: (id: string) => Promise<void>;
}) {
  const router = useRouter();

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center">
      {/* 背景（暗転 + ぼかし） */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={() => router.replace("/keeps")}
      />

      {/* モーダル本体（中央） */}
      <div className="relative w-full max-w-md mx-4 p-4">
        <ConfirmContent
          keep={keep}
          onDelete={onDelete}
          onConfirmSuccess={() => router.replace("/keeps")}
          onCancel={(price) => router.replace(`/keeps?modal=encourage&priceYen=${price}`)}
        />
      </div>
    </div>
  );
}
