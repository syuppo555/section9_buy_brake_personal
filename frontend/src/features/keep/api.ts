// frontend/src/features/keep/api.ts

// ✅ 直接 fetch せず、lib/api.ts 経由に統一する
import { apiDelete, apiPost } from "@/lib/api";

type PiggybankTier = "black" | "pink" | "silver" | "gold";

export type LlmTone = "light" | "gentle" | "coach" | "stop";

type LlmConfirmResponse = {
  tone: LlmTone;
  message: string;
};

type LlmEncourageResponse = {
  tone: LlmTone;
  message: string;
};

/**
 * -----------------------------
 * LLM Confirm（購入前問いかけ）
 * -----------------------------
 */
export async function postLlmConfirm(keepId: string, stage: 1 | 2) {
  return apiPost<LlmConfirmResponse>("/api/v1/llm/confirm", {
    keep_id: keepId,
    stage,
  });
}

// LLM Encourage（削除後の称賛メッセージ取得）
export async function postLlmEncourage(
  keepId: string,
  stats: {
    piggybank_tier: PiggybankTier;
    deleted_count: number;
    deleted_amount_yen: number;
  },
) {
  return apiPost<LlmEncourageResponse>("/api/v1/llm/encourage", {
    keep_id: keepId,
    stats,
  });
}

/**
 * Keepイベントの型（フロントが送るイベント種別）
 */
export type KeepEventType =
  | "confirm_shown"
  | "confirm_yes"
  | "confirm_no"
  | "purchase_intent"
  | "redirected"
  | "deleted";

/**
 * 購入意思表明（期限後のみ成功）
 * - 期限前は backend が 403 + LockedResponse を返す
 */
export async function postPurchaseIntent(keepID: string) {
  // ✅ fetch → apiPost
  return apiPost(`/api/v1/keeps/${keepID}/purchase-intent`, {});
}

/**
 * 外部ECへの遷移ログ
 */
export async function postRedirected(keepID: string) {
  // ✅ fetch → apiPost
  return apiPost(`/api/v1/keeps/${keepID}/redirected`, {});
}

/**
 * キープ削除（204対応）
 */
export async function deleteKeep(keepID: string): Promise<void> {
  // ✅ fetch → apiDelete（204は lib/api.ts がハンドリング）
  await apiDelete(`/api/v1/keeps/${keepID}`);
}

/**
 * Keep Event（confirmログ等）
 * event_type は KeepEventType を参照
 */
// NOTE: deleted は DELETE API 側で backend が自動記録するため、フロントからは送らない（通常）
export async function postKeepEvent(
  keepID: string,
  eventType: KeepEventType,
  payload?: Record<string, unknown>,
) {
  // fetch → apiPost
  return apiPost(`/api/v1/keeps/${keepID}/events`, {
    event_type: eventType,
    payload: payload ?? {},
  });
}
