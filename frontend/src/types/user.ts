//frontend/src/types/user.ts
export type AddictionLevel = 1 | 2 | 3;

export type KeepDurationHours = 24 | 72 | 192 | 336;

export type PlanStatus = "free" | "paid";

export interface MeResponse {
  id: string;
  firebase_uid: string;
  email: string;
  addiction_level: AddictionLevel;
  keep_duration_hours: KeepDurationHours;
  recommended_keep_duration_hours: KeepDurationHours;
  plan_status: PlanStatus;
  created_at?: string;
  updated_at?: string;
}
