// frontend/src/app/providers.tsx　🍇
"use client";

// App Router の layout.tsx は Server Component なので、
// Context Provider（AuthProvider）を使うために Client Component を1枚かませる

import React from "react";
import { AuthProvider } from "@/auth/AuthProvider";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    // ここで全ページを AuthProvider で包む
    <AuthProvider>{children}</AuthProvider>
  );
}
