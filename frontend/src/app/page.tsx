"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import AppFrame from "@/components/ui/AppFrame";

export default function SplashPage() {
  const router = useRouter();
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => {
      setFadeOut(true);
    }, 2200);

    const redirectTimer = setTimeout(() => {
      router.replace("/login");
    }, 2600);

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
        <div className="relative w-[200px] h-[200px] mb-8">
          <Image
            src="/logo.png"
            alt="Buy Brake Logo"
            fill
            sizes="200px"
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
