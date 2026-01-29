// components/ui/SelectInput.tsx

/**
 * SelectInput
 * プルダウン選択用コンポーネント
 * 設計方針】
 * - このコンポーネントは「制御コンポーネント」
 * - 選択された値（value）は画面側（React state）で管理する
 * - SelectInput 自体は見た目とイベント伝搬のみを担当する
 */

type Option = {
  label: string; // 画面に表示するラベル
  value: string; // 実際に扱う値（APIに送る値など）
};

type Props = {
  label?: string; // 入力欄の上に表示するラベル
  value: string; // 現在選択されている値（React 側で管理する state）
  options: Option[]; // 選択肢一覧
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void; // 選択内容が変わった時に呼ばれる関数 // e.target.value を使って state を更新する
};

export default function SelectInput({ label, value, options, onChange }: Props) {
  return (
    <div className="space-y-1">
      {label && <label className="text-sm text-gray-700">{label}</label>}

      {/* 制御コンポーネントとして value / onChange を受け取る */}
      <select
        value={value}
        onChange={onChange}
        className="
          w-full rounded-xl border border-purple-200
          px-4 py-2 text-sm bg-white
        "
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
