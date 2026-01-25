// components/ui/OutlineButton.tsx

/**
 * OutlineButton
 * 「戻る」「キャンセル」など補助的なボタン
 */
type Props = {
  children: React.ReactNode;
  onClick?: () => void;
};

export default function OutlineButton({ children, onClick }: Props) {
  return (
    <button
      onClick={onClick}
      className="w-full rounded-xl py-2 border border-purple-300 text-purple-600 font-semibold active:scale-95 transition"
    >
      {children}
    </button>
  );
}
