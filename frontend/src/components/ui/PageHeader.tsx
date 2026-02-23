// frontend/src/components/ui/PageHeader.tsx
import React from "react";

/**
 * PageHeader
 * 各ページの上部に表示するグラデーションヘッダー
 */
type Props = {
  // 画面タイトル（今まで通り）
  title: string;

  // ✅ 追加：戻るボタンを押した時の動き（渡された時だけ戻るボタンを表示）
  onBack?: () => void;

  // 右上に置くボタンやアイコン（任意）
  rightSlot?: React.ReactNode;
};

export default function PageHeader({ title, onBack, rightSlot }: Props) {
  return (
    <header className="px-4 pt-[calc(env(safe-area-inset-top)+1.5rem)] pb-4 bg-gradient-to-r from-purple-500 to-blue-500 text-white">
      <div className="flex items-center justify-between">
        {/* ✅ 左：戻るボタン（onBack がある時だけ表示）＋タイトル（左のまま） */}
        <div className="flex items-center gap-3">
          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              className="px-3 py-1 rounded-full bg-white/20 hover:bg-white/30 active:scale-95 transition text-sm font-semibold"
              aria-label="戻る"
            >
              ← 戻る
            </button>
          ) : null}

          {/* ページタイトル（今まで通り左） */}
          <h1 className="text-lg font-semibold">{title}</h1>
        </div>

        {/* 右上のアイコンなど（あれば表示） */}
        {rightSlot}
      </div>
    </header>
  );
}
