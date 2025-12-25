from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
import uuid


class SkillItem(BaseModel):
    name: str
    level: int  # 0-100


class SkillCategoryBase(BaseModel):
    name: str
    skills: List[SkillItem] = []


class SkillCategoryCreate(SkillCategoryBase):
    pass


class SkillCategoryUpdate(BaseModel):
    name: Optional[str] = None
    skills: Optional[List[SkillItem]] = None


class SkillCategoryInDB(SkillCategoryBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    order: int = 0


class SkillCategoryResponse(SkillCategoryBase):
    id: str
    order: int
