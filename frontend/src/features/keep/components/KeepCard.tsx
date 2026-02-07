// frontend/src/features/keep/components/KeepCard.tsx
import Card from "@/components/ui/Card";
import OutlineButton from "@/components/ui/OutlineButton";
import { PRODUCT_NAME_MAX_LENGTH } from "@/constants/ui";
import { truncateText } from "@/lib/text";
import { ShoppingBag, Trash2 } from "lucide-react";
import { postPurchaseIntent } from "../api";
import { Keep } from "../hooks/useKeeps";
import KeepTimer from "./KeepTimer";

type Props = {
  keep: Keep;
  onDelete: (id: string) => void;
};

/**
 * 表示用：文字数制限ユーティリティ
 * - maxLength を超えたら「…」を付ける
 */
const truncate = (text: string, maxLength: number) => {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + "…";
};

/**
 * キープ1件分のカード表示
 * - 共通UI: Card を使用
 * - 購入ボタンは常に表示
 *   - 期限前：disabled（見た目のみ・クリック不可）
 *   - 期限後：クリック可能
 */

export function KeepCard({ keep, onDelete }: Props) {
  // ① 期限後判定（MVP）
  const isAfterKeepUntil = keep.remaining_seconds <= 0;

  // ② 購入意思表明
  const handlePurchaseIntent = async () => {
    try {
      await postPurchaseIntent(keep.id);
      alert("購入ページへ進めます"); //MVP
    } catch (err) {
      if (err instanceof Error && "status" in err) {
        const e = err as Error & {
          status: number;
          body?: unknown;
        };

        if (e.status === 403 && e.body && typeof e.body === "object") {
          const message =
            "message" in e.body ? (e.body as { message?: string }).message : "ロックされています";
          alert(message ?? "ロックされています");
          return;
        }
      }

      alert("エラーが発生しました");
    }
  };

  return (
    <Card>
      <div className="flex gap-3">
        {/* 画像 */}
        <img
          src={keep.product_image_url || "/placeholder.png"}
          alt={keep.product_name}
          className="h-20 w-20 rounded-md object-cover"
        />

        {/* 情報 */}
        <div className="flex flex-col gap-1 ml-auto">
          <span className="text-xs text-gray-500">キープ中</span>

          {/* 商品名（表示用に文字数制限） */}
          <span className="text-base font-semibold" title={keep.product_name}>
            {truncateText(keep.product_name, PRODUCT_NAME_MAX_LENGTH)}
          </span>

          <span className="text-sm text-gray-700">¥{keep.price_yen.toLocaleString()}</span>

          {/* タイマー（期限後は非表示） */}
          <KeepTimer remainingSeconds={keep.remaining_seconds} />

          {/* ボタン群 */}
          <div className="mt-2 flex gap-2">
            {/* 購入に進む：常に表示 */}
            <OutlineButton
              onClick={isAfterKeepUntil ? handlePurchaseIntent : undefined}
              disabled={!isAfterKeepUntil}
            >
              <div className="flex items-center gap-1 whitespace-nowrap text-purple-600">
                <ShoppingBag size={16} />
                <span>購入する</span>
              </div>
            </OutlineButton>

            {/* リリース */}
            <OutlineButton
              onClick={() => {
                onDelete(keep.id);
              }}
            >
              <div className="flex items-center gap-1 text-red-500">
                <Trash2 size={16} />
                <span>リリース</span>
              </div>
            </OutlineButton>
          </div>
        </div>
      </div>
    </Card>
  );
}
