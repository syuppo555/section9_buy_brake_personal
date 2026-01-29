// components/ui/IconButton.tsx

/**
 * IconButton
 * ゴミ箱・ハート・時計などアイコン専用ボタン
 * 【設計方針】
 * - 見た目は共通化
 * - 実際の処理は画面側で制御する
 */
type Props = {
  children: React.ReactNode; // 表示するアイコン（ReactNode）
  onClick?: () => void; // クリック時の処理
  disabled?: boolean; // 押下不可状態
  color?: "default" | "danger"; // 危険操作（削除など）の色切り替え
};

export default function IconButton({
  children,
  onClick,
  disabled = false,
  color = "default",
}: Props) {
  const colorClass =
    color === "danger" ? "text-red-500 hover:bg-red-50" : "text-purple-500 hover:bg-purple-50";

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`
        flex items-center justify-center
        rounded-lg p-2 transition
        ${colorClass}
        ${disabled ? "opacity-40 cursor-not-allowed" : "active:scale-95"}
      `}
    >
      {children}
    </button>
  );
}
