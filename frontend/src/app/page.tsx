"use client";
import { ApiError, apiGet } from "@/lib/api";
import { auth } from "@/lib/firebase/client";
import { useEffect, useState } from "react";

type Me = { id: number; username: string };

export default function Home() {
  const [me, setMe] = useState<Me | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;
    (async () => {
      try {
        const data = await apiGet<Me>("/api/v1/users/me");

        setMe(data);
        setError(null);
      } catch (e) {
        if (e instanceof ApiError) {
          setError(`Fetch failed: ${e.status}`);
          console.error("API Error:", e.status, e.data);
        } else {
          setError("Network error");
          console.error(e);
        }
        setMe(null);
      }
    })();
  }, []);

  return (
    <main className="p-24">
      <h1 className="text-2xl font-bold mb-4">My Profile</h1>

      {error && <p className="text-red-600">{error}</p>}

      {!me ? (
        <p>Loading...</p>
      ) : (
        <div className="border p-4 rounded">
          <p>ID: {me.id}</p>
          <p>Name: {me.username}</p>
        </div>
      )}
    </main>
  );
}
