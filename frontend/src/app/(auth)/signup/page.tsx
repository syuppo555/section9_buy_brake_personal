// frontend/src/app/(auth)/signup/page.tsx 🍇
"use client";

import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";

import AppFrame from "@/components/ui/AppFrame";
import Card from "@/components/ui/Card";
import OutlineButton from "@/components/ui/OutlineButton";
import PageHeader from "@/components/ui/PageHeader";
import PrimaryButton from "@/components/ui/PrimaryButton";
import SelectInput from "@/components/ui/SelectInput";
import TextInput from "@/components/ui/TextInput";

import { useAuth } from "@/auth/useAuth";
import { patchMe } from "@/features/onboarding/api/users";
import AssessmentResultSheet from "@/features/onboarding/modals/AssessmentResultModal";

import { AssessmentResultOut, postAssessment } from "@/features/onboarding/assessment/api";
import {
  ASSESSMENT_QUESTIONS,
  CHECKLIST_VERSION,
} from "@/features/onboarding/assessment/questions";

function toErrorMessage(err: unknown, fallback: string) {
  // ✅ 画面に出すエラー文字列を安全に作る
  if (err instanceof Error) return err.message;
  if (typeof err === "object" && err !== null && "message" in err) {
    const m = (err as { message?: unknown }).message;
    if (typeof m === "string") return m;
  }
  return fallback;
}

/**
 * ✅ バックが返す level（low/medium/high/critical）を日本語に変換する
 * ※ 想定外が来ても画面が壊れないように、そのまま表示する
 */
function levelToJapanese(level: string): string {
  switch (level) {
    case "low":
      return "軽度";
    case "medium":
      return "低度";
    case "high":
      return "中度";
    case "critical":
      return "高度";
    default:
      return level;
  }
}

/**
 * ✅ キープ時間の表示
 * - 24時間だけ「時間」で表示
 * - それ以外は「日数」で表示
 * ※ もし 24 で割れない値が来ても壊さない
 */
function formatKeepDurationForDisplay(hours: number): string {
  if (hours === 24) return "24時間";
  if (hours % 24 !== 0) return `${hours}時間`;
  const days = Math.floor(hours / 24);
  return `${days}日間`;
}

type AnswersMap = Record<string, boolean | null>;

export default function SignupPage() {
  const router = useRouter();
  const { signUpWithEmail, getIdToken } = useAuth();

  // 入力
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");

  // 表示状態
  const [step, setStep] = useState<"signup" | "assessment" | "done">("signup");

  // 送信状態
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // 結果
  const [result, setResult] = useState<AssessmentResultOut | null>(null);

  // ✅ 追加：ユーザーが選んだキープ時間（SelectInput は string を扱う）
  const [selectedKeepDurationHours, setSelectedKeepDurationHours] = useState<string>("");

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

      const payload: { answers: number[]; checklist_version: string } = {
        answers: answersArray,
        checklist_version: CHECKLIST_VERSION, // "v1"
      };

      // ✅ 変更点：
      // token をここで作らない。
      // postAssessment に getIdToken を渡して、共通API側で Bearer付与＆401時1回リトライする。
      const r = await postAssessment(payload, getIdToken);

      setResult(r);

      // ✅ 追加：プルダウン初期値は「現在の保留時間」を採用
      // なければ「推奨時間」を採用して画面が壊れないようにする
      const initialHours: number = r.keep_duration_hours ?? r.recommended_keep_duration_hours;
      setSelectedKeepDurationHours(String(initialHours));

      setStep("done");
    } catch (e: unknown) {
      setError(toErrorMessage(e, "依存症チェックの送信に失敗しました"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppFrame>
      <div className="flex flex-col h-screen overflow-hidden">
        {/* ヘッダー固定 */}
        <div className="shrink-0">
          <PageHeader title="新規登録" />
        </div>

        {/* フォーム固定 */}
        <div className="shrink-0 p-5 space-y-4">
          <Card>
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

              <PrimaryButton onClick={onSignup}>メールで新規登録 → 依存症チェックへ</PrimaryButton>

              <OutlineButton onClick={() => router.push("/login")}>ログインへ戻る</OutlineButton>
            </div>
          </Card>
        </div>

        {/* ここだけスクロール */}
        {step !== "signup" && (
          <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar px-5 pb-5">
            <Card>
              <div className="space-y-3">
                <div className="text-sm font-bold">セルフチェック（YES / NO）</div>

                {ASSESSMENT_QUESTIONS.map((q, idx) => {
                  const v = answers[q.id];
                  const selectedClass = "bg-purple-600 text-white border-purple-600";

                  return (
                    <div key={q.id} className="rounded-md border p-3">
                      <div className="text-sm">
                        {idx + 1}. {q.text}
                      </div>

                      <div className="mt-2 flex gap-2">
                        <OutlineButton
                          className={`flex-1 ${v === true ? selectedClass : ""}`}
                          onClick={() => setYesNo(q.id, true)}
                        >
                          YES
                        </OutlineButton>

                        <OutlineButton
                          className={`flex-1 ${v === false ? selectedClass : ""}`}
                          onClick={() => setYesNo(q.id, false)}
                        >
                          NO
                        </OutlineButton>
                      </div>
                    </div>
                  );
                })}

                <PrimaryButton onClick={onSubmitAssessment}>チェックを送信</PrimaryButton>
              </div>
            </Card>
          </div>
        )}
      </div>

      <AssessmentResultSheet open={!!result} onClose={() => setResult(null)}>
        {result && (
          <div className="space-y-2">
            <div>あなたの依存症度の傾向は 「{levelToJapanese(result.level)}」 です。</div>

            <div>
              推奨キープ時間：
              {formatKeepDurationForDisplay(result.recommended_keep_duration_hours)}
            </div>

            <SelectInput
              label="キープ時間を選んでください"
              value={selectedKeepDurationHours}
              options={result.selectable_keep_durations_hours.map((h) => ({
                value: String(h),
                label: formatKeepDurationForDisplay(h),
              }))}
              onChange={(e) => setSelectedKeepDurationHours(e.target.value)}
            />

            <PrimaryButton
              onClick={async () => {
                const idToken = await getIdToken();
                await patchMe(idToken, {
                  keep_duration_hours: Number(selectedKeepDurationHours),
                });
                router.replace("/products");
              }}
            >
              買い物スタート
            </PrimaryButton>
          </div>
        )}
      </AssessmentResultSheet>
    </AppFrame>
  );
}
