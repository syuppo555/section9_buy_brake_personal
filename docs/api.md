# Buy Brake API

Buy Brake のバックエンドAPI仕様。

Base URL

http://localhost:8000

---

# 認証

すべての `/api/v1/` エンドポイントは  
**Firebase Authentication** による認証が必要です。

Header

Authorization: Bearer <Firebase ID Token>

---

# Health

## GET /health

サーバーの稼働確認

### Response

{
"status": "ok"
}

---

# Products

楽天API経由で商品検索を行います。

## GET /api/v1/products/search

### Query

| name | type   | description    |
| ---- | ------ | -------------- |
| q    | string | 検索キーワード |

### Response

{
"items": [
{
"source": "rakuten",
"external_product_id": "abc123",
"product_name": "Sample Product",
"price_yen": 1000,
"product_url": "https://example.com
"
}
]
}

---

# Keeps

商品を「購入保留」として保存します。

## POST /api/v1/keeps

キープを作成

### Request

{
"product_snapshot": {
"source": "rakuten",
"external_product_id": "abc123",
"product_name": "Sample Product",
"price_yen": 1000,
"product_url": "https://example.com
"
},
"reason": "欲しかったから"
}

### Response

{
"id": "uuid",
"status": "keeping",
"keep_until": "2026-01-01T12:00:00Z"
}

---

## GET /api/v1/keeps

自分のキープ一覧を取得

### Response

{
"keeps": []
}

---

## DELETE /api/v1/keeps/{id}

キープを削除（購入断念）

---

## POST /api/v1/keeps/{id}/purchase-intent

購入意思を記録

期限前の場合

403 Forbidden

---

## POST /api/v1/keeps/{id}/redirected

ECサイトへ遷移したことを記録

---

# LLM

AIメッセージ生成

---

## POST /api/v1/llm/confirm

購入前の問いかけを生成

Request

{
"keep_id": "uuid"
}

---

## POST /api/v1/llm/encourage

購入断念時のねぎらいメッセージ

Request

{
"keep_id": "uuid"
}

---

# Stats

成果の可視化

---

## GET /api/v1/stats/summary

守った件数 / 金額 / 貯金箱ランク

### Response

{
"deleted_count": 5,
"deleted_amount_yen": 12000,
"piggybank_tier": "silver"
}

---

## GET /api/v1/stats/weekly

週次データ

---

# Billing

Stripe課金

---

## POST /api/v1/billing/checkout-session

CheckoutページURL生成

---

## GET /api/v1/billing/status

課金状態取得
