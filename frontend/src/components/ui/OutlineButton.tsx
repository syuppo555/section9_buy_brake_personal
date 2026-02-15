// components/ui/OutlineButton.tsx

/**
 * OutlineButton
 * 「戻る」「キャンセル」など補助的なボタン
 * 【設計方針】
 * - 押下可否（disabled）は画面側で制御する
 * - ボタン自身は見た目とクリックイベントのみ担当
 */
type Props = {
  children: React.ReactNode; // ボタン内に表示する内容
  onClick?: () => void; // クリック時の処理
  disabled?: boolean; // 押下不可状態（送信中など）
  className?: string; // ★追加：外部からスタイルを渡せるようにする
};

export default function OutlineButton({
  children,
  onClick,
  disabled = false,
  className = "",
}: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`
        w-full rounded-xl py-2 font-semibold
        border border-purple-300 text-purple-600
        transition
        ${disabled ? "opacity-50 cursor-not-allowed" : "active:scale-95 hover:bg-purple-50"}
        ${className}  // ★ここで上書きを許可
      `}
    >
      {children}
    </button>
  );
}
