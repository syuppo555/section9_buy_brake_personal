# Database Design

Buy Brake のデータベース設計。

DB: PostgreSQL

---

# ER構造

users
↓
keeps
↓
keep_events

users
↓
addiction_assessments

users
↓
billing_subscriptions

---

# Tables

## users

| column              | type     |
| ------------------- | -------- |
| id                  | uuid     |
| firebase_uid        | text     |
| email               | text     |
| addiction_level     | smallint |
| keep_duration_hours | int      |
| plan_status         | text     |

---

## keeps

| column          | type        |
| --------------- | ----------- |
| id              | uuid        |
| user_id         | uuid        |
| status          | text        |
| keep_started_at | timestamptz |
| keep_until      | timestamptz |
| deleted_at      | timestamptz |
| product_name    | text        |
| price_yen       | int         |
| product_url     | text        |

---

## keep_events

ユーザー行動ログ

| column     | type  |
| ---------- | ----- |
| id         | uuid  |
| keep_id    | uuid  |
| event_type | text  |
| payload    | jsonb |

---

## addiction_assessments

依存度チェック履歴

| column                          | type |
| ------------------------------- | ---- |
| id                              | uuid |
| user_id                         | uuid |
| score                           | int  |
| level                           | int  |
| recommended_keep_duration_hours | int  |

---

## billing_subscriptions

Stripe課金情報

| column                 | type |
| ---------------------- | ---- |
| id                     | uuid |
| user_id                | uuid |
| stripe_subscription_id | text |
| status                 | text |
