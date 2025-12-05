from pydantic import BaseModel
from datetime import datetime
from typing import Optional


class APIKeyCreate(BaseModel):
    provider: str
    api_key: str
    base_url: Optional[str] = None
    model_name: Optional[str] = None


class APIKeyResponse(BaseModel):
    id: int
    provider: str
    base_url: Optional[str]
    model_name: Optional[str]
    created_at: datetime
    
    class Config:
        from_attributes = True

