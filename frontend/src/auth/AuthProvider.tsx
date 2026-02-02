// frontend/src/auth/AuthProvider.tsx
"use client";

import React, { createContext, useEffect, useMemo, useState } from "react";
import {
  User,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as fbSignOut,
} from "firebase/auth";

import { auth } from "@/lib/firebase";

export type AuthCtx = {
  user: User | null;
  loading: boolean;

  signInWithEmail(email: string, password: string): Promise<User>;
  signUpWithEmail(email: string, password: string): Promise<User>;
  signInWithGoogle(): Promise<User>;
  signOut(): Promise<void>;

  getIdToken(forceRefresh?: boolean): Promise<string>;
};

// ✅ ここを export するのがポイント
export const AuthContext = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const value = useMemo<AuthCtx>(
    () => ({
      user,
      loading,

      async signInWithEmail(email: string, password: string) {
        const cred = await signInWithEmailAndPassword(auth, email, password);
        return cred.user;
      },

      async signUpWithEmail(email: string, password: string) {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        return cred.user;
      },

      async signInWithGoogle() {
        const provider = new GoogleAuthProvider();
        const cred = await signInWithPopup(auth, provider);
        return cred.user;
      },

      async signOut() {
        await fbSignOut(auth);
      },

      async getIdToken(forceRefresh: boolean = false) {
        const u = auth.currentUser ?? user;
        if (!u) throw new Error("Not signed in");
        return await u.getIdToken(forceRefresh);
      },
    }),
    [user, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
