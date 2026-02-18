// frontend/src/features/keep/api.ts

/**
 * APIエラーの型
 */
type ApiErrorBody = {
  message?: unknown;
};

/**
 * Keepイベントの型（リファクタ用）
 */
export type KeepEventType =
  | "confirm_shown"
  | "confirm_yes"
  | "confirm_no"
  | "purchase_intent"
  | "redirected"
  | "deleted";

/**
 * 共通：安全にJSONを読む
 * 204 No Content の場合は null を返す
 */
async function safeJson(res: Response): Promise<unknown | null> {
  if (res.status === 204) return null;

  try {
    return await res.json();
  } catch {
    return null;
  }
}

/**
 * エラーメッセージを安全に取り出す
 */
function extractMessage(body: unknown): string {
  if (
    body &&
    typeof body === "object" &&
    "message" in body &&
    typeof (body as ApiErrorBody).message === "string"
  ) {
    return (body as ApiErrorBody).message as string;
  }

  return "request failed";
}

/**
 * 購入意思表明（期限後のみ成功）
 */
export async function postPurchaseIntent(keepID: string) {
  const res = await fetch(`/api/v1/keeps/${keepID}/purchase-intent`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
  });

  if (!res.ok) {
    const body = await safeJson(res);

    const error = new Error(extractMessage(body)) as Error & {
      status: number;
      body: unknown;
    };

    error.status = res.status;
    error.body = body;

    throw error;
  }

  return safeJson(res);
}

/**
 * 外部ECへの遷移ログ
 */
export async function postRedirected(keepID: string) {
  const res = await fetch(`/api/v1/keeps/${keepID}/redirected`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
  });

  if (!res.ok) {
    const body = await safeJson(res);

    const error = new Error(extractMessage(body)) as Error & {
      status: number;
      body: unknown;
    };

    error.status = res.status;
    error.body = body;

    throw error;
  }

  return safeJson(res);
}

/**
 * キープ削除（204対応）
 */
export async function deleteKeep(keepID: string): Promise<void> {
  const res = await fetch(`/api/v1/keeps/${keepID}`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
  });

  if (!res.ok) {
    const body = await safeJson(res);

    const error = new Error(extractMessage(body)) as Error & {
      status: number;
      body: unknown;
    };

    error.status = res.status;
    error.body = body;

    throw error;
  }

  return;
}

/**
 * Keep Event（confirmログ等）
 * event_type は KeepEventType を参照
 */
// NOTE: deleted は DELETE API 側で backend が自動記録するため、フロントからは送らない

export async function postKeepEvent(
  keepID: string,
  eventType: KeepEventType,
  payload?: Record<string, unknown>,
) {
  const res = await fetch(`/api/v1/keeps/${keepID}/events`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({
      event_type: eventType,
      payload: payload ?? {},
    }),
  });

  if (!res.ok) {
    const body = await safeJson(res);

    const error = new Error(extractMessage(body)) as Error & {
      status: number;
      body: unknown;
    };

    error.status = res.status;
    error.body = body;

    throw error;
  }

  return safeJson(res);
}
