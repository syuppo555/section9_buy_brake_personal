from __future__ import annotations

import os
import sys
from pathlib import Path
from logging.config import fileConfig

from alembic import context
from sqlalchemy import engine_from_config, pool

# --- 重要：app パッケージを import できるようにする ---
# Docker内では /app 配下に "app/" ディレクトリがある
PROJECT_ROOT = Path(__file__).resolve().parents[1]  # /app
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

# Alembic の設定（alembic.ini）を読む
config = context.config

# ログ設定
if config.config_file_name is not None:
    fileConfig(config.config_file_name)

# ★重要：SQLAlchemyの metadata をAlembicに渡す
from app.db.base import Base  # noqa: E402

target_metadata = Base.metadata


def _get_database_url() -> str:
    """
    DB URL の優先順位
    1) 環境変数 DATABASE_URL
    2) app.core.config.settings.db_url
    3) alembic.ini の sqlalchemy.url
    """
    env_url = os.getenv("DATABASE_URL")
    if env_url:
        return env_url

    try:
        from app.core.config import settings  # noqa: E402
        return settings.db_url
    except Exception:
        return config.get_main_option("sqlalchemy.url")


def run_migrations_offline() -> None:
    url = _get_database_url()
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
        compare_type=True,
    )
    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    configuration = config.get_section(config.config_ini_section) or {}
    configuration["sqlalchemy.url"] = _get_database_url()

    connectable = engine_from_config(
        configuration,
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
        future=True,
    )

    with connectable.connect() as connection:
        context.configure(
            connection=connection,
            target_metadata=target_metadata,
            compare_type=True,
        )
        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
