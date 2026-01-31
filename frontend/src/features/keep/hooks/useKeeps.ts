//frontend/src/features/keep/hooks/useKeeps.ts
import { useEffect, useState } from "react";

export type Keep = {
  id: string;
  product_name: string;
  price_yen: number;
  status: string;
  is_expired: boolean;
  remaining_seconds: number;
};

export function useKeeps() {
  const [keeps, setKeeps] = useState<Keep[]>([]);
  const [loading, setLoading] = useState(true);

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

  return {
    keeps,
    loading,
  };
}
