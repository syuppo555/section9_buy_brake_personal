// frontend/src/features/onboarding/hooks/useOnboardingGate.ts
"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";

import { useAuth } from "@/auth/useAuth";
import { getMe } from "@/features/onboarding/api/users";

type GateState =
  | { status: "checking" }
  | { status: "ready"; me: { addiction_level: number | null } }
  | { status: "error"; message: string };

type Options = {
  // 診断へ飛ばす先（ルーティングはあなたの構成に合わせて変更してOK）
  assessmentPath?: string;
  // メイン機能への着地先
  mainPath?: string;
  // ログイン画面
  loginPath?: string;
};

/**
 * Onboarding の入口で呼び出すと、
 * - ログイン状態確認
 * - users/me 取得
 * - addiction_level null 判定
 * - 正しい画面へ router.replace で誘導
 */
export function useOnboardingGate(opts?: Options) {
  const router = useRouter();
  const pathname = usePathname();

  const assessmentPath = opts?.assessmentPath ?? "/(auth)/onboarding/assessment";
  const mainPath = opts?.mainPath ?? "/(main)/search";
  const loginPath = opts?.loginPath ?? "/(auth)/login";

  const { user, getIdToken } = useAuth();

  const [state, setState] = useState<GateState>({ status: "checking" });

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      // 1) 未ログイン → login
      if (!user) {
        // いまが login 以外なら login へ
        if (pathname !== loginPath) router.replace(loginPath);
        if (!cancelled) setState({ status: "checking" });
        return;
      }

      // 2) ログイン済み → users/me
      try {
        const token = await getIdToken();
        const me = await getMe(token);

        if (cancelled) return;
        setState({ status: "ready", me });

        // 3) 初回判定：addiction_level null なら診断へ、それ以外はメインへ
        if (me.addiction_level == null) {
          if (pathname !== assessmentPath) router.replace(assessmentPath);
        } else {
          if (pathname !== mainPath) router.replace(mainPath);
        }
      } catch (e: any) {
        if (cancelled) return;
        setState({ status: "error", message: e?.message ?? "オンボーディング判定に失敗しました" });
      }
    };

    run();
    return () => {
      cancelled = true;
    };
    // user / pathname が変わったら再判定
  }, [user, pathname, router, getIdToken, assessmentPath, mainPath, loginPath]);

  return state;
}