// frontend/src/features/settings/hooks/useSettings.ts

import { waitForAuthReady } from "@/lib/firebase/client";
import { KeepDurationHours, MeResponse } from "@/types/user";
import { useEffect, useState } from "react";
import { changePassword, fetchMe, updateKeepDuration } from "../api";

/**
 * 型安全なエラーメッセージ抽出
 */
function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return "予期せぬエラーが発生しました";
}
export function useSettings() {
  const [user, setUser] = useState<MeResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // success / error 両方扱えるように変更
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // 初期ロード
  useEffect(() => {
    async function load() {
      try {
        await waitForAuthReady();
        const data = await fetchMe();
        setUser(data);
      } catch (e: unknown) {
        setMessage({
          type: "error",
          text: getErrorMessage(e),
        });
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  // キープ時間更新
  async function handleKeepDurationChange(hours: KeepDurationHours) {
    setSaving(true);
    setMessage(null);
    try {
      await updateKeepDuration(hours);

      setUser((prev) => (prev ? { ...prev, keep_duration_hours: hours } : prev));

      setMessage({
        type: "success",
        text: "保存しました",
      });
    } catch (e: unknown) {
      setMessage({
        type: "error",
        text: getErrorMessage(e),
      });
    } finally {
      setSaving(false);
    }
  }

  // パスワード変更
  async function handlePasswordChange(newPassword: string): Promise<boolean> {
    setSaving(true);
    setMessage(null);

    try {
      await changePassword(newPassword);

      setMessage({
        type: "success",
        text: "パスワードを変更しました",
      });

      return true; // ← フォーム側で成功判定に使う
    } catch (e: unknown) {
      setMessage({
        type: "error",
        text: getErrorMessage(e),
      });

      return false;
    } finally {
      setSaving(false);
    }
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
