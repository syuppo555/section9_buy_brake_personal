// //frontend/src/app/(main)/confirm/page.tsx
"use client";

import AppFrame from "@/components/ui/AppFrame";
import BottomTab from "@/components/ui/BottomTab";
import PageHeader from "@/components/ui/PageHeader";
import ConfirmContent from "@/features/keep/confirm/ConfirmContent";
import { useRouter } from "next/navigation";

export default function ConfirmPage() {
  const router = useRouter();

  return (
    <AppFrame>
      <div className="flex h-full flex-col">
        <PageHeader title="キープ商品" />

        <main className="flex-1 px-4 py-4">
          <div className="flex h-full items-end rounded-2xl bg-black/10 p-3">
            <ConfirmContent
              onConfirmSuccess={() => router.push("/keeps")}
              onCancel={(price) => router.push(`/encourage?priceYen=${price}`)}
            />
          </div>
        </main>

        <BottomTab />
      </div>
    </AppFrame>
  );
}
