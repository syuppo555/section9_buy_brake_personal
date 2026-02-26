//frontend/src/components/ui/SettingsButton.tsx
"use client";

import HeaderIconButton from "@/components/ui/HeaderIconButton";
import { Settings } from "lucide-react";
import { useRouter } from "next/navigation";

export default function SettingsButton() {
  const router = useRouter();

  return (
    <HeaderIconButton onClick={() => router.push("/settings")} ariaLabel="設定">
      <Settings size={18} className="text-white" />
    </HeaderIconButton>
  );
}
