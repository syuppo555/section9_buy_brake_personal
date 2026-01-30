// frontend/src/features/onboarding/api/users.ts
import { apiGet, apiPatch } from "@/lib/api";

export type Me = {
  id: string;
  firebase_uid: string;
  addiction_level: number | null;

  // 追加で保存する設定があるならここに足してOK
  // keep_duration_minutes?: number | null;
};

export type UpdateMePayload = {
  addiction_level?: number | null;
  // keep_duration_minutes?: number | null;
};

export async function getMe(idToken: string): Promise<Me> {
  return apiGet<Me>("/api/v1/users/me", {
    headers: { Authorization: `Bearer ${idToken}` },
    fetchOptions: { cache: "no-store" }, // onboarding は最新優先
  });
}

export async function patchMe(idToken: string, payload: UpdateMePayload): Promise<Me> {
  return apiPatch<Me>("/api/v1/users/me", payload, {
    headers: { Authorization: `Bearer ${idToken}` },
  });
}
