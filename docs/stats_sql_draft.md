# Stats SQL Draft (MVP v1) ★このファイルは「判断・成果フローの“設計ノート兼SQL設計図」★　

作成日: 2026-01-27  
担当: 🍋 outcome (しほ)  
目的: 「成果（守れた回数・金額）」を SQL で集計するための下書き

---

## 0. 前提（DB設計）

### KPIの集計元

- 守った件数 / 守った金額 / 推移グラフ → keeps を参照する
- 行動ログ / LLM確認の履歴 → keep_events を参照する（KPIの母数には使わない）

### keeps（主要カラム）

- user_id (UUID)
- status (TEXT) : keeping / deleted / purchase_intent / redirected
- price_yen (INTEGER)
- created_at (TIMESTAMPTZ)
- deleted_at (TIMESTAMPTZ)

---

## 1. Summary（成果まとめ）の定義（MVP）

### 返したい値

- deleted_count: 守った件数（keeps.status='deleted' の件数）
- deleted_amount_total: 守った金額合計（SUM(price_yen)）
- saved_total_yen: piggybank tier判定の材料（deleted_amount_total と同じでOK）

---

## 2. Summary SQL（全期間）

### 2-1 守った件数・守った金額（全期間）

```sql
SELECT
  COUNT(*) AS deleted_count,
  COALESCE(SUM(price_yen), 0) AS deleted_amount_total
FROM keeps
WHERE user_id = :user_id
  AND status = 'deleted';
```

## 3. Summary SQL（期間指定）

### 3-1 期間指定（例: from/to）

```sql
SELECT
  COUNT(*) AS deleted_count,
  COALESCE(SUM(price_yen), 0) AS deleted_amount_total
FROM keeps
WHERE user_id = :user_id
  AND status = 'deleted'
  AND deleted_at >= :from
  AND deleted_at <  :to;
```

## 4. Weekly（週次推移）のたたき

### 4-1 週ごとの守った件数・金額（deletedベース）

```sql
SELECT
  date_trunc('week', deleted_at) AS week_start,
  COUNT(*) AS deleted_count,
  COALESCE(SUM(price_yen), 0) AS deleted_amount_total
FROM keeps
WHERE user_id = :user_id
  AND status = 'deleted'
  AND deleted_at IS NOT NULL
GROUP BY 1
ORDER BY 1;
```

## 5. piggybank tier 判定（仮）に必要な材料

### 5-1 累計節約額（全期間）

```sql
SELECT
  COALESCE(SUM(price_yen), 0) AS saved_total_yen
FROM keeps
WHERE user_id = :user_id
  AND status = 'deleted';
```

## 6. keep_events の扱い（KPIではなくUX/LLM用途）

目的:

- confirm_yes / confirm_no / redirect などの履歴を残す

- LLM呼び出しの入力材料にする

MVPでは:

- KPIの件数・金額集計は keeps のみで成立させる
