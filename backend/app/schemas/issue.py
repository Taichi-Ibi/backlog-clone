from datetime import datetime
from typing import Optional
from pydantic import BaseModel

from app.models.issue import IssueStatus, IssueType, IssuePriority
from app.schemas.user import UserResponse


class IssueCreate(BaseModel):
    title: str
    description: Optional[str] = None
    status: IssueStatus = IssueStatus.OPEN
    issue_type: IssueType = IssueType.TASK
    priority: IssuePriority = IssuePriority.MEDIUM
    assignee_id: Optional[int] = None


class IssueUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[IssueStatus] = None
    issue_type: Optional[IssueType] = None
    priority: Optional[IssuePriority] = None
    assignee_id: Optional[int] = None


class IssueResponse(BaseModel):
    id: int
    title: str
    description: Optional[str]
    status: IssueStatus
    issue_type: IssueType
    priority: IssuePriority
    project_id: int
    assignee_id: Optional[int]
    assignee: Optional[UserResponse]
    creator_id: int
    creator: UserResponse
    created_at: datetime
    updated_at: Optional[datetime]

    class Config:
        from_attributes = True
