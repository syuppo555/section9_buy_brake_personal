// components/ui/BottomTabItem.tsx

/**
 * BottomTabItem
 * 下部タブの1アイテム分
 *  【設計方針】
 * - active 状態は画面（ルーティング）側で管理する
 * - このコンポーネントは見た目とクリックイベントのみ担当
 */
type Props = {
  icon: React.ReactNode; // タブのアイコン
  label: string; // タブのラベル
  active: boolean; // 現在アクティブかどうか
  onClick: () => void; // タブ押下時の処理（画面遷移など）
};

export default function BottomTabItem({ icon, label, active, onClick }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        flex flex-col items-center gap-0.5
        text-xs transition
        ${active ? "text-purple-600" : "text-gray-400 hover:text-purple-500"}
      `}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}
