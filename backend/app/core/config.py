# backend/app/core/config.py
# DB接続設定など「設定値」を集める場所
# 目的：どこからでも同じDB URLを使えるようにする（FastAPI本体もAlembicも同じ）
# - ここが空だと Alembic がDB URLを取れずに詰まります
# - なるべく依存ライブラリ無し(os.environ)で動くようにします

from __future__ import annotations

import os


def _get_env(name: str, default: str | None = None) -> str | None:
    """環境変数を読むための小さい関数（無ければdefault）"""
    return os.getenv(name, default)


class Settings:
    """
    設定をまとめるクラス
    - docker compose でもローカルでも同じキー名で動かせます
    """

    # まずは「URLを直接指定」できるようにする（最強）
    DATABASE_URL: str | None = _get_env("DATABASE_URL")

    # URLが無い場合は、部品から組み立てる
    POSTGRES_USER: str = _get_env("POSTGRES_USER", "postgres") or "postgres"
    POSTGRES_PASSWORD: str = _get_env("POSTGRES_PASSWORD", "postgres") or "postgres"
    POSTGRES_HOST: str = _get_env("POSTGRES_HOST", "db") or "db"
    POSTGRES_PORT: str = _get_env("POSTGRES_PORT", "5432") or "5432"
    POSTGRES_DB: str = _get_env("POSTGRES_DB", "buy_brake") or "buy_brake"

    @property
    def db_url(self) -> str:
        """最終的に使うDB URL（必ず文字列）"""
        if self.DATABASE_URL:
            return self.DATABASE_URL
        # psycopg2/psycopg(どちらでも)で一般的なURL形式
        return (
            f"postgresql://{self.POSTGRES_USER}:{self.POSTGRES_PASSWORD}"
            f"@{self.POSTGRES_HOST}:{self.POSTGRES_PORT}/{self.POSTGRES_DB}"
        )


# アプリからは settings.db_url を見るだけでOKにする
settings = Settings()
