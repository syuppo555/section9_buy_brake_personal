//frontend/src/features/keep/hooks/useKeeps.ts
import { useEffect, useState } from "react";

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
  useEffect(() => {
    const fetchKeeps = async () => {
      try {
        const res = await fetch("/api/v1/keeps", {
          headers: {
            // 仮：Firebase Auth 実装後に差し替え
            Authorization: "Bearer dummy-token",
          },
        });

        if (!res.ok) {
          throw new Error("failed to fetch keeps");
        }

        const data: Keep[] = await res.json();
        setKeeps(data);
      } catch (error) {
        console.error("useKeeps error:", error);
        setKeeps([]);
      } finally {
        setLoading(false);
      }
    };

    fetchKeeps();
  }, []);

  // ==============================
  // 削除（リリース）
  // ==============================
  const deleteKeep = async (id: string) => {
    try {
      const res = await fetch(`/api/v1/keeps/${id}`, {
        method: "DELETE",
        headers: {
          // 仮：Firebase Auth 実装後に差し替え
          Authorization: "Bearer dummy-token",
        },
      });

      if (!res.ok) {
        throw new Error("failed to delete keep");
      }

      // ✅ 成功したら一覧から除外
      setKeeps((prev) => prev.filter((keep) => keep.id !== id));
    } catch (error) {
      console.error("deleteKeep error:", error);
      // MVPなので alert でも OK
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
