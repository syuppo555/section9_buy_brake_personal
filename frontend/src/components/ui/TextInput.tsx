// components/ui/TextInput.tsx

import React from "react";

/**
 * TextInput
 * テキスト・パスワードなどの入力欄
 * 【設計方針】
 * - このコンポーネントは「制御コンポーネント」
 * - 入力値（value）は画面側（React state）で管理する
 * - TextInput 自体は見た目とイベント伝搬のみを担当する
 */
type Props = {
  label?: string; // 入力欄の上に表示するラベル
  placeholder?: string; // プレースホルダー（薄い説明文）
  type?: string; // input type（text / password / email など）
  value: string; // 現在の入力値（React 側で管理する state）
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; // 入力内容が変わった時に呼ばれる関数 // e.target.value を使って state を更新する

  // ✅ 追加：Enter検索などをしたい画面のため（既存互換を壊さないため任意）
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;

  // ✅ 追加：入力欄の右側に置くボタンやアイコン（例：✖️でクリア）
  rightSlot?: React.ReactNode;
};

export default function TextInput({
  label,
  placeholder,
  type = "text",
  value,
  onChange,
  onKeyDown,
  rightSlot,
}: Props) {
  return (
    <div className="space-y-1">
      {/* ラベルがある場合のみ表示 */}
      {label && <label className="text-sm text-gray-700">{label}</label>}

      {/* ✅ input の右側に要素を置けるように relative で包む */}
      <div className="relative">
        {/* 制御コンポーネントとして value / onChange を受け取る */}
        <input
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          onKeyDown={onKeyDown}
          // ✅ rightSlot がある時は右側に余白を足して、文字と被らないようにする
          className={`w-full rounded-xl border border-purple-200 px-4 py-2 text-sm focus:outline-none focus:border-purple-400 ${
            rightSlot ? "pr-10" : ""
          }`}
        />

        {/* ✅ 右側スロット（ある時だけ表示） */}
        {rightSlot ? (
          <div className="absolute inset-y-0 right-2 flex items-center">{rightSlot}</div>
        ) : null}
      </div>
    </div>
  );
}
