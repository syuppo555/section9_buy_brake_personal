// components/ui/PrimaryButton.tsx

/**
 * PrimaryButton
 * アプリ内で一番よく使う「決定」ボタン
 */
type Props = {
  children: React.ReactNode;
  // クリック時の処理（省略可）
  onClick?: () => void;
};

export default function PrimaryButton({ children, onClick }: Props) {
  return (
    <button
      onClick={onClick}
      className="w-full rounded-xl py-2 bg-gradient-to-r from-purple-500 to-blue-500 text-white font-semibold active:scale-95 transition /*押したときに少し縮む */"
    >
      {children}
    </button>
  );
}
