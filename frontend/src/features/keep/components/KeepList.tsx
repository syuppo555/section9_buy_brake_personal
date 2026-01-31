// frontend/src/features/keep/components/KeepList.tsx
import { Keep } from "../hooks/useKeeps";
import { KeepCard } from "./KeepCard";

/**
 * キープ一覧表示
 * - 表示ロジックのみ
 */

export default function KeepList({ keeps }: { keeps: Keep[] }) {
  if (keeps.length === 0) {
    return <p className="text-sm text-gray-500">キープ中の商品はありません</p>;
  }

  return (
    <div className="flex flex-col gap-3">
      {keeps.map((keep) => (
        <KeepCard key={keep.id} keep={keep} />
      ))}
    </div>
  );
}
