// frontend/src/app/(auth)/onboarding/page.tsx
"use client";

import { useOnboardingGate } from "@/features/onboarding/hooks/useOnboardingGate";

export default function Page() {
  const state = useOnboardingGate();

  // ここは一瞬表示されるだけ（replace で飛ぶ）
  if (state.status === "error") {
    return <p className="p-4 text-sm text-red-600">{state.message}</p>;
  }
  return <p className="p-4 text-sm">判定中...</p>;
}