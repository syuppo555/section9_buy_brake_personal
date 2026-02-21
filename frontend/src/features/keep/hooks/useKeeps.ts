//frontend/src/features/keep/hooks/useKeeps.ts
import { AuthContext } from "@/auth/AuthProvider";
import { apiDelete, apiGet } from "@/lib/api";
import { useContext, useEffect, useState } from "react";

export type Keep = {
  id: string;

  // ✅ 追加（詳細で同じ商品判定に使う）🍇
  source: string;
  external_product_id: string;

  product_name: string;
  price_yen: number;
  status: string;

  product_image_url?: string;
  product_url: string;

  keep_until: string; // ★ 追加
  is_expired: boolean;
  remaining_seconds: number;
};

export function useKeeps() {
  const [keeps, setKeeps] = useState<Keep[]>([]);
  const [loading, setLoading] = useState(true);

  // ==============================
  // 一覧取得
  // ==============================
  const authCtx = useContext(AuthContext);

  const ready = authCtx?.ready;
  const user = authCtx?.user;

  useEffect(() => {
    if (!ready || !user) return;

    let cancelled = false;

    const fetchKeeps = async () => {
      setLoading(true);

      try {
        const data = await apiGet<Keep[]>("/api/v1/keeps");
        if (!cancelled) setKeeps(data);
      } catch (error) {
        console.error("useKeeps error:", error);
        if (!cancelled) setKeeps([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchKeeps();

    return () => {
      cancelled = true;
    };
  }, [ready, user]);

  // ==============================
  // 削除（リリース）
  // ==============================
  const deleteKeep = async (id: string) => {
    try {
      await apiDelete(`/api/v1/keeps/${id}`);
      setKeeps((prev) => prev.filter((keep) => keep.id !== id));
    } catch (error) {
      console.error("deleteKeep error:", error);
      alert("削除に失敗しました");
    }
  };

  return {
    keeps,
    loading,
    deleteKeep,
    setKeeps,
  };
}
