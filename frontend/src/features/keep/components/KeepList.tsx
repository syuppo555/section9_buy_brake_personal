// frontend/src/features/keep/components/KeepList.tsx
import { Keep } from "../hooks/useKeeps";
import { KeepCard } from "./KeepCard";

/**
 * キープ一覧表示
 * - 表示ロジックのみ
 * - 削除操作は親から onDelete で受け取る
 */

type Props = {
  keeps: Keep[];
  onDelete: (id: string) => void;
  onPurchaseIntentSuccess: (id: string) => void;
};

export default function KeepList({ keeps, onDelete, onPurchaseIntentSuccess }: Props) {
  if (keeps.length === 0) {
    return <p className="text-sm text-gray-500">キープ中の商品はありません</p>;
  }

  return (
    <div className="flex flex-col gap-3">
      {keeps.map((keep) => (
        <KeepCard
          key={keep.id}
          keep={keep}
          onDelete={onDelete}
          onPurchaseIntentSuccess={onPurchaseIntentSuccess}
        />
      ))}
    </div>
  );
}
