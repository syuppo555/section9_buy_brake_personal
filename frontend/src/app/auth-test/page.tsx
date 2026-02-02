// frontend/src/app/auth-test/page.tsx
"use client";

import { useState } from "react";
import { getAuth } from "firebase/auth";

export default function AuthTestPage() {
  const [token, setToken] = useState<string>("");
  const [err, setErr] = useState<string>("");

  const onGetToken = async () => {
    setErr("");
    setToken("");

    const auth = getAuth();
    const user = auth.currentUser;

    if (!user) {
      setErr("NO_USER: 先にログインしてください");
      return;
    }

    try {
      const t = await user.getIdToken(true); // 強制リフレッシュ
      setToken(t);
    } catch (e: any) {
      setErr(String(e?.message ?? e));
    }
  };

  return (
    <main style={{ padding: 16 }}>
      <h1>auth-test</h1>
      <button onClick={onGetToken} style={{ padding: "8px 12px", border: "1px solid #ccc" }}>
        Get ID Token (force refresh)
      </button>

      {err && <p style={{ marginTop: 12, color: "crimson" }}>{err}</p>}

      {token && (
        <>
          <p style={{ marginTop: 12 }}>コピーして curl に貼ってください（※共有しない）</p>
          <textarea
            readOnly
            value={token}
            style={{ width: "100%", height: 180, marginTop: 8, fontFamily: "monospace" }}
          />
        </>
      )}
    </main>
  );
}
