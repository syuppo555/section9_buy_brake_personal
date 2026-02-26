"use client";

import { useAuth } from "@/auth/useAuth";
import HeaderIconButton from "@/components/ui/HeaderIconButton";
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";

export default function LogoutButton() {
  const router = useRouter();
  const { signOut } = useAuth();

  async function handleLogout() {
    await signOut();
    router.replace("/login");
  }

  return (
    <HeaderIconButton onClick={handleLogout} ariaLabel="ログアウト">
      <LogOut size={18} className="text-white" />
    </HeaderIconButton>
  );
}
