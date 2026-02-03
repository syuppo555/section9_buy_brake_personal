// frontend/src/features/keep/components/KeepCard.tsx
import Card from "@/components/ui/Card";
import OutlineButton from "@/components/ui/OutlineButton";
import { Keep } from "../hooks/useKeeps";
import KeepTimer from "./KeepTimer";

type Props = {
  keep: Keep;
  onDelete: (id: string) => void;
};

/**
 * キープ1件分のカード表示
 * - 共通UI: Card を使用
 */

export function KeepCard({ keep, onDelete }: Props) {
  return (
    <Card>
      <div className="flex gap-3">
        {/* 画像 */}
        <img
          src="/placeholder.png"
          alt={keep.product_name}
          className="h-20 w-20 rounded-md object-cover"
        />
        {/* 情報 */}
        <div className="flex flex-col gap-1">
          <span className="text-xs text-gray-500">キープ中</span>

          <span className="text-base font-semibold">{keep.product_name}</span>

          <span className="text-sm text-gray-700">¥{keep.price_yen.toLocaleString()}</span>

          <KeepTimer remainingSeconds={keep.remaining_seconds} />

          {/* リリースボタン */}
          <div className="mt-2">
            <OutlineButton
              onClick={() => {
                onDelete(keep.id);
              }}
            >
              リリース
            </OutlineButton>
          </div>
        </div>
      </div>
    </Card>
  );
}
