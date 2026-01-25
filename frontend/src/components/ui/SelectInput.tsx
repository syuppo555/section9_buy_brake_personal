// components/ui/SelectInput.tsx

/**
 * SelectInput
 * プルダウン選択用コンポーネント
 */

type Option = {
  label: string; // 表示用テキスト
  value: string; // 実際の値
};

type Props = {
  label?: string;
  options: Option[];
};

export default function SelectInput({ label, options }: Props) {
  return (
    <div className="space-y-1">
      {label && <label className="text-sm text-gray-700">{label}</label>}

      <select
        className="
          w-full rounded-xl border border-purple-200
          px-4 py-2 text-sm bg-white
        "
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}
