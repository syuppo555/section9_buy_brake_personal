"use client";

import { useState } from "react";
import { initializeApp, getApps } from "firebase/app";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY!,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN!,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID!,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID!,
};

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
const auth = getAuth(app);

export default function AuthTestPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [log, setLog] = useState<string>("");

  const append = (msg: string) => setLog((prev) => `${msg}\n${prev}`);

  const onSignUp = async () => {
    setLog("");
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      append(`✅ SignUp OK uid=${cred.user.uid}`);
      const token = await cred.user.getIdToken();
      append(`🔑 idToken(first 20 chars)=${token.slice(0, 20)}...`);
    } catch (e: any) {
      append(`❌ SignUp NG: ${e.code ?? ""} ${e.message ?? String(e)}`);
    }
  };

  const onSignIn = async () => {
    setLog("");
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      append(`✅ SignIn OK uid=${cred.user.uid}`);
      const token = await cred.user.getIdToken();
      append(`🔑 idToken(first 20 chars)=${token.slice(0, 20)}...`);
    } catch (e: any) {
      append(`❌ SignIn NG: ${e.code ?? ""} ${e.message ?? String(e)}`);
    }
  };

  const onSignOut = async () => {
    await signOut(auth);
    append("👋 Signed out");
  };

  return (
    <div style={{ padding: 24, maxWidth: 520 }}>
      <h1 style={{ fontSize: 22, fontWeight: 700 }}>Firebase Auth Test</h1>

      <div style={{ marginTop: 16 }}>
        <label>Email</label>
        <input
          style={{ width: "100%", padding: 8, border: "1px solid #ccc" }}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="test@example.com"
        />
      </div>

      <div style={{ marginTop: 12 }}>
        <label>Password</label>
        <input
          type="password"
          style={{ width: "100%", padding: 8, border: "1px solid #ccc" }}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="8文字以上推奨"
        />
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
        <button onClick={onSignUp} style={{ padding: "8px 12px" }}>
          Sign Up
        </button>
        <button onClick={onSignIn} style={{ padding: "8px 12px" }}>
          Sign In
        </button>
        <button onClick={onSignOut} style={{ padding: "8px 12px" }}>
          Sign Out
        </button>
      </div>

      <pre style={{ marginTop: 16, background: "#f6f6f6", padding: 12 }}>
        {log}
      </pre>
    </div>
  );
}
