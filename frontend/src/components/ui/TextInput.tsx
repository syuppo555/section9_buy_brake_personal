// components/ui/TextInput.tsx

/**
 * TextInput
 * テキスト・パスワードなどの入力欄
 */
type Props = {
  // 入力欄の上に表示するラベル
  label?: string;

  // プレースホルダー（薄い説明文）
  placeholder?: string;

  // input type（text / password / email など）
  type?: string;
};

export default function TextInput({ label, placeholder, type = "text" }: Props) {
  return (
    <div className="space-y-1">
      {/* ラベルがある場合のみ表示 */}
      {label && <label className="text-sm text-gray-700">{label}</label>}

      <input
        type={type}
        placeholder={placeholder}
        className="w-full rounded-xl border border-purple-200 px-4 py-2 text-sm focus:outline-none focus:border-purple-400"
      />
    </div>
  );
}
