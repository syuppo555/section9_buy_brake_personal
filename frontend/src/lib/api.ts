// frontend/src/lib/api.ts
import { env } from "@/lib/env";
import { auth, waitForAuthReady } from "@/lib/firebase/client";

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

type ApiOptions = {
  headers?: Record<string, string>;
  fetchOptions?: Omit<RequestInit, "method" | "headers" | "body">;
  // 呼び出し元から個別に getIdToken を渡す必要はなくなりますが、
  // 既存コードとの互換性のために型定義だけ残しておきます
  auth?: {
    getIdToken: (forceRefresh?: boolean) => Promise<string>;
  };
};

export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(message: string, status: number, data: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

function buildUrl(path: string) {
  const base = env.API_BASE_URL.replace(/\/$/, "");
  const p = path.startsWith("/") ? path : `/${path}`;
  return `${base}${p}`;
}

async function request<T>(
  method: HttpMethod,
  path: string,
  body?: unknown,
  options?: ApiOptions,
): Promise<T> {
  const url = buildUrl(path);

  const baseHeaders: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options?.headers ?? {}),
  };

  const doFetch = async (headers: Record<string, string>) => {
    return fetch(url, {
      method,
      headers,
      body: body == null ? undefined : JSON.stringify(body),
      ...options?.fetchOptions,
    });
  };

  /**
   * 🔥 改善ポイント
   * トークン付与ロジックを関数化（DRY）
   */
  const getHeadersWithToken = async (force: boolean) => {
    const headers = { ...baseHeaders };

    let token: string | null = null;

    try {
      // 🔥 ① options.auth があればそれを使う（既存互換）
      const getIdTokenFunc = options?.auth?.getIdToken ?? null;

      if (getIdTokenFunc) {
        token = await getIdTokenFunc(force);
      } else {
        // 🔥 ② なければ Firebase auth から自動取得
        const user = auth.currentUser ?? (await waitForAuthReady());
        if (user) {
          token = await user.getIdToken(force);
        }
      }

      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }
    } catch (e) {
      console.warn(`Failed to get ID token (force: ${force})`, e);
    }

    return headers;
  };

  // --- 1回目リクエスト ---
  let res = await doFetch(await getHeadersWithToken(false));

  // --- 401なら常にリトライ ---
  if (res.status === 401) {
    res = await doFetch(await getHeadersWithToken(true));
  }

  // --- 204 No Content ---
  if (res.status === 204) {
    return undefined as T;
  }

  // --- JSON安全パース ---
  const text = await res.text();
  const data = text ? safeJsonParse(text) : null;

  // --- エラー時 ---
  if (!res.ok) {
    const message = extractMessage(data) ?? `API request failed: ${method} ${path} (${res.status})`;

    throw new ApiError(message, res.status, data);
  }

  return data as T;
}

/**
 * JSON安全パース
 */
function safeJsonParse(text: string) {
  try {
    return JSON.parse(text);
  } catch {
    return { raw: text };
  }
}

/**
 * エラーメッセージ抽出を型安全に
 */
function extractMessage(data: unknown): string | undefined {
  if (typeof data === "object" && data !== null) {
    const obj = data as Record<string, unknown>;

    if (typeof obj.detail === "string") {
      return obj.detail;
    }

    if (typeof obj.message === "string") {
      return obj.message;
    }
  }

  return undefined;
}

// ラッパー関数群（これらは変更なし）
export function apiGet<T>(path: string, options?: ApiOptions) {
  return request<T>("GET", path, undefined, options);
}

export function apiPost<T>(path: string, body: unknown, options?: ApiOptions) {
  return request<T>("POST", path, body, options);
}

export function apiPut<T>(path: string, body: unknown, options?: ApiOptions) {
  return request<T>("PUT", path, body, options);
}

export function apiPatch<T>(path: string, body: unknown, options?: ApiOptions) {
  return request<T>("PATCH", path, body, options);
}

export function apiDelete<T>(path: string, options?: ApiOptions) {
  return request<T>("DELETE", path, undefined, options);
}
