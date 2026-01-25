// components/ui/AppFrame.tsx
import { ReactNode } from "react";

export default function AppFrame({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div
        className="
            h-[852px] w-[393px]
            rounded-[32px]
            overflow-hidden
            bg-gradient-to-b from-purple-100 to-blue-100
            shadow-2xl
            "
      >
        {children}
      </div>
    </div>
  );
}
