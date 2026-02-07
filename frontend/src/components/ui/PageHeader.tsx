// components/ui/PageHeader.tsx

/**
 * PageHeader
 * 各ページの上部に表示するグラデーションヘッダー
 */
type Props = {
  // 画面タイトル
  title: string;

  // 右上に置くボタンやアイコン（任意）
  // 例：設定ボタン、＋ボタンなど
  rightSlot?: React.ReactNode;
};

export default function PageHeader({ title, rightSlot }: Props) {
  return (
    <header className="px-4 pt-6 pb-4 bg-gradient-to-r from-purple-500 to-blue-500 text-white">
      <div className="flex items-center justify-between">
        {/* ページタイトル */}
        <h1 className="text-lg font-semibold">{title}</h1>

        {/* 右上のアイコンなど（あれば表示） */}
        {rightSlot}
      </div>
    </header>
  );
}
