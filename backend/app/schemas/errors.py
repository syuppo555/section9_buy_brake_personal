from datetime import datetime
from pydantic import BaseModel

class LockedResponse(BaseModel):
    reason: str
    keep_until: datetime
    message: str