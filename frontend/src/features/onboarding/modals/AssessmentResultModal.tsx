//frontend/src/features/onboarding/modals/AssessmentResultModal.tsx
"use client";

import { ReactNode } from "react";

export default function AssessmentResultSheet({
  open,
  onClose,
  children,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  if (!open) return null;

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center">
      {/* 背景 */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      {/* シート本体 */}
      <div
        className="
          relative
          w-full
          max-w-md
          mx-4
          rounded-3xl
          bg-white
          p-6
          shadow-2xl
          animate-slide-up
        "
      >
        {children}
      </div>
    </div>
  );
}
