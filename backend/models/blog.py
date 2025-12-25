from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum
import uuid


class BlogStatus(str, Enum):
    DRAFT = "draft"
    PUBLISHED = "published"
    ARCHIVED = "archived"


class BlogPostBase(BaseModel):
    title: str
    slug: str
    excerpt: Optional[str] = None
    content: str
    content_html: Optional[str] = None
    featured_image: Optional[str] = None
    tags: List[str] = []
    category: Optional[str] = None
    read_time: Optional[int] = None  # in minutes


class BlogPostCreate(BlogPostBase):
    status: BlogStatus = BlogStatus.DRAFT


class BlogPostUpdate(BaseModel):
    title: Optional[str] = None
    slug: Optional[str] = None
    excerpt: Optional[str] = None
    content: Optional[str] = None
    content_html: Optional[str] = None
    featured_image: Optional[str] = None
    tags: Optional[List[str]] = None
    category: Optional[str] = None
    status: Optional[BlogStatus] = None
    read_time: Optional[int] = None


class BlogPostInDB(BlogPostBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    author_id: str
    author_name: str
    status: BlogStatus = BlogStatus.DRAFT
    views: int = 0
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    published_at: Optional[datetime] = None


class BlogPostResponse(BlogPostBase):
    id: str
    author_id: str
    author_name: str
    status: BlogStatus
    views: int
    created_at: datetime
    updated_at: datetime
    published_at: Optional[datetime] = None


class CommentBase(BaseModel):
    content: str


class CommentCreate(CommentBase):
    pass


class CommentInDB(CommentBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    post_id: str
    user_id: str
    user_name: str
    user_avatar: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    is_approved: bool = True


class CommentResponse(CommentBase):
    id: str
    post_id: str
    user_id: str
    user_name: str
    user_avatar: Optional[str] = None
    created_at: datetime
