// frontend/src/app/(main)/products/[external_product_id]/loading.tsx
// 読み込み中に見せる「待ってね」画面

import AppFrame from "@/components/ui/AppFrame";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";

export default function Loading() {
  return (
    <AppFrame>
      <PageHeader title="戻る" />
      <main className="flex-1 overflow-y-auto px-4 pt-4 pb-6">
        <Card>
          <div className="aspect-square bg-gray-100 rounded-2xl animate-pulse" />
          <div className="mt-4 space-y-3">
            <div className="h-6 bg-gray-100 rounded animate-pulse" />
            <div className="h-4 bg-gray-100 rounded animate-pulse" />
            <div className="h-8 bg-gray-100 rounded animate-pulse" />
          </div>
        </Card>
      </main>
    </AppFrame>
  );
}
