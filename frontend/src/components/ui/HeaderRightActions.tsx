//frontend/src/components/ui/HeaderRightActions.tsx
"use client";

import LogoutButton from "@/components/ui/LogoutButton";
import SettingsButton from "@/components/ui/SettingsButton";

export default function HeaderRightActions() {
  return (
    <div className="flex items-center gap-2">
      <SettingsButton />
      <LogoutButton />
    </div>
  );
}
