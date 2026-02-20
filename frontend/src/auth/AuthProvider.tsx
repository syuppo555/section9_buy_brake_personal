// frontend/src/auth/AuthProvider.tsx
"use client";

import {
  User,
  createUserWithEmailAndPassword,
  signOut as fbSignOut,
  onAuthStateChanged,
  signInWithEmailAndPassword,
} from "firebase/auth";
import React, { createContext, useEffect, useMemo, useState } from "react";

import { auth } from "@/lib/firebase";

export type AuthCtx = {
  user: User | null;
  idToken: string | null;
  loading: boolean;
  ready: boolean;

  signInWithEmail(email: string, password: string): Promise<User>;
  signUpWithEmail(email: string, password: string): Promise<User>;
  signOut(): Promise<void>;

  /**
   * ID Token を取得する。
   * - 未ログイン時は例外を投げる（呼び出し側で try/catch する）
   * - forceRefresh=true で強制更新
   */
  getIdToken(forceRefresh?: boolean): Promise<string>;
};

export const AuthContext = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [idToken, setIdToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;

    const unsub = onAuthStateChanged(auth, async (u) => {
      if (!alive) return;

      // まずユーザーを反映
      setUser(u);

      // token は "ユーザーがいる場合だけ" 取得。無ければ null。
      if (!u) {
        setIdToken(null);
        setLoading(false);
        setReady(true);
        return;
      }

      try {
        const token = await u.getIdToken();
        if (!alive) return;
        setIdToken(token);
      } catch (e) {
        // token 取得に失敗した場合は安全側に倒す
        if (!alive) return;
        setIdToken(null);
      } finally {
        if (alive) {
          setLoading(false);
          setReady(true);
        }
      }
    });

    return () => {
      alive = false;
      unsub();
    };
  }, []);

  const value = useMemo<AuthCtx>(
    () => ({
      user,
      idToken,
      loading,
      ready,

      async signInWithEmail(email: string, password: string) {
        const cred = await signInWithEmailAndPassword(auth, email, password);
        // ログイン直後の race を避けるため、その場で token を確保
        const token = await cred.user.getIdToken();
        setUser(cred.user);
        setIdToken(token);
        return cred.user;
      },

      async signUpWithEmail(email: string, password: string) {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        // 新規登録直後も token/state を揃える（未使用でも中途半端にしない）
        const token = await cred.user.getIdToken();
        setUser(cred.user);
        setIdToken(token);
        return cred.user;
      },

      async signOut() {
        await fbSignOut(auth);
        setUser(null);
        setIdToken(null);
      },

      async getIdToken(forceRefresh: boolean = false) {
        const u = auth.currentUser ?? user;
        if (!u) {
          // 呼び出し側で try/catch する前提
          throw new Error("Not signed in");
        }
        const token = await u.getIdToken(forceRefresh);
        setIdToken(token); // 常に最新を保持
        return token;
      },
    }),
    [user, idToken, loading, ready],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
