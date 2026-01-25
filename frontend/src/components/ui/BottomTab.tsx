// components/ui/BottomTab.tsx
import { ReactNode } from "react";

/**
 * BottomTab
 * 画面下部のタブ全体のコンテナ
 */
export default function BottomTab({ children }: { children: ReactNode }) {
  return <nav className="flex justify-around border-t bg-white py-2">{children}</nav>;
}
