from datetime import datetime
from typing import Optional
from pydantic import BaseModel

from app.schemas.user import UserResponse


class ProjectCreate(BaseModel):
    name: str
    key: str
    description: Optional[str] = None


class ProjectUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None


class ProjectResponse(BaseModel):
    id: int
    name: str
    key: str
    description: Optional[str]
    owner_id: int
    owner: UserResponse
    created_at: datetime
    updated_at: Optional[datetime]

    class Config:
        from_attributes = True
