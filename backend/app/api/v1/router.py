# backend/app/api/v1/router.py
"""
集約用ルーター

- /api/v1 以下をまとめる
- ここで Firebase 認証を強制する
- main.py をシンプルに保つ
"""

from fastapi import APIRouter, Depends

from app.api.deps import get_current_user  # ⭐ 追加

# 👇 各エンドポイント
from app.api.v1.endpoints import (
    users,
    products,
    keeps,
    llm,
    stats,
    assessments,
    #billing ← webhookは別扱いにする
)

# ============================================================
# 🔐 /api/v1 以下はすべて Bearer 必須
# ============================================================

api_router = APIRouter(
    prefix="/api/v1",
    dependencies=[Depends(get_current_user)],  # ⭐ ここが重要
)

"""
===============================
各エンドポイント登録
===============================
"""
api_router.include_router(users.router, prefix="/users", tags=["Users"])
api_router.include_router(products.router, prefix="/products", tags=["Products"])
api_router.include_router(keeps.router, prefix="/keeps", tags=["Keeps"])
api_router.include_router(llm.router, prefix="/llm", tags=["LLM"])
api_router.include_router(stats.router, prefix="/stats", tags=["Stats"])
api_router.include_router(assessments.router, prefix="/assessments", tags=["Assessments"])

# ⚠ billing は webhook があるため別扱い推奨
# api_router.include_router(billing.router, prefix="/billing", tags=["Billing"])