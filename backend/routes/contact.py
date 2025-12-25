from fastapi import APIRouter, HTTPException, status, Depends, Request
from typing import List, Optional
from datetime import datetime
from models.contact import (
    ContactCreate, ContactInDB, ContactResponse, ContactStatus, ContactUpdate
)
from utils.auth import get_current_admin
from utils.analytics import get_client_ip
from motor.motor_asyncio import AsyncIOMotorClient
import os

router = APIRouter(prefix="/contact", tags=["Contact"])

mongo_url = os.environ.get('MONGO_URL')
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get('DB_NAME', 'neverstare')]


# Public endpoint
@router.post("", response_model=dict)
async def submit_contact(contact_data: ContactCreate, request: Request):
    """Submit a contact form message"""
    contact = ContactInDB(
        **contact_data.dict(),
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("User-Agent")
    )
    
    await db.contacts.insert_one(contact.dict())
    return {"message": "Message sent successfully", "id": contact.id}


# Admin endpoints
@router.get("/admin", response_model=List[ContactResponse])
async def get_contacts(
    status_filter: Optional[ContactStatus] = None,
    page: int = 1,
    limit: int = 20,
    current_user: dict = Depends(get_current_admin)
):
    """Admin: Get all contact submissions"""
    query = {}
    if status_filter:
        query["status"] = status_filter.value
    
    skip = (page - 1) * limit
    cursor = db.contacts.find(query).sort("created_at", -1).skip(skip).limit(limit)
    contacts = await cursor.to_list(length=limit)
    return [ContactResponse(**c) for c in contacts]


@router.get("/admin/count")
async def get_contacts_count(
    status_filter: Optional[ContactStatus] = None,
    current_user: dict = Depends(get_current_admin)
):
    """Admin: Get contact counts by status"""
    pipeline = [
        {"$group": {"_id": "$status", "count": {"$sum": 1}}}
    ]
    cursor = db.contacts.aggregate(pipeline)
    results = await cursor.to_list(length=10)
    
    counts = {r["_id"]: r["count"] for r in results}
    total = sum(counts.values())
    
    return {
        "total": total,
        "new": counts.get("new", 0),
        "read": counts.get("read", 0),
        "replied": counts.get("replied", 0),
        "archived": counts.get("archived", 0)
    }


@router.get("/admin/{contact_id}", response_model=ContactResponse)
async def get_contact(
    contact_id: str,
    current_user: dict = Depends(get_current_admin)
):
    """Admin: Get a single contact submission"""
    contact = await db.contacts.find_one({"id": contact_id})
    if not contact:
        raise HTTPException(status_code=404, detail="Contact not found")
    
    # Mark as read if new
    if contact["status"] == "new":
        await db.contacts.update_one(
            {"id": contact_id},
            {"$set": {"status": "read", "read_at": datetime.utcnow()}}
        )
        contact["status"] = "read"
        contact["read_at"] = datetime.utcnow()
    
    return ContactResponse(**contact)


@router.put("/admin/{contact_id}", response_model=ContactResponse)
async def update_contact(
    contact_id: str,
    update_data: ContactUpdate,
    current_user: dict = Depends(get_current_admin)
):
    """Admin: Update contact status"""
    contact = await db.contacts.find_one({"id": contact_id})
    if not contact:
        raise HTTPException(status_code=404, detail="Contact not found")
    
    update_dict = {k: v for k, v in update_data.dict().items() if v is not None}
    
    if update_dict.get("status") == "replied":
        update_dict["replied_at"] = datetime.utcnow()
    
    await db.contacts.update_one({"id": contact_id}, {"$set": update_dict})
    
    updated = await db.contacts.find_one({"id": contact_id})
    return ContactResponse(**updated)


@router.delete("/admin/{contact_id}")
async def delete_contact(
    contact_id: str,
    current_user: dict = Depends(get_current_admin)
):
    """Admin: Delete a contact submission"""
    result = await db.contacts.delete_one({"id": contact_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Contact not found")
    return {"message": "Contact deleted successfully"}
