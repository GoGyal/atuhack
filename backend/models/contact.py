from pydantic import BaseModel, Field, EmailStr
from typing import Optional
from datetime import datetime
from enum import Enum
import uuid


class ContactStatus(str, Enum):
    NEW = "new"
    READ = "read"
    REPLIED = "replied"
    ARCHIVED = "archived"


class ContactBase(BaseModel):
    name: str
    email: EmailStr
    subject: str
    message: str


class ContactCreate(ContactBase):
    pass


class ContactInDB(ContactBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    status: ContactStatus = ContactStatus.NEW
    created_at: datetime = Field(default_factory=datetime.utcnow)
    read_at: Optional[datetime] = None
    replied_at: Optional[datetime] = None
    reply_message: Optional[str] = None
    ip_address: Optional[str] = None
    user_agent: Optional[str] = None


class ContactResponse(ContactBase):
    id: str
    status: ContactStatus
    created_at: datetime
    read_at: Optional[datetime] = None
    replied_at: Optional[datetime] = None


class ContactUpdate(BaseModel):
    status: Optional[ContactStatus] = None
    reply_message: Optional[str] = None
