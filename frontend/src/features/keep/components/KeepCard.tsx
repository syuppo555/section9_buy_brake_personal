// frontend/src/features/keep/components/KeepCard.tsx
import Image from "next/image";
import { useRouter } from "next/navigation";

import Card from "@/components/ui/Card";
import { PRODUCT_NAME_MAX_LENGTH } from "@/constants/ui";
import { truncateText } from "@/lib/text";
import { ShoppingBag, Trash2 } from "lucide-react";
import { Keep } from "../hooks/useKeeps";
import KeepTimer from "./KeepTimer";

type Props = {
  keep: Keep;
  onDelete: (id: string) => Promise<void> | void;
};

/**
 * キープ1件分のカード表示
 *
 * 設計方針：
 * - KeepCard は「判断しない」
 * - API呼び出しは confirm / encourage 側で行う
 * - ここでは画面遷移のみを担当する
 */
export function KeepCard({ keep, onDelete }: Props) {
  const router = useRouter();

  // ① 期限後判定（MVP）
  const isAfterKeepUntil = keep.remaining_seconds <= 0;

  /**
   * 🛒 購入する
   * → confirm モーダルへ
   */
  const handlePurchaseClick = () => {
    router.push(`/keeps?modal=confirm&keepId=${keep.id}`);
  };

  /**
   * 🗑 リリース
   * → encourage モーダルへ
   *
   * NOTE:
   * - リリース後は keep が一覧から消える可能性があるため、
   *   encourage 側は URL の keepId を唯一のソースとして表示できるようにする。
   */
  const handleReleaseClick = async () => {
    await onDelete(keep.id);

    const params = new URLSearchParams({
      modal: "encourage",
      keepId: keep.id,
      priceYen: String(keep.price_yen),
    });

    router.push(`/keeps?${params.toString()}`);
  };

  return (
    <Card>
      <div className="flex gap-3">
        {/* 画像 */}
        <Image
          src={keep.product_image_url ?? "/placeholder.png"}
          alt={keep.product_name ?? "商品画像"}
          width={80}
          height={80}
          className="h-20 w-20 rounded-md object-cover"
        />

        {/* 商品情報 */}
        <div className="ml-auto flex flex-col gap-1">
          <span className="text-xs text-gray-500">キープ中</span>

          {/* 商品名（表示用に文字数制限） */}
          <span className="text-base font-semibold" title={keep.product_name ?? ""}>
            {truncateText(keep.product_name ?? "", PRODUCT_NAME_MAX_LENGTH)}
          </span>

          <span className="text-sm text-gray-700">¥{keep.price_yen.toLocaleString()}</span>

          {/* タイマー（期限後は 0 表示になる想定） */}
          <KeepTimer remainingSeconds={keep.remaining_seconds} />

          {/* ボタン群 */}
          <div className="mt-3 flex gap-3">
            {/* 購入する */}
            {keep.status === "keeping" && (
              <button
                onClick={handlePurchaseClick}
                disabled={!isAfterKeepUntil}
                className={`
                  flex-1
                  flex items-center justify-center gap-2
                  px-4 py-3
                  rounded-lg
                  text-sm font-semibold
                  transition
                  ${
                    isAfterKeepUntil
                      ? "bg-blue-600 text-white hover:bg-blue-700"
                      : "bg-gray-300 text-white cursor-not-allowed"
                  }
                `}
              >
                <ShoppingBag size={16} />
                購入する
              </button>
            )}

            {/* リリース */}
            <button
              onClick={handleReleaseClick}
              className="
                flex-1
                flex items-center justify-center gap-2
                px-4 py-3
                rounded-lg
                text-sm font-semibold
                bg-purple-600 text-white
                hover:bg-purple-700
                shadow-sm
              "
            >
              <Trash2 size={16} />
              リリース
            </button>
          </div>
        </div>
      </div>
    </Card>
  );
}
