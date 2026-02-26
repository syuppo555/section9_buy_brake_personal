//frontend/src/features/settings/api.ts

import { apiGet, apiPatch } from "@/lib/api";
import { MeResponse } from "@/types/user";
import { getAuth, updatePassword } from "firebase/auth";

// ====== Backend API ======

export async function fetchMe(): Promise<MeResponse> {
  return apiGet("/api/v1/users/me");
}

export async function updateKeepDuration(hours: number) {
  return apiPatch("/api/v1/users/me", {
    keep_duration_hours: hours,
  });
}

// ====== Firebase ======

export async function changePassword(newPassword: string) {
  const auth = getAuth();

  if (!auth.currentUser) {
    throw new Error("ログインしていません");
  }

  await updatePassword(auth.currentUser, newPassword);
}
