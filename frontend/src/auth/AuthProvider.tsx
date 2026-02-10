// frontend/src/auth/AuthProvider.tsx
"use client";

import React, { createContext, useEffect, useMemo, useState } from "react";
import {
  User,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as fbSignOut,
} from "firebase/auth";

import { auth } from "@/lib/firebase";

export type AuthCtx = {
  user: User | null;
  idToken: string | null;
  loading: boolean;

  signInWithEmail(email: string, password: string): Promise<User>;
  signUpWithEmail(email: string, password: string): Promise<User>;
  signOut(): Promise<void>;

  /** 必要なら forceRefresh=true で強制更新 */
  getIdToken(forceRefresh?: boolean): Promise<string>;
};

export const AuthContext = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [idToken, setIdToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;

    const unsub = onAuthStateChanged(auth, async (u) => {
      if (!alive) return;

      setUser(u);

      // 未ログイン
      if (!u) {
        setIdToken(null);
        setLoading(false);
        return;
      }

      // ログイン済み：最初に token を確実に取得してから loading を落とす
      try {
        const token = await u.getIdToken();
        if (!alive) return;
        setIdToken(token);
      } finally {
        if (alive) setLoading(false);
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
        if (!u) throw new Error("Not signed in");
        const token = await u.getIdToken(forceRefresh);
        setIdToken(token); // 常に最新を保持
        return token;
      },
    }),
    [user, idToken, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
