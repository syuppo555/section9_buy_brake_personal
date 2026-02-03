// frontend/src/features/keep/components/KeepTimer.tsx
import { useCountdown } from "../hooks/useCountdown";

type Props = {
  remainingSeconds: number;
};

/**
 * 残り時間の表示コンポーネント
 */
export default function KeepTimer({ remainingSeconds }: Props) {
  const seconds = useCountdown(remainingSeconds);

  if (seconds <= 0) {
    return <span className="text-sm text-red-500">期限切れ</span>;
  }

  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;

  return (
    <span className="text-sm text-gray-600">
      残り {minutes}:{secs.toString().padStart(2, "0")}
    </span>
  );
}
