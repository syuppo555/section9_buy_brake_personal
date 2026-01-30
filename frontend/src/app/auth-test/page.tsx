// frontend/src/app/auth-test/page.tsx
"use client";

import { useState } from "react";
import { useAuth } from "@/auth/useAuth";

type MeResponse = unknown;

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ?? "http://localhost:8000";

export default function AuthTestPage() {
  const { user, initializing, getIdToken } = useAuth();

  const [tokenHead, setTokenHead] = useState<string>("");
  const [me, setMe] = useState<MeResponse>(null);
  const [status, setStatus] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onFetchMe = async () => {
    setError(null);
    setLoading(true);
    setMe(null);
    setStatus(null);

    try {
      const token = await getIdToken(false);
      setTokenHead(token.slice(0, 24) + "...");

      const res = await fetch(`${API_BASE}/api/v1/users/me`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });

      setStatus(res.status);

      const text = await res.text();
      // JSON ならパース、無理なら文字列のまま表示
      try {
        setMe(JSON.parse(text));
      } catch {
        setMe(text);
      }

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Unknown error";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: 16, maxWidth: 900 }}>
      <h1 style={{ fontSize: 18, fontWeight: 700 }}>Auth /users/me 疎通確認</h1>

      {initializing ? (
        <p>Auth initializing...</p>
      ) : user ? (
        <div style={{ marginTop: 8 }}>
          <div>✅ logged in as: {user.email ?? user.uid}</div>
        </div>
      ) : (
        <div style={{ marginTop: 8 }}>
          <div>⚠️ not logged in（先に /login でログインしてください）</div>
        </div>
      )}

      <div style={{ marginTop: 8, fontSize: 12, color: "#666" }}>
        disabled reason:{" "}
        {loading ? "loading" : initializing ? "initializing" : !user ? "not logged in" : "none"}
      </div>

      <div style={{ marginTop: 16 }}>
        <button
          onClick={onFetchMe}
          disabled={loading || initializing || !user}
          style={{
            padding: "8px 12px",
            border: "1px solid #ccc",
            borderRadius: 8,
            cursor: loading || !user ? "not-allowed" : "pointer",
          }}
        >
          {loading ? "呼び出し中..." : "GET /api/v1/users/me を叩く"}
        </button>
      </div>

      {tokenHead && (
        <div style={{ marginTop: 12, fontSize: 12 }}>
          <div>idToken (head): {tokenHead}</div>
        </div>
      )}

      {status !== null && (
        <div style={{ marginTop: 12 }}>
          <div>HTTP Status: {status}</div>
        </div>
      )}

      {error && <div style={{ marginTop: 12, color: "crimson" }}>Error: {error}</div>}

      <pre
        style={{
          marginTop: 12,
          padding: 12,
          background: "#f6f6f6",
          borderRadius: 8,
          overflowX: "auto",
          fontSize: 12,
        }}
      >
        {me === null
          ? "(response will appear here)"
          : typeof me === "string"
            ? me
            : JSON.stringify(me, null, 2)}
      </pre>

      <p style={{ marginTop: 12, fontSize: 12, color: "#666" }}>API_BASE: {API_BASE}</p>
    </div>
  );
}
