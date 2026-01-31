// frontend/src/features/keep/hooks/useCountdown.ts
import { useEffect, useState } from "react";

/**
 * remaining_seconds を元にカウントダウンする hook
 * - 表示専用
 * - 0 未満にはしない
 */
export function useCountdown(initialSeconds: number) {
  const [seconds, setSeconds] = useState(initialSeconds);

  useEffect(() => {
    setSeconds(initialSeconds);
  }, [initialSeconds]);

  useEffect(() => {
    if (seconds <= 0) return;

    const timer = setInterval(() => {
      setSeconds((prev) => Math.max(prev - 1, 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [seconds]);

  return seconds;
}
