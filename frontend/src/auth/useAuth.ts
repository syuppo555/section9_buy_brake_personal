// frontend/src/auth/useAuth.ts
"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import {
  GoogleAuthProvider,
  User,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
} from "firebase/auth";

import { auth } from "@/lib/firebase";

type UseAuthResult = {
  user: User | null;
  initializing: boolean;

  signInWithEmail: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;

  getIdToken: (forceRefresh?: boolean) => Promise<string>;
};

export function useAuth(): UseAuthResult {
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [initializing, setInitializing] = useState<boolean>(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setInitializing(false);
    });

    return unsubscribe;
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password);
  }, []);

  const signInWithGoogle = useCallback(async () => {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  }, []);

  const signOut = useCallback(async () => {
    await firebaseSignOut(auth);
  }, []);

  const getIdToken = useCallback(async (forceRefresh: boolean = false) => {
    const u = auth.currentUser;
    if (!u) {
      throw new Error("Not authenticated: currentUser is null");
    }
    return await u.getIdToken(forceRefresh);
  }, []);

  return useMemo(
    () => ({
      user,
      initializing,
      signInWithEmail,
      signInWithGoogle,
      signOut,
      getIdToken,
    }),
    [user, initializing, signInWithEmail, signInWithGoogle, signOut, getIdToken],
  );
}
