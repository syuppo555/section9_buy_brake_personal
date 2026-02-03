// frontend/src/features/onboarding/api/users.ts
import { apiGet, apiPatch } from "@/lib/api";

export type Me = {
  id: string;
  firebase_uid: string;
  email?: string | null;
  addiction_level: number | null;
  keep_duration_hours?: number | null;
  recommended_keep_duration_hours?: number | null;
  plan_status?: "free" | "paid";
};

export type MePatchIn = {
  keep_duration_hours?: number | null;
};

export async function getMe(idToken: string): Promise<Me> {
  return apiGet<Me>("/api/v1/users/me", {
    headers: { Authorization: `Bearer ${idToken}` },
    cache: "no-store",
  });
}

export async function patchMe(idToken: string, body: MePatchIn): Promise<Me> {
  return apiPatch<MePatchIn, Me>("/api/v1/users/me", body, {
    headers: { Authorization: `Bearer ${idToken}` },
  });
}
