// frontend/src/features/onboarding/hooks/useOnboardingGate.ts
"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";

import { useAuth } from "@/auth/useAuth";
import { getMe } from "@/features/onboarding/api/users";

type Me = { addiction_level: number | null };

type GateState =
  | { status: "checking" }
  | { status: "ready"; me: Me }
  | { status: "error"; message: string };

type Options = {
  assessmentPath?: string; // 例: /onboarding/assessment
  mainPath?: string; // 例: /search（※ Route Group はURLに出ない）
  loginPath?: string; // 例: /login
};

function toMessage(e: unknown): string {
  if (e instanceof Error) return e.message;
  if (typeof e === "string") return e;
  return "オンボーディング判定に失敗しました";
}

export function useOnboardingGate(opts?: Options) {
  const router = useRouter();
  const pathname = usePathname(); // 例: "/login" "/onboarding" "/search"

  const assessmentPath = opts?.assessmentPath ?? "/onboarding/assessment";
  const mainPath = opts?.mainPath ?? "/search"; // ★ "/(main)/search" はNG
  const loginPath = opts?.loginPath ?? "/login";

  const { user, getIdToken } = useAuth();
  const [state, setState] = useState<GateState>({ status: "checking" });

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      // pathname が取れない瞬間があっても壊れないように
      const current = pathname ?? "";

      // 1) 未ログイン → /login へ
      if (!user) {
        if (current !== loginPath) router.replace(loginPath);
        if (!cancelled) setState({ status: "checking" });
        return;
      }

      // 2) ログイン済み → users/me
      try {
        const token = await getIdToken(); // default forceRefresh=false
        const me = await getMe(token);

        if (cancelled) return;
        setState({ status: "ready", me });

        // 3) addiction_level null なら診断へ、それ以外はメインへ
        const target = me.addiction_level == null ? assessmentPath : mainPath;
        if (current !== target) router.replace(target);
      } catch (e: unknown) {
        if (cancelled) return;
        setState({ status: "error", message: toMessage(e) });
      }
    };

    run();
    return () => {
      cancelled = true;
    };
  }, [user, pathname, router, getIdToken, assessmentPath, mainPath, loginPath]);

  return state;
}
