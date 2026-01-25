// components/ui/BottomTabItem.tsx

/**
 * BottomTabItem
 * 下部タブの1アイテム分
 */
type Props = {
  icon: React.ReactNode;
  label: string;

  // 現在選択中かどうか
  active?: boolean;
};

export default function BottomTabItem({ icon, label, active = false }: Props) {
  return (
    <div
      className={`
        flex flex-col items-center text-xs
        ${active ? "text-purple-600" : "text-gray-400"}
      `}
    >
      {icon}
      <span>{label}</span>
    </div>
  );
}
