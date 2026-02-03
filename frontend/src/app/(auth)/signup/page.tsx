// frontend/src/app/(auth)/signup/page.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";
import TextInput from "@/components/ui/TextInput";
import PrimaryButton from "@/components/ui/PrimaryButton";
import OutlineButton from "@/components/ui/OutlineButton";

import { useAuth } from "@/auth/useAuth";

function toErrorMessage(err: unknown, fallback: string) {
  if (err instanceof Error) return err.message;
  if (typeof err === "object" && err !== null && "message" in err) {
    const m = (err as { message?: unknown }).message;
    if (typeof m === "string") return m;
  }
  return fallback;
}

export default function SignupPage() {
  const router = useRouter();

  // ここはあなたの useAuth の関数名に合わせてください
  // 例: signUpWithEmail / signUp / createUser など
  const { signUpWithEmail } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSignup = async () => {
    if (loading) return;
    setError(null);
    setLoading(true);
    try {
      await signUpWithEmail(email.trim(), password);
      router.replace("/onboarding");
    } catch (e: unknown) {
      setError(toErrorMessage(e, "新規登録に失敗しました"));
    } finally {
      setLoading(false);
    }
  };

  const canSubmit = !loading && email.trim().length > 0 && password.length >= 6;

  return (
    <div className="h-full">
      <PageHeader title="新規登録" />

      <div className="p-5 space-y-4">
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
                {loading ? "処理中..." : "メールで新規登録"}
              </PrimaryButton>

              <OutlineButton onClick={() => router.push("/login")}>ログインへ戻る</OutlineButton>

              {!canSubmit && !loading && (
                <p className="text-xs text-gray-500">
                  メールアドレスとパスワード（6文字以上）を入力してください。
                </p>
              )}
            </div>
          </fieldset>
        </Card>
      </div>
    </div>
  );
}
