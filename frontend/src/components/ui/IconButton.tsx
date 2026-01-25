// components/ui/IconButton.tsx

/**
 * IconButton
 * ゴミ箱・ハート・時計などアイコン専用ボタン
 */
type Props = {
  children: React.ReactNode;

  // 危険操作（削除など）の色切り替え
  color?: "default" | "danger";
};

export default function IconButton({ children, color = "default" }: Props) {
  const colorClass = color === "danger" ? "text-red-500" : "text-purple-500";

  return (
    <button
      className={`
        flex items-center justify-center
        rounded-lg p-2
        ${colorClass}
        hover:bg-purple-50
      `}
    >
      {children}
    </button>
  );
}
