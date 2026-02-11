// frontend/src/features/keep/api.ts

/**
 * 購入意思表明（期限後のみ成功）
 * 403 の場合は LockedResponse が返る
 */
export async function postPurchaseIntent(keepID: string) {
  const res = await fetch(`/api/v1/keeps/${keepID}/purchase-intent`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
  });

  if (!res.ok) {
    // 403 / 500 などはここに来る
    const body = await res.json();

    const error = new Error(body.message ?? "request failed") as Error & {
      status: number;
      body: unknown;
    };

    error.status = res.status;
    error.body = body;

    throw error;
  }

  // 成功時（MVPでは中身はまだ使わない）
  return res.json();
}

/**
 * 外部ECへの遷移ログ（最終状態）
 * 二重実行防止は Backend 側で保証する
 */
export async function postRedirected(keepID: string) {
  const res = await fetch(`/api/v1/keeps/${keepID}/redirected`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
  });

  if (!res.ok) {
    const body = await res.json();

    const error = new Error(body.message ?? "request failed") as Error & {
      status: number;
      body: unknown;
    };

    error.status = res.status;
    error.body = body;

    throw error;
  }

  // 成功時（中身は使わない）
  return res.json();
}

/**
 * キープを削除（リリース）
 */
export async function deleteKeep(keepID: string) {
  const res = await fetch(`/api/v1/keeps/${keepID}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
  });

  if (!res.ok) {
    const body = await res.json();

    const error = new Error(body.message ?? "request failed") as Error & {
      status: number;
      body: unknown;
    };

    error.status = res.status;
    error.body = body;

    throw error;
  }

  // 成功時（中身は使わない）
  return res.json();
}
