// components/ui/PrimaryButton.tsx

/**
 * PrimaryButton
 * アプリ内で一番よく使う「決定」ボタン
 */
type Props = {
  children: React.ReactNode;
  // クリック時の処理（省略可）
  onClick?: () => void;

  // 外から操作可能にする
  disabled?: boolean;
};

export default function PrimaryButton({ children, onClick, disabled = false }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`
        w-full rounded-xl py-2 font-semibold
        bg-gradient-to-r from-purple-500 to-blue-500
        text-white transition
        ${disabled ? "opacity-50 cursor-not-allowed" : "active:scale-95"}
      `}
    >
      {children}
    </button>
  );
}
