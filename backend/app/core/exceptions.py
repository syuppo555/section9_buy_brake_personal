# backend/app/core/exceptions.py
from datetime import datetime
from typing import Optional


class KeepValidationError(Exception):
    """
    Service 層専用の業務例外
    """
    def __init__(
        self,
        reason: str,
        *,
        keep_until: Optional[datetime] = None,
    ):
        self.reason = reason
        self.keep_until = keep_until
        super().__init__(reason)