// frontend/src/features/keep/components/KeepTimer.tsx
import { Clock } from "lucide-react";
import { useCountdown } from "../hooks/useCountdown";

type Props = {
  remainingSeconds: number;
  initialSeconds?: number; // 全体のキープ時間（秒）
};

/**
 * 残り時間の表示コンポーネント
 * - 期限前：紫寄りの色で「○時間○分」表示
 * - 残り1分未満：文言を「まもなく」に切り替え
 * - 下にプログレスバーを表示
 * - 期限後：何も表示しない（文言なし）
 */
export default function KeepTimer({
  remainingSeconds,
  initialSeconds = 24 * 60 * 60, //デフォルト：24時間
}: Props) {
  const seconds = useCountdown(remainingSeconds);

  // 期限後：表示しない
  if (seconds <= 0) {
    return null;
  }

  // プログレス計算（0〜100%）
  const progress = Math.max(0, Math.min(100, (seconds / initialSeconds) * 100));

  // 残り1分未満
  if (seconds < 60) {
    return (
      <div className="flex w-full flex-col gap-1">
        <span className="flex items-center gap-1 text-sm text-purple-600">
          <Clock size={14} />
          <span>まもなく</span>
        </span>

        <div className="h-1 w-full rounded-full bg-purple-100">
          <div
            className="h-1 rounded-full bg-purple-500 transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    );
  }

  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  return (
    <div className="flex w-full flex-col gap-1">
      <span className="flex items-center gap-1 text-sm text-purple-600">
        <Clock size={14} />
        残り {hours}時間 {minutes}分
      </span>

      {/* プログレスバー */}
      <div className="h-1 w-full rounded-full bg-purple-100">
        <div
          className="h-1 rounded-full bg-purple-500 transition-all"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
