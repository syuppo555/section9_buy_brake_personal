"use client";
import { useEffect, useState } from "react";

type Me = { id: number; username: string };

export default function Home() {
  const [me, setMe] = useState<Me | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("http://localhost:8000/api/v1/users/me");

        if (!res.ok) {
          setError(`Fetch failed: ${res.status}`);
          console.error("Fetch failed:", res.status, await res.text());
          setMe(null);
          return;
        }

        const data = await res.json();
        setMe(data);
        setError(null);
      } catch (e) {
        setError("Network error");
        console.error(e);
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
