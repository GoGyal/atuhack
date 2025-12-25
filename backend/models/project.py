from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
import uuid


class ProjectBase(BaseModel):
    title: str
    description: str
    category: str
    tech: List[str] = []
    github_url: Optional[str] = None
    live_url: Optional[str] = None
    featured_image: Optional[str] = None
    code_snippet: Optional[str] = None
    is_featured: bool = False


class ProjectCreate(ProjectBase):
    pass


class ProjectUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    tech: Optional[List[str]] = None
    github_url: Optional[str] = None
    live_url: Optional[str] = None
    featured_image: Optional[str] = None
    code_snippet: Optional[str] = None
    is_featured: Optional[bool] = None


class ProjectInDB(ProjectBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    order: int = 0


class ProjectResponse(ProjectBase):
    id: str
    created_at: datetime
    updated_at: datetime
    order: int
