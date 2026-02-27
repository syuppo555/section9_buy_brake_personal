// frontend/src/app/(main)/settings/page.tsx

"use client";

import AppFrame from "@/components/ui/AppFrame";
import Card from "@/components/ui/Card";
import PageHeader from "@/components/ui/PageHeader";
import SettingsForm from "@/features/settings/components/SettingsForm";
import { useSettings } from "@/features/settings/hooks/useSettings";
import { useRouter } from "next/navigation";

export default function SettingsPage() {
  const router = useRouter();
  const { user, loading, saving, message, handleKeepDurationChange, handlePasswordChange } =
    useSettings();

  if (loading || !user) return <div>Loading...</div>;

  return (
    <AppFrame>
      <PageHeader title="設定" onBack={() => router.back()} />

      <div className="p-4">
        <Card>
          <SettingsForm
            user={user}
            saving={saving}
            message={message}
            onKeepDurationChangeAction={handleKeepDurationChange}
            onPasswordChangeAction={handlePasswordChange}
          />
        </Card>
      </div>
    </AppFrame>
  );
}
