"""
集約用ルーター
ここで各エンドポイントをまとめます。これにより main.py がスッキリします。
"""

from fastapi import APIRouter

"""
該当ファイルの上部の import と 下部の include_router の 2箇所セット でコメントを外してね！
# 👇1. 【インポート】新しいファイルを作ったら、ここのコメントを外してください
"""
from app.api.v1.endpoints import (
    users,
    #products,
    #keeps,
    #llm,
    stats,
    #billing,
)

api_router = APIRouter()

"""
===============================
各エンドポイントのルーターを登録
===============================
👇 2. 【ルーター登録】上記でインポートしたものだけ、コメントを外してください
prefix をつけることで、users へのアクセスは http://localhost:8000/api/v1/users になります
"""
api_router.include_router(users.router, prefix="/users", tags=["Users"])
# api_router.include_router(products.router, prefix="/products", tags=["Products"])
# api_router.include_router(keeps.router, prefix="/keeps", tags=["Keeps"])
# api_router.include_router(llm.router, prefix="/llm", tags=["LLM"])

# NOTE: Temporary wiring on this branch for local verification.
# Main may already include stats router after feat/outcome-stats-sql merge.
api_router.include_router(stats.router, prefix="/stats", tags=["Stats"])
# api_router.include_router(billing.router, prefix="/billing", tags=["Billing"])