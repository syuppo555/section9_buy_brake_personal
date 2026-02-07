// frontend/src/features/onboarding/pages/LoginPage.tsx

"use client";

import { useState } from "react";
import { getAuth, signInWithEmailAndPassword } from "firebase/auth";

// Firebase 初期化（副作用 import）
// firebase.ts 内で initializeApp(...) が走る前提
import "@/lib/firebase";

import AppFrame from "@/components/ui/AppFrame";
import TextInput from "@/components/ui/TextInput";
import PrimaryButton from "@/components/ui/PrimaryButton";
import OutlineButton from "@/components/ui/OutlineButton";

/**
 * Swagger の /api/v1/users/me Example Value に合わせた型
 * （スクショに出ているフィールドをそのまま定義）
 */
type MeResponse = {
  id: string;
  firebase_uid: string;
  email: string;
  addiction_level: number | null; // Example が 0 なので number（nullable にしたければ number | null に変更）
  keep_duration_hours: number;
  recommended_keep_duration_hours: number;
  plan_status: string;
};

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

export default function LoginPage() {
  const [email, setEmail] = useState("example@email.com");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [idToken, setIdToken] = useState<string | null>(null);
  const [me, setMe] = useState<MeResponse | null>(null);

  async function handleLogin() {
    setLoading(true);
    setError(null);
    setMe(null);
    setIdToken(null);

    try {
      // 1) Firebase signIn
      const auth = getAuth();
      const cred = await signInWithEmailAndPassword(auth, email, password);

      // 2) getIdToken
      const token = await cred.user.getIdToken();
      setIdToken(token);

      // 3) GET /api/v1/users/me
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
        throw new Error(`GET /users/me failed (${res.status})${detail}`);
      }

      // 型に合わせて受ける
      const data = (await res.json()) as MeResponse;
      setMe(data);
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
                  placeholder="example@email.com"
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

              {/* 結果表示（疎通確認用） */}
              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              {me && (
                <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
                  <div className="font-semibold">/users/me OK (200)</div>

                  {/* 型に合わせて主要フィールドを見やすく表示 */}
                  <div className="mt-2 space-y-1">
                    <div>
                      <span className="font-semibold">id:</span> {me.id}
                    </div>
                    <div>
                      <span className="font-semibold">firebase_uid:</span> {me.firebase_uid}
                    </div>
                    <div>
                      <span className="font-semibold">email:</span> {me.email}
                    </div>
                    <div>
                      <span className="font-semibold">addiction_level:</span> {me.addiction_level}
                    </div>
                    <div>
                      <span className="font-semibold">keep_duration_hours:</span>{" "}
                      {me.keep_duration_hours}
                    </div>
                    <div>
                      <span className="font-semibold">recommended_keep_duration_hours:</span>{" "}
                      {me.recommended_keep_duration_hours}
                    </div>
                    <div>
                      <span className="font-semibold">plan_status:</span> {me.plan_status}
                    </div>
                  </div>

                  {/* 生JSONも残す（デバッグの決定打） */}
                  <pre className="mt-3 whitespace-pre-wrap break-all opacity-90">
                    {JSON.stringify(me, null, 2)}
                  </pre>
                </div>
              )}

              {idToken && !me && !error && (
                <div className="rounded-xl border border-purple-200 bg-purple-50 px-4 py-3 text-sm text-purple-800">
                  <div className="font-semibold">ID Token 取得済み</div>
                  <div className="mt-1 break-all opacity-80">
                    {idToken.slice(0, 24)}...{idToken.slice(-12)}
                  </div>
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
