// frontend/src/features/onboarding/assessment/api.ts 🍇
// /api/v1/assessments 呼び出し（Authorization 必須）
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
  idToken: string,
  body: AssessmentSubmitIn,
): Promise<AssessmentResultOut> {
  const res = await fetch("/api/v1/assessments", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      // backend/app/api/v1/endpoints/assessments.py が Depends(get_current_user) を使うため必須
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    throw new Error(`assessments post failed: ${res.status}`);
  }

  return (await res.json()) as AssessmentResultOut;
}
