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

// ★ any を避ける：unknown を受けて安全にメッセージ化
function toErrorMessage(err: unknown, fallback: string) {
  if (err instanceof Error) return err.message;
  // Firebase などが投げる "code" / "message" っぽいオブジェクトも拾う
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
    // ゲート入口へ（/onboarding は Route Group なので URL は /onboarding）
    router.replace("/onboarding");
  };

  const onEmailLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      await signInWithEmail(email, password);
      afterLoginGoGate();
    } catch (e: unknown) {
      setError(toErrorMessage(e, "ログインに失敗しました"));
    } finally {
      setLoading(false);
    }
  };

  const onGoogleLogin = async () => {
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
          <div className="space-y-3">
            <TextInput
              label="メールアドレス"
              type="email"
              placeholder="mail@example.com"
              value={email}
              onChange={setEmail}
              disabled={loading}
              autoComplete="email"
            />

            <TextInput
              label="パスワード"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={setPassword}
              disabled={loading}
              autoComplete="current-password"
            />

            {error && <p className="text-sm text-red-600">{error}</p>}

            <PrimaryButton onClick={onEmailLogin}>
              {loading ? "処理中..." : "メールでログイン"}
            </PrimaryButton>

            <OutlineButton onClick={onGoogleLogin}>
              {loading ? "処理中..." : "Googleでログイン"}
            </OutlineButton>

            <p className="text-xs text-gray-500">
              ログイン後、初回のみ依存症度チェックを行います。
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
