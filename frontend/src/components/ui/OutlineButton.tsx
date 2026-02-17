// frontend/src/components/ui/OutlineButton.tsx

import React from "react";

/**
 * OutlineButton
 * 「戻る」「キャンセル」など補助的なボタン
 * 【設計方針】
 * - 押下可否（disabled）は画面側で制御する
 * - ボタン自身は見た目とクリックイベントのみ担当
 *
 * 【修正メモ】🍇
 * - className の連結はテンプレ文字列内のコメントが混ざると効かない可能性があるため、
 *   配列結合（join）で確実に反映する。
 * - 既存の w-full 固定は維持しつつ、YES/NOなど横並び用途のために fullWidth を追加する。
 */
type Props = {
  children: React.ReactNode; // ボタン内に表示する内容
  onClick?: () => void; // クリック時の処理
  disabled?: boolean; // 押下不可状態（送信中など）
  className?: string; // 外部からスタイルを渡せるようにする
  fullWidth?: boolean; // ★追加：w-full を外したい時に false を渡す（デフォルトtrue）
};

export default function OutlineButton({
  children,
  onClick,
  disabled = false,
  className = "",
  fullWidth = true,
}: Props) {
  // ✅ ここでクラスを確実に結合する（Tailwindが効く形）
  const baseClass =
    "rounded-xl py-2 font-semibold border border-purple-300 text-purple-600 transition";
  const widthClass = fullWidth ? "w-full" : "";
  const stateClass = disabled
    ? "opacity-50 cursor-not-allowed"
    : "active:scale-95 hover:bg-purple-50";

  const mergedClassName = [widthClass, baseClass, stateClass, className].filter(Boolean).join(" ");

  return (
    <button type="button" onClick={onClick} disabled={disabled} className={mergedClassName}>
      {children}
    </button>
  );
}
