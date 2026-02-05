// frontend/src/features/onboarding/pages/LoginPage.tsx

"use client";

import { useState } from "react";

import AppFrame from "@/components/ui/AppFrame";
import Card from "@/components/ui/Card";
import TextInput from "@/components/ui/TextInput";
import PrimaryButton from "@/components/ui/PrimaryButton";
import OutlineButton from "@/components/ui/OutlineButton";

export default function LoginPage() {
  const [email, setEmail] = useState("example@email.com");
  const [password, setPassword] = useState("password");

  return (
    <AppFrame>
      {/* AppFrame が 440x956 の枠＋背景を担当するので、中身は白カードを中央配置 */}
      <div className="h-full w-full flex items-center justify-center p-6">
        {/* スクショの「白いカード」 */}
        <div className="w-full max-w-[360px]">
          <div className="rounded-[28px] border border-purple-200 bg-white/80 shadow-xl px-8 py-10">
            {/* アイコン（丸背景 + バッグ） */}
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

            {/* 入力フォーム */}
            <div className="mt-10 space-y-6">
              {/* 既存 TextInput を使用（value/onChange 必須） */}
              <div>
                {/* スクショはラベルが太めなので、TextInputのlabelではなく外で表示 */}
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

              {/* ボタン：Primary / Outline を使用 */}
              <div className="pt-2 space-y-4">
                <PrimaryButton onClick={() => console.log({ email, password })}>
                  ログイン
                </PrimaryButton>

                <OutlineButton onClick={() => console.log("go signup")}>新規登録</OutlineButton>
              </div>
            </div>
          </div>

          {/* 余白調整（スクショの下の余白を少し作る） */}
          <div className="h-6" />
        </div>
      </div>
    </AppFrame>
  );
}
