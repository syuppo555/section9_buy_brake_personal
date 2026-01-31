// frontend/src/features/keep/components/KeepCard.tsx
import Card from "@/components/ui/Card";
import { Keep } from "../hooks/useKeeps";

type Props = {
  keep: Keep;
};

/**
 * キープ1件分のカード表示
 * - 共通UI: Card を使用
 */

export function KeepCard({ keep }: Props) {
  return (
    <Card>
      <div className="flex flex-col gap-1">
        <span className="text-xs text-gray-500">キープ中</span>

        <span className="text-base font-semibold">{keep.product_name}</span>

        <span className="text-sm text-gray-700">¥{keep.price_yen.toLocaleString()}</span>
      </div>
    </Card>
  );
}
