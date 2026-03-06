# Buy Brake – 開発環境構築ガイド

## 🧩 前提条件（事前にインストール）

以下が **ローカル環境にインストールされていること** を確認してください。

- Git
- Docker Desktop
  - Windows / Mac：Docker Desktop を使用
- Node.js は不要（Docker 内で実行）

💡 PowerShell / ターミナルはどれでも OK  
（Windows の場合は PowerShell 推奨）

---

## 📂 リポジトリ構成（概要）

buy-brake/
├ frontend/ # Next.js（フロントエンド）
├ backend/ # FastAPI（バックエンド）
├ docker-compose.yml
├ .env.example
└ README.md

---

## 🚀 環境構築手順（初回）

### ① リポジトリを clone

```bash
git clone https://github.com/ms-engineer-bc25-09/buy-brake-team-c.git
cd buy-brake
② 環境変数ファイルを作成
cp .env.example .env

⚠️ .env は Git 管理されません
初回は空のままで OK です。

③ Docker イメージをビルド
docker compose build

④ アプリケーションを起動
docker compose up

✅ 起動確認
対象	URL
フロントエンド	http://localhost:3000
バックエンド API	http://localhost:8000
API ドキュメント	http://localhost:8000/docs

🔁 よく使うコマンド
docker compose up
docker compose up -d
docker compose down

🧠 開発ルール
main ブランチに直接 push しない

feature ブランチで作業

PR → レビュー → マージ
```
