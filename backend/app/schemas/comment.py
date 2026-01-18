from datetime import datetime
from pydantic import BaseModel

from app.schemas.user import UserResponse


class CommentCreate(BaseModel):
    content: str


class CommentResponse(BaseModel):
    id: int
    content: str
    issue_id: int
    author_id: int
    author: UserResponse
    created_at: datetime
    updated_at: datetime | None

    class Config:
        from_attributes = True
