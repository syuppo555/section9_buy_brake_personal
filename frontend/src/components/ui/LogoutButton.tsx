"use client";

import { useAuth } from "@/auth/useAuth";
import IconButton from "@/components/ui/IconButton";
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
    <IconButton onClick={handleLogout}>
      <LogOut size={18} />
    </IconButton>
  );
}
