// frontend/src/features/onboarding/assessment/api.ts 🍇
// /api/v1/assessments 呼び出し（Authorization 必須）
//
// ✅ 変更点
// - fetch直書きをやめて、共通API（src/lib/api.ts）経由にする
// - idToken文字列を受け取らず、AuthProviderの getIdToken を受け取る
// - 401のときは lib/api.ts 側で「トークン更新→1回だけ再送」できるようにする

import { apiPost } from "@/lib/api";

// バックエンド schema:
// - answers: List[int]（0/1が20個）
// - checklist_version: "v1"

export type AssessmentSubmitIn = {
  answers: number[]; // 0/1 の配列（20個）
  checklist_version: string; // "v1"
};

export type AssessmentResultOut = {
  score: number;
  level: "low" | "medium" | "high" | "critical";
  recommended_keep_duration_hours: number;
  selectable_keep_durations_hours: number[];
  keep_duration_hours: number;
};

export async function postAssessment(
  body: AssessmentSubmitIn,
  // ✅ AuthProvider の getIdToken をそのまま渡す（forceRefresh=true も使える形）
  getIdToken: (forceRefresh?: boolean) => Promise<string>,
): Promise<AssessmentResultOut> {
  return apiPost<AssessmentResultOut>("/api/v1/assessments", body, {
    // ✅ Authorization付与と401リトライは lib/api.ts 側に任せる
    auth: { getIdToken },
  });
}
