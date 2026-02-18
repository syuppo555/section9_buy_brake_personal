// frontend/src/lib/api.ts
import { env } from "@/lib/env";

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

  // --- 1回目：通常トークンの取得 ---
  const headers1 = { ...baseHeaders };

  // AuthProvider から渡された getIdToken を使用（Firebase直接参照しない）
  const getIdTokenFunc = options?.auth?.getIdToken ?? null;

  if (getIdTokenFunc) {
    try {
      const token1 = await getIdTokenFunc(false);
      headers1.Authorization = `Bearer ${token1}`;
    } catch (e) {
      console.warn("Failed to get ID token", e);
    }
  }

  let res = await doFetch(headers1);

  // --- 401なら：トークン強制更新して「1回だけ」再送 ---
  if (res.status === 401 && getIdTokenFunc) {
    try {
      const token2 = await getIdTokenFunc(true);
      const headers2 = { ...baseHeaders, Authorization: `Bearer ${token2}` };
      res = await doFetch(headers2);
    } catch (e) {
      console.error("Token refresh failed", e);
    }
  }

  if (res.status === 204) {
    return undefined as T;
  }

  const text = await res.text();
  const data = text ? safeJsonParse(text) : null;

  if (!res.ok) {
    const message =
      (data && (data.detail || data.message)) ||
      `API request failed: ${method} ${path} (${res.status})`;
    throw new ApiError(message, res.status, data);
  }

  return data as T;
}

function safeJsonParse(text: string) {
  try {
    return JSON.parse(text);
  } catch {
    return { raw: text };
  }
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
