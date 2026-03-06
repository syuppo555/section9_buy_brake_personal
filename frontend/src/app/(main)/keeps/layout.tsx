// frontend/src/app/(main)/keeps/layout.tsx

import AppFrame from "@/components/ui/AppFrame";
import BottomTab from "@/components/ui/BottomTab";
import HeaderRightActions from "@/components/ui/HeaderRightActions";
import PageHeader from "@/components/ui/PageHeader";

export default function KeepsLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppFrame>
      <div className="relative flex flex-col flex-1">
        <PageHeader title="キープ商品" rightSlot={<HeaderRightActions />} />
        <div className="flex-1 overflow-y-auto no-scrollbar p-4">{children}</div>
        <BottomTab />
      </div>
    </AppFrame>
  );
}
