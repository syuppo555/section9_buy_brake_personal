# backend/app/core/exceptions.py

class KeepValidationError(Exception):
    """
    Keep に関する入力・状態のバリデーションエラー
    """
    pass