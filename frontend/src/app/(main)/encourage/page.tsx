//frontend/src/app /(main)/encourage/page.tsx
"use client";

import AppFrame from "@/components/ui/AppFrame";
import BottomTab from "@/components/ui/BottomTab";
import PageHeader from "@/components/ui/PageHeader";
import EncourageContent from "@/features/keep/encourage/EncourageContent";
import { useRouter } from "next/navigation";

export default function EncouragePage() {
  const router = useRouter();

  return (
    <AppFrame>
      <div className="flex h-full flex-col">
        <PageHeader title="キープ商品" />

        <main className="flex-1 px-4 py-4">
          <div className="flex h-full items-end rounded-2xl bg-black/10 p-3">
            <EncourageContent
              onGoSummary={() => router.push("/summary")}
              onClose={() => router.push("/keeps")}
            />
          </div>
        </main>

        <BottomTab />
      </div>
    </AppFrame>
  );
}
