from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.project import Project
from app.models.issue import Issue, IssueStatus, IssueType, IssuePriority
from app.models.user import User
from app.schemas.issue import IssueCreate, IssueUpdate, IssueResponse
from app.routers.auth import get_current_user

router = APIRouter(tags=["issues"])


@router.get("/api/projects/{project_id}/issues", response_model=List[IssueResponse])
def list_issues(
    project_id: int,
    status: Optional[IssueStatus] = Query(None),
    issue_type: Optional[IssueType] = Query(None),
    priority: Optional[IssuePriority] = Query(None),
    assignee_id: Optional[int] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    query = db.query(Issue).filter(Issue.project_id == project_id)
    
    if status:
        query = query.filter(Issue.status == status)
    if issue_type:
        query = query.filter(Issue.issue_type == issue_type)
    if priority:
        query = query.filter(Issue.priority == priority)
    if assignee_id:
        query = query.filter(Issue.assignee_id == assignee_id)
    
    return query.all()


@router.post("/api/projects/{project_id}/issues", response_model=IssueResponse, status_code=status.HTTP_201_CREATED)
def create_issue(
    project_id: int,
    issue_data: IssueCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    issue = Issue(
        title=issue_data.title,
        description=issue_data.description,
        status=issue_data.status,
        issue_type=issue_data.issue_type,
        priority=issue_data.priority,
        project_id=project_id,
        assignee_id=issue_data.assignee_id,
        creator_id=current_user.id
    )
    db.add(issue)
    db.commit()
    db.refresh(issue)
    return issue


@router.get("/api/issues/{issue_id}", response_model=IssueResponse)
def get_issue(
    issue_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    issue = db.query(Issue).filter(Issue.id == issue_id).first()
    if not issue:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Issue not found"
        )
    return issue


@router.put("/api/issues/{issue_id}", response_model=IssueResponse)
def update_issue(
    issue_id: int,
    issue_data: IssueUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    issue = db.query(Issue).filter(Issue.id == issue_id).first()
    if not issue:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Issue not found"
        )
    
    if issue_data.title is not None:
        issue.title = issue_data.title
    if issue_data.description is not None:
        issue.description = issue_data.description
    if issue_data.status is not None:
        issue.status = issue_data.status
    if issue_data.issue_type is not None:
        issue.issue_type = issue_data.issue_type
    if issue_data.priority is not None:
        issue.priority = issue_data.priority
    if issue_data.assignee_id is not None:
        issue.assignee_id = issue_data.assignee_id
    
    db.commit()
    db.refresh(issue)
    return issue


@router.delete("/api/issues/{issue_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_issue(
    issue_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    issue = db.query(Issue).filter(Issue.id == issue_id).first()
    if not issue:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Issue not found"
        )
    
    db.delete(issue)
    db.commit()
    return None
