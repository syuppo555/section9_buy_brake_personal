"use client";
import { useEffect, useState } from "react";

export default function Home() {
  const [users, setUsers] = useState<any[]>([]);

  useEffect(() => {
    // バックエンドの /api/v1/users からデータを取得
    fetch("http://localhost:8000/api/v1/users/")
      .then((res) => res.json())
      .then((data) => setUsers(data))
      .catch((err) => console.error("Error:", err));
  }, []);

  return (
    <main className="p-24">
      <h1 className="text-2xl font-bold mb-4">Users List</h1>
      <ul>
        {users.map((user) => (
          <li key={user.id} className="border-b py-2">
            ID: {user.id} - Name: {user.username}
          </li>
        ))}
      </ul>
    </main>
  );
}
