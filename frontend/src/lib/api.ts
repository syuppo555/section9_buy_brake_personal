// frontend/src/lib/api.ts
import { env } from "@/lib/env";
import { getAuth } from "firebase/auth";
import { app } from "@/lib/firebase/client"; // Firebase初期化ファイルを読み込み

// Firebase Auth インスタンスを取得
const auth = getAuth(app);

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
  data: any;

  constructor(message: string, status: number, data: any) {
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
  let headers1 = { ...baseHeaders };

  // 1. 引数に auth があればそれを使う、なければ Firebase SDK から直接取得する
  const user = auth.currentUser;
  const getIdTokenFunc =
    options?.auth?.getIdToken || (user ? (force?: boolean) => user.getIdToken(force) : null);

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
