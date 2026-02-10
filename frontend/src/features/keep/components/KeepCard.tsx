// frontend/src/features/keep/components/KeepCard.tsx
import Card from "@/components/ui/Card";
import OutlineButton from "@/components/ui/OutlineButton";
import { PRODUCT_NAME_MAX_LENGTH } from "@/constants/ui";
import { truncateText } from "@/lib/text";
import { ShoppingBag, Trash2 } from "lucide-react";
import { postPurchaseIntent, postRedirected } from "../api";
import { Keep } from "../hooks/useKeeps";
import KeepTimer from "./KeepTimer";

type Props = {
  keep: Keep;
  onDelete: (id: string) => void;
  onPurchaseIntentSuccess: (id: string) => void;
};

/**
 * 403 LockedResponse から表示用メッセージを取り出す
 * - 対象外のエラーは null を返す
 */
function extractLockedMessage(err: unknown): string | null {
  if (!(err instanceof Error)) return null;
  if (!("status" in err)) return null;

  const e = err as Error & { status: number; body?: unknown };

  if (e.status !== 403) return null;
  if (!e.body || typeof e.body !== "object") return null;

  if ("message" in e.body && typeof (e.body as { message?: unknown }).message === "string") {
    return (e.body as { message: string }).message;
  }

  return "ロックされています";
}

/**
 * キープ1件分のカード表示
 * - 共通UI: Card を使用
 * - 購入ボタンは常に表示
 *   - 期限前：disabled（見た目のみ・クリック不可）
 *   - 期限後：クリック可能
 */

export function KeepCard({ keep, onDelete, onPurchaseIntentSuccess }: Props) {
  // ① 期限後判定（MVP）
  const isAfterKeepUntil = keep.remaining_seconds <= 0;

  // ② 購入意思表明
  const handlePurchaseIntent = async () => {
    try {
      await postPurchaseIntent(keep.id);

      onPurchaseIntentSuccess(keep.id);

      alert("購入ページへ進めます"); //MVP
    } catch (err) {
      const lockedMessage = extractLockedMessage(err);
      if (lockedMessage) {
        alert(lockedMessage);
        return;
      }

      alert("エラーが発生しました");
    }
  };

  // ③ 外部EC遷移（redirected）
  const handleRedirect = async () => {
    if (keep.status !== "purchase_intent") return;
    if (!keep.product_url) return;

    // ✅ ポップアップブロック対策：ユーザー操作と同期して先にタブを開く
    const newWindow = window.open(keep.product_url, "_blank", "noopener,noreferrer");

    // 古いブラウザ向けの安全対策（念のため）
    if (newWindow) {
      newWindow.opener = null;
    }

    if (!newWindow) {
      alert("ポップアップがブロックされました。ブラウザ設定をご確認ください。");
      return;
    }

    try {
      // ✅ ログ送信はベストエフォート（UXは止めない）
      await postRedirected(keep.id);
    } catch (e) {
      console.error("postRedirected failed", e);
    }
  };

  return (
    <Card>
      <div className="flex gap-3">
        {/* 画像 */}
        <img
          src={keep.product_image_url || "/placeholder.png"}
          alt={keep.product_name || "商品画像"}
          className="h-20 w-20 rounded-md object-cover"
          loading="lazy"
          decoding="async"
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
            {/* 購入意思表示 */}
            {keep.status === "keeping" && (
              <OutlineButton onClick={handlePurchaseIntent} disabled={!isAfterKeepUntil}>
                <div className="flex items-center gap-1 whitespace-nowrap text-purple-600">
                  <ShoppingBag size={16} />
                  <span>購入する</span>
                </div>
              </OutlineButton>
            )}

            {/* Note: 現在は purchase_intent 後に直接「ECサイトへ進む」ボタンを表示しているが、将来的にはここで LLM 確認モーダル（/api/v1/llm/confirm）を挟む想定。 */}
            {/* ECへ進む（purchase_intent 後のみ） */}
            {keep.status === "purchase_intent" && (
              <OutlineButton onClick={handleRedirect} aria-label="外部ECサイトを別タブで開きます">
                <div className="flex items-center gap-1 whitespace-nowrap text-purple-600">
                  <ShoppingBag size={16} />
                  <span>サイトへ進む</span>
                </div>
              </OutlineButton>
            )}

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
