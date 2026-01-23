# Architecture

## 全体構成

Frontend (Next.js)
↓
Backend (FastAPI)
↓
PostgreSQL
↓
External APIs (Rakuten / Stripe / OpenAI)

## 設計方針

- フロントとバックエンドは完全分離
- 業務ロジックは Service 層に集約
- DB 操作は Repository に限定
- 外部APIは Service → External 経由のみ

## ディレクトリ構成の意図

### backend/app/services

- 業務ルールをまとめる最重要レイヤ

### backend/app/repositories

- SQLAlchemy による CRUD のみ
- ビジネス判断は書かない
