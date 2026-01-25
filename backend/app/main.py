from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.v1.router import api_router # 集約されたルーターをインポート

app = FastAPI(title="Buy Brake API")

# CORS設定：フロントエンド（3000番ポート）からのアクセスを許可する
app.add_middleware(
    CORSMiddleware,
    # allow_origins=["http://localhost:3000"], # 本番用（環境変数などで切り替える予定）
    allow_origins=["*"], # 開発中
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 2. ルーター登録（一箇所で管理）
app.include_router(api_router, prefix="/api/v1")

@app.get("/")
def read_root():
    return {"message": "Hello from FastAPI!"}

