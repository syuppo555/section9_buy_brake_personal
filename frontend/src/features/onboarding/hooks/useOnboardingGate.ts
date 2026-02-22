// frontend/src/features/onboarding/hooks/useOnboardingGate.ts
"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { useAuth } from "@/auth/useAuth";
import { apiGet } from "@/lib/api";

type MeGate = { addiction_level: number | null };

type GateState =
  | { status: "checking" }
  | { status: "ready"; me: MeGate }
  | { status: "error"; message: string };

type Options = {
  assessmentPath?: string; // 例: /onboarding/assessment
  mainPath?: string; // 例: /search（Route Group はURLに出ない）
  loginPath?: string; // 例: /login
};

function toMessage(e: unknown): string {
  if (e instanceof Error) return e.message;
  if (typeof e === "string") return e;
  return "オンボーディング判定に失敗しました";
}

export function useOnboardingGate(opts?: Options) {
  const router = useRouter();
  const pathname = usePathname();

  const assessmentPath = opts?.assessmentPath ?? "/onboarding/assessment";
  const mainPath = opts?.mainPath ?? "/search";
  const loginPath = opts?.loginPath ?? "/login";

  const { user } = useAuth();
  const [state, setState] = useState<GateState>({ status: "checking" });

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      const current = pathname ?? "";

      // 1) 未ログイン → /login
      if (!user) {
        if (current !== loginPath) router.replace(loginPath);
        if (!cancelled) setState({ status: "checking" });
        return;
      }

      // 2) ログイン済み → token 取得 → users/me
      try {
        // ✅ 初回や復帰直後の「空・古いtoken」を避ける
        const me = await apiGet<MeGate>("/users/me");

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
  }, [user, pathname, router, assessmentPath, mainPath, loginPath]);

  return state;
}
