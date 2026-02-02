// frontend/src/features/onboarding/pages/LoginPage.tsx

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";
import TextInput from "@/components/ui/TextInput";
import PrimaryButton from "@/components/ui/PrimaryButton";
import OutlineButton from "@/components/ui/OutlineButton";

import { useAuth } from "@/auth/useAuth";

// unknown を安全に表示用文字列へ
function toErrorMessage(err: unknown, fallback: string) {
  if (err instanceof Error) return err.message;
  if (typeof err === "object" && err !== null && "message" in err) {
    const m = (err as { message?: unknown }).message;
    if (typeof m === "string") return m;
  }
  return fallback;
}

export default function LoginPage() {
  const router = useRouter();
  const { user, signInWithEmail, signInWithGoogle } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const afterLoginGoGate = () => {
    router.replace("/onboarding");
  };

  const onEmailLogin = async () => {
    if (loading) return;
    setError(null);
    setLoading(true);
    try {
      await signInWithEmail(email.trim(), password);
      afterLoginGoGate();
    } catch (e: unknown) {
      setError(toErrorMessage(e, "ログインに失敗しました"));
    } finally {
      setLoading(false);
    }
  };

  const onGoogleLogin = async () => {
    if (loading) return;
    setError(null);
    setLoading(true);
    try {
      await signInWithGoogle();
      afterLoginGoGate();
    } catch (e: unknown) {
      setError(toErrorMessage(e, "Googleログインに失敗しました"));
    } finally {
      setLoading(false);
    }
  };

  const canSubmit = !loading && email.trim().length > 0 && password.length > 0;

  return (
    <div className="h-full">
      <div className="p-2 text-xs text-gray-500">
        debug: href={typeof window !== "undefined" ? window.location.href : "ssr"}
      </div>

      <PageHeader title="ログイン" />

      <p className="text-xs text-gray-500">
        current user: {user ? (user.email ?? user.uid) : "(null)"}
      </p>

      <div className="p-5 space-y-4">
        <Card>
          {/* fieldset 方式：TextInput を触れない世界でも効く。今は props disabled もあるので二重でOK */}
          <fieldset disabled={loading} className={loading ? "opacity-60" : ""}>
            <div className="space-y-3">
              <TextInput
                label="メールアドレス"
                type="email"
                placeholder="mail@example.com"
                value={email}
                onValueChange={setEmail} // ★ここが肝：文字列で受ける
                disabled={loading}
                autoComplete="email"
                name="email"
                inputMode="email"
              />

              <TextInput
                label="パスワード"
                type="password"
                placeholder="••••••••"
                value={password}
                onValueChange={setPassword} // ★ここも同様
                disabled={loading}
                autoComplete="current-password"
                name="password"
              />

              {error && <p className="text-sm text-red-600">{error}</p>}

              <PrimaryButton onClick={onEmailLogin}>
                {loading ? "処理中..." : "メールでログイン"}
              </PrimaryButton>

              <OutlineButton onClick={onGoogleLogin}>
                {loading ? "処理中..." : "Googleでログイン"}
              </OutlineButton>

              {!canSubmit && !loading && (
                <p className="text-xs text-gray-500">
                  メールアドレスとパスワードを入力してください。
                </p>
              )}

              <p className="text-xs text-gray-500">
                ログイン後、初回のみ依存症度チェックを行います。
              </p>
            </div>
          </fieldset>
        </Card>
      </div>
    </div>
  );
}
