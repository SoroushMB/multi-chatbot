from pydantic import BaseModel
from datetime import datetime
from typing import Optional


class ChatCreate(BaseModel):
    provider: str
    model_name: str
    question: str


class ChatResponse(BaseModel):
    id: int
    provider: str
    model_name: str
    question: str
    answer: str
    created_at: datetime
    
    class Config:
        from_attributes = True


class ChatExport(BaseModel):
    id: int
    provider: str
    model_name: str
    question: str
    answer: str
    created_at: str

