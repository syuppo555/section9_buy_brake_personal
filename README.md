# 🛑 Buy Brake

**Buy Brake** は、  
衝動買いを防ぐための「購入前クールダウン」アプリです。

<p align="center">
  <img src="docs/screenshots/top.png" width="300">
</p>

ネット通販では、  
「欲しい」と思った瞬間に購入してしまうことがあります。

Buy Brake は  
**“買う前に一度立ち止まる時間”** を作ることで、

- 衝動的な購入
- 後悔する買い物

を減らすことを目的としたアプリです。

---

<p align="center">
  <img src="docs/screenshots/search.png" width="200">
  <img src="docs/screenshots/keep.png" width="200">
  <img src="docs/screenshots/confirm.png" width="200">
</p>

<p align="center">
  <img src="docs/screenshots/summary.png" width="200">
  <img src="docs/screenshots/history.png" width="200">
</p>

# ✨ Features

### 🔎 商品検索

楽天APIを利用して商品検索ができます。

- 商品名
- 価格
- 商品画像
- ショップ情報

---

### 🕒 キープ（購入保留）

気になった商品を **キープ** すると  
一定時間購入できない状態になります。

例

- 24時間
- 3日
- 8日
- 14日

この時間が経過するまで  
**購入ボタンは押せません。**

---

### 🤖 AIによる購入前の問いかけ

購入する前に  
AIがユーザーへ問いかけを行います。

例

> 「これは本当に必要ですか？」

ユーザーに  
**もう一度考える時間を与える仕組み**です。

---

### 🎉 購入をやめた時の称賛

購入をやめた場合

- 称賛メッセージ
- 節約できた金額
- 守った回数

が可視化されます。

---

### 🐷 貯金箱システム

節約額に応じて  
貯金箱のランクが上がります。

| Tier      | 条件   |
| --------- | ------ |
| 🖤 Black  | 0〜2   |
| 💗 Pink   | 3〜9   |
| 🥈 Silver | 10〜24 |
| 🥇 Gold   | 25+    |

---

# 🧠 Concept

Buy Brake は

**「買うことを禁止するアプリ」ではありません。**

買うことを止めるのではなく

**考える時間を作る**

ことを目的としています。

# 🏗 Architecture

Frontend
Next.js + TypeScript + Tailwind

↓ API

Backend
FastAPI

↓ ORM

SQLAlchemy

↓ DB

PostgreSQL

外部サービス

- Firebase Authentication
- Rakuten API
- OpenAI API
- Stripe（予定）

---

# 📊 System Flow

User
↓
商品検索
↓
キープ登録
↓
一定時間ロック
↓
AI確認
↓
購入 or リリース
↓
成果可視化

---

# 🛠 Tech Stack

## Frontend

- Next.js
- TypeScript
- TailwindCSS
- Recharts

---

## Backend

- FastAPI
- SQLAlchemy
- Pydantic
- Alembic

---

## Infrastructure

- Docker
- PostgreSQL

---

## External Services

- Firebase Authentication
- Rakuten API
- OpenAI API
- Stripe

---

# 🗄 Database

主要テーブル

| Table                 | Description    |
| --------------------- | -------------- |
| users                 | ユーザー情報   |
| keeps                 | キープ商品     |
| keep_events           | 行動ログ       |
| addiction_assessments | 依存度チェック |
| billing_subscriptions | 課金状態       |

設計詳細

docs/db.md

---

# 🔗 API

主要API

| Method | Endpoint                |
| ------ | ----------------------- |
| GET    | /api/v1/products/search |
| POST   | /api/v1/keeps           |
| DELETE | /api/v1/keeps/{id}      |
| POST   | /api/v1/llm/confirm     |
| GET    | /api/v1/stats/summary   |

詳細

docs/api.md

---

# 🚀 Setup

開発環境構築

docs/setup.md

---

# 👨‍💻 Team

Team ひとやすみ

- Tomo
- Miki
- Shiho
- Maki

---

# 🎯 Future Plans

- Amazon / Yahoo API対応
- AIによるパーソナライズ
- 課金機能（Stripe）
- 英語版アプリ

---

# 📜 License

MIT
