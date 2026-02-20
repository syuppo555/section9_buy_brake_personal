"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import AppFrame from "@/components/ui/AppFrame";

export default function SplashPage() {
  const router = useRouter();
  const [fadeOut, setFadeOut] = useState(false);
  const FADE_START_MS = 2200;
  const REDIRECT_MS = 2600;

  useEffect(() => {
    const hasVisited = sessionStorage.getItem("visited");

    if (hasVisited) {
      router.replace("/login");
      return;
    }

    sessionStorage.setItem("visited", "true");

    const fadeTimer = setTimeout(() => {
      setFadeOut(true);
    }, FADE_START_MS);

    const redirectTimer = setTimeout(() => {
      router.replace("/login");
    }, REDIRECT_MS);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(redirectTimer);
    };
  }, [router]);

  return (
    <AppFrame>
      <div
        className={`flex flex-col items-center justify-center h-full transition-opacity duration-700 ${
          fadeOut ? "opacity-0" : "opacity-100"
        }`}
      >
        {/* ロゴ（大きめ） */}
        <div className="relative w-[260px] h-[260px] mb-8">
          <Image
            src="/logo.png"
            alt="Buy Brake Logo"
            fill
            sizes="260px"
            className="object-contain"
            priority
          />
        </div>

        {/* タイトル */}
        <h1 className="text-3xl font-bold text-purple-600 mb-2">Buy Brake</h1>

        {/* コピー */}
        <p className="text-sm text-purple-500 tracking-wide">買う前に、少しだけ止まろう。</p>
      </div>
    </AppFrame>
  );
}
