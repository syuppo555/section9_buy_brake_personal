// components/ui/BottomTab.tsx
"use client";

import { Clock, Heart, PiggyBank, Search } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import BottomTabItem from "./BottomTabItem";

/**
 * BottomTab
 * 画面下部のメインナビゲーション（固定4タブ）
 */
export default function BottomTab() {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <nav className="flex justify-around border-t bg-white py-2">
      <BottomTabItem
        icon={<Search size={20} />}
        label="商品検索"
        active={pathname.startsWith("/products")}
        onClick={() => router.push("/products")}
      />
      <BottomTabItem
        icon={<Heart size={20} />}
        label="キープ"
        active={pathname.startsWith("/keeps")}
        onClick={() => router.push("/keeps")}
      />
      <BottomTabItem
        icon={<Clock size={20} />}
        label="履歴"
        active={pathname.startsWith("/history")}
        onClick={() => router.push("/history")}
      />
      <BottomTabItem
        icon={<PiggyBank size={20} />}
        label="節約統計"
        active={pathname.startsWith("/summary")}
        onClick={() => router.push("/summary")}
      />
    </nav>
  );
}
