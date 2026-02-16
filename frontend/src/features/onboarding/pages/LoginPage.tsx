// frontend/src/features/onboarding/pages/LoginPage.tsx

"use client";

import { getAuth, signInWithEmailAndPassword } from "firebase/auth";
import { useRouter } from "next/navigation";
import { useState } from "react";

// Firebase 初期化（副作用 import）
import "@/lib/firebase";

import AppFrame from "@/components/ui/AppFrame";
import OutlineButton from "@/components/ui/OutlineButton";
import PrimaryButton from "@/components/ui/PrimaryButton";
import TextInput from "@/components/ui/TextInput";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogin() {
    setLoading(true);
    setError(null);

    try {
      // 1️⃣ Firebaseログイン
      const auth = getAuth();
      const cred = await signInWithEmailAndPassword(auth, email, password);

      // 2️⃣ IDトークン取得
      const token = await cred.user.getIdToken();

      // 3️⃣ Backend検証
      const res = await fetch(`${API_BASE_URL}/api/v1/users/me`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      if (!res.ok) {
        // backend の detail を拾う（FastAPI 401/500 等）
        let detail = "";
        try {
          const body = await res.json();
          detail = body?.detail ? `: ${body.detail}` : "";
        } catch {
          // ignore json parse error
        }
        throw new Error(`認証に失敗しました (${res.status})${detail}`);
      }

      // 4️⃣ 成功 → 次ページへ
      router.push("/products");
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Unknown error";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppFrame>
      <div className="h-full w-full flex items-center justify-center p-6">
        <div className="w-full max-w-[360px]">
          <div className="rounded-[28px] border border-purple-200 bg-white/80 shadow-xl px-8 py-10">
            {/* アイコン + タイトル */}
            <div className="flex flex-col items-center">
              <div className="h-28 w-28 rounded-full bg-purple-100 flex items-center justify-center shadow-md">
                <svg
                  width="52"
                  height="52"
                  viewBox="0 0 24 24"
                  fill="none"
                  className="text-purple-600"
                  aria-hidden="true"
                >
                  <path
                    d="M7 9V7a5 5 0 0 1 10 0v2"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M6 9h12l-1 11H7L6 9Z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M9 13a3 3 0 0 0 6 0"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              <h1 className="mt-8 text-4xl font-medium tracking-wide text-purple-700">Buy Brake</h1>
              <p className="mt-3 text-base tracking-wide text-purple-600">
                賢く買い物、しっかり節約
              </p>
            </div>

            {/* フォーム */}
            <div className="mt-10 space-y-6">
              <div>
                <div className="mb-2 text-base font-semibold text-amber-900">メールアドレス</div>
                <TextInput
                  type="email"
                  placeholder="メールアドレスを入力"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div>
                <div className="mb-2 text-base font-semibold text-amber-900">パスワード</div>
                <TextInput
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <div className="pt-2 space-y-4">
                <PrimaryButton onClick={handleLogin} disabled={loading}>
                  {loading ? "ログイン中..." : "ログイン"}
                </PrimaryButton>

                <OutlineButton onClick={() => console.log("go signup")} disabled={loading}>
                  新規登録
                </OutlineButton>
              </div>

              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}
            </div>
          </div>

          <div className="h-6" />
        </div>
      </div>
    </AppFrame>
  );
}
