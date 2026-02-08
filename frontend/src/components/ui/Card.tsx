// components/ui/Card.tsx
import { ReactNode } from "react";

/**
 * Card
 * 白背景・角丸・影を統一するためのカードコンポーネント
 *
 * フォーム、説明文、一覧アイテムなどに使う
 */
export default function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={`rounded-2xl bg-white p-4 shadow-md ${className}`}>{children}</div>;
}
