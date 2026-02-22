//frontend/src/features/keep/modals/confirmModal.tsx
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
    <div className="absolute inset-0 z-50 bg-black/40 flex items-end">
      <div className="w-full p-4">
        <ConfirmContent
          keep={keep}
          onDelete={onDelete}
          onConfirmSuccess={() => router.replace("/keeps")}
          onCancel={(price) =>
            router.replace(`/keeps?modal=encourage&priceYen=${price}&keepId=${keep.id}`)
          }
        />
      </div>
    </div>
  );
}
