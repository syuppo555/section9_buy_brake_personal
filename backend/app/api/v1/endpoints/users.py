"""
まきちゃんさんへ
以下のコードは初期起動確認のために仮で作ったので、
実装の際は変更して下さい
"""
from fastapi import APIRouter

# router という変数名で定義することで、router.py から呼び出せます
router = APIRouter()

@router.get("/")
def get_users():
    return [{"id": 1, "username": "dummy_user"}]

@router.get("/me")
def get_user_me():
    return {"id": 1, "username": "current_user"}