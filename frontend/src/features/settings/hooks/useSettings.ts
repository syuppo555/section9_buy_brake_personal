// frontend/src/features/settings/hooks/useSettings.ts

import { waitForAuthReady } from "@/lib/firebase/client";
import { KeepDurationHours, MeResponse } from "@/types/user";
import { useEffect, useState } from "react";
import { changePassword, fetchMe, updateKeepDuration } from "../api";

export function useSettings() {
  const [user, setUser] = useState<MeResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  // 初期ロード
  useEffect(() => {
    async function load() {
      try {
        await waitForAuthReady();
        const data = await fetchMe();
        setUser(data);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  // キープ時間更新
  async function handleKeepDurationChange(hours: KeepDurationHours) {
    setSaving(true);
    try {
      await updateKeepDuration(hours);
      setUser((prev) => (prev ? { ...prev, keep_duration_hours: hours } : prev));
      setMessage("保存しました");
    } finally {
      setSaving(false);
    }
  }

  // パスワード変更
  async function handlePasswordChange(newPassword: string) {
    await changePassword(newPassword);
    setMessage("変更しました");
  }

  return {
    user,
    loading,
    saving,
    message,
    handleKeepDurationChange,
    handlePasswordChange,
  };
}
