// frontend/src/features/settings/components/SettingsForm.tsx

"use client";

import PrimaryButton from "@/components/ui/PrimaryButton";
import SelectInput from "@/components/ui/SelectInput";
import { useMemo, useState } from "react";

import type { KeepDurationHours, MeResponse } from "@/types/user";

type Props = {
  user: MeResponse;
  saving: boolean;
  message: string | null;
  onKeepDurationChangeAction: (hours: KeepDurationHours) => Promise<void>;
  onPasswordChangeAction: (password: string) => Promise<void>;
};

const KEEP_DURATION_OPTIONS: Array<{ label: string; value: string }> = [
  { label: "24時間", value: "24" },
  { label: "3日", value: "72" },
  { label: "8日", value: "192" },
  { label: "14日", value: "336" },
];

function toKeepDurationHours(v: string): KeepDurationHours {
  switch (v) {
    case "24":
      return 24;
    case "72":
      return 72;
    case "192":
      return 192;
    case "336":
      return 336;
    default:
      // ここに来たらUIか型が壊れてるので落として気づけるようにする
      throw new Error(`Invalid keep_duration_hours: ${v}`);
  }
}

export default function SettingsForm({
  user,
  saving,
  message,
  onKeepDurationChangeAction,
  onPasswordChangeAction,
}: Props) {
  // SelectInputはstring想定なので、stateもstringで持つ
  const initialDuration = useMemo(
    () => String(user.keep_duration_hours),
    [user.keep_duration_hours],
  );
  const [selectedDuration, setSelectedDuration] = useState<string>(initialDuration);

  const [newPassword, setNewPassword] = useState("");

  return (
    <div className="space-y-6">
      {message && <div className="text-sm text-green-600 font-medium">{message}</div>}

      {/* メール */}
      <div className="space-y-1">
        <label className="text-sm text-gray-500">メールアドレス</label>

        <div className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2 text-sm text-gray-800">
          {user.email}
        </div>

        <p className="text-xs text-gray-500">（変更はサポートにお問い合わせください）</p>
      </div>

      {/* キープ時間 */}
      <div className="space-y-2">
        <label className="text-sm text-gray-500">キープ時間</label>

        <SelectInput
          value={selectedDuration}
          onChange={(e) => setSelectedDuration(e.target.value)}
          options={KEEP_DURATION_OPTIONS}
        />

        <PrimaryButton
          disabled={saving}
          onClick={() => onKeepDurationChangeAction(toKeepDurationHours(selectedDuration))}
        >
          保存
        </PrimaryButton>
      </div>

      {/* パスワード変更 */}
      <div className="space-y-2">
        <label className="text-sm text-gray-500">新しいパスワード</label>
        <input
          type="password"
          className="w-full border p-2 rounded"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
        />

        <PrimaryButton onClick={() => onPasswordChangeAction(newPassword)} disabled={!newPassword}>
          パスワード変更
        </PrimaryButton>
      </div>
    </div>
  );
}
