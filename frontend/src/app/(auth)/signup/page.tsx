// frontend/src/app/(auth)/signup/page.tsx 🍇
"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import AppFrame from "@/components/ui/AppFrame";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";
import TextInput from "@/components/ui/TextInput";
import PrimaryButton from "@/components/ui/PrimaryButton";
import OutlineButton from "@/components/ui/OutlineButton";

import { useAuth } from "@/auth/useAuth";

import {
  ASSESSMENT_QUESTIONS,
  CHECKLIST_VERSION,
} from "@/features/onboarding/assessment/questions";
import { postAssessment, AssessmentResultOut } from "@/features/onboarding/assessment/api";

function toErrorMessage(err: unknown, fallback: string) {
  // ✅ 画面に出すエラー文字列を安全に作る
  if (err instanceof Error) return err.message;
  if (typeof err === "object" && err !== null && "message" in err) {
    const m = (err as { message?: unknown }).message;
    if (typeof m === "string") return m;
  }
  return fallback;
}

type AnswersMap = Record<string, boolean | null>;

export default function SignupPage() {
  const router = useRouter();
  const { signUpWithEmail, getIdToken } = useAuth();

  // 入力
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // 表示状態
  const [step, setStep] = useState<"signup" | "assessment" | "done">("signup");

  // 送信状態
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 結果
  const [result, setResult] = useState<AssessmentResultOut | null>(null);

  // 質問回答（YES/NO）
  const initialAnswers = useMemo<AnswersMap>(() => {
    const m: AnswersMap = {};
    for (const q of ASSESSMENT_QUESTIONS) m[q.id] = null;
    return m;
  }, []);
  const [answers, setAnswers] = useState<AnswersMap>(initialAnswers);

  // スクロール先
  const assessmentRef = useRef<HTMLDivElement | null>(null);

  const canSubmitSignup = !loading && email.trim().length > 0 && password.length >= 6;
  const allAnswered = ASSESSMENT_QUESTIONS.every((q) => answers[q.id] !== null);

  const scrollToAssessment = () => {
    // ✅ 画面が切り替わったあとに動かす
    setTimeout(() => {
      assessmentRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 0);
  };

  const onSignup = async () => {
    if (loading) return;
    setError(null);

    if (!canSubmitSignup) {
      setError("メールアドレスとパスワード（6文字以上）を入力してください。");
      return;
    }

    setLoading(true);
    try {
      // ✅ Firebase 新規登録（成功するとログイン状態になる）
      await signUpWithEmail(email.trim(), password);

      // ✅ 同じ画面で依存症チェックへ
      setStep("assessment");
      scrollToAssessment();
    } catch (e: unknown) {
      setError(toErrorMessage(e, "新規登録に失敗しました"));
    } finally {
      setLoading(false);
    }
  };

  const setYesNo = (questionId: string, value: boolean) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const onSubmitAssessment = async () => {
    if (loading) return;
    setError(null);

    if (!allAnswered) {
      setError("まだYES/NOを選んでいない項目があります。");
      return;
    }

    setLoading(true);
    try {
      // ✅ バックが欲しい形：0/1 の配列（質問の順番通り、20個）
      const answersArray: number[] = ASSESSMENT_QUESTIONS.map((q) => {
        const v = answers[q.id];
        return v ? 1 : 0; // YES=1 / NO=0
      });

      const payload = {
        answers: answersArray,
        checklist_version: CHECKLIST_VERSION, // "v1"
      };

      // ✅ 変更点：
      // token をここで作らない。
      // postAssessment に getIdToken を渡して、共通API側で Bearer付与＆401時1回リトライする。
      const r = await postAssessment(payload, getIdToken);

      setResult(r);
      setStep("done");
    } catch (e: unknown) {
      setError(toErrorMessage(e, "依存症チェックの送信に失敗しました"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppFrame>
      {/* ★ここがスマホ枠になる */}
      <PageHeader title="新規登録" />

      <div className="p-5 space-y-4">
        {/* Step1: 新規登録 */}
        <Card>
          <fieldset disabled={loading} className={loading ? "opacity-60" : ""}>
            <div className="space-y-3">
              <TextInput
                label="メールアドレス"
                type="email"
                placeholder="mail@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              <TextInput
                label="パスワード"
                type="password"
                placeholder="6文字以上"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              {error && <p className="text-sm text-red-600">{error}</p>}

              <PrimaryButton onClick={onSignup}>
                {loading ? "処理中..." : "メールで新規登録 → 依存症チェックへ"}
              </PrimaryButton>

              <OutlineButton onClick={() => router.push("/login")}>ログインへ戻る</OutlineButton>

              {!canSubmitSignup && !loading && (
                <p className="text-xs text-gray-500">
                  メールアドレスとパスワード（6文字以上）を入力してください。
                </p>
              )}
            </div>
          </fieldset>
        </Card>

        {/* ここがスクロール先 */}
        <div ref={assessmentRef} />

        {/* Step2: 依存症チェック */}
        {step !== "signup" && (
          <Card>
            <fieldset disabled={loading} className={loading ? "opacity-60" : ""}>
              <div className="space-y-3">
                <div className="text-sm font-bold">セルフチェック（YES / NO）</div>

                {ASSESSMENT_QUESTIONS.map((q, idx) => {
                  const v = answers[q.id];
                  const yesSelected = v === true;
                  const noSelected = v === false;

                  // ✅ 選択中だけ色を変える（未選択はそのまま）
                  const selectedClass = "bg-purple-600 text-white border-purple-600";

                  return (
                    <div key={q.id} className="rounded-md border p-3">
                      <div className="text-sm">
                        {idx + 1}. {q.text}
                      </div>

                      <div className="mt-2 flex gap-2">
                        <OutlineButton
                          fullWidth={false}
                          onClick={() => setYesNo(q.id, true)}
                          className={`flex-1 ${yesSelected ? selectedClass : ""}`}
                        >
                          YES
                        </OutlineButton>

                        <OutlineButton
                          fullWidth={false}
                          onClick={() => setYesNo(q.id, false)}
                          className={`flex-1 ${noSelected ? selectedClass : ""}`}
                        >
                          NO
                        </OutlineButton>
                      </div>
                    </div>
                  );
                })}

                <PrimaryButton onClick={onSubmitAssessment}>
                  {loading ? "送信中..." : "チェックを送信"}
                </PrimaryButton>

                {/* Step3: 結果表示 */}
                {result && (
                  <div className="rounded-md border p-3 text-sm space-y-1">
                    <div>スコア：{result.score}</div>
                    <div>レベル：{result.level}</div>
                    <div>
                      おすすめ保留時間：
                      {result.recommended_keep_duration_hours}時間
                    </div>
                    <div>現在の保留時間：{result.keep_duration_hours}時間</div>
                    <div>
                      選べる保留時間：
                      {result.selectable_keep_durations_hours.join(", ")}時間
                    </div>

                    <PrimaryButton onClick={() => router.replace("/onboarding")}>
                      次へ
                    </PrimaryButton>
                  </div>
                )}
              </div>
            </fieldset>
          </Card>
        )}
      </div>
    </AppFrame>
  );
}
