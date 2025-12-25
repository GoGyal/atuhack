from fastapi import APIRouter, HTTPException, status, Depends, Query
from typing import List, Optional
from datetime import datetime
from models.user import UserResponse, UserRole, AdminUserUpdate
from utils.auth import get_current_admin, get_current_user
from motor.motor_asyncio import AsyncIOMotorClient
import os

router = APIRouter(prefix="/users", tags=["Users"])

mongo_url = os.environ.get('MONGO_URL')
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get('DB_NAME', 'neverstare')]


@router.get("/admin", response_model=List[dict])
async def get_users(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    role: Optional[UserRole] = None,
    search: Optional[str] = None,
    current_user: dict = Depends(get_current_admin)
):
    """Admin: Get all users"""
    query = {}
    if role:
        query["role"] = role.value
    if search:
        query["$or"] = [
            {"email": {"$regex": search, "$options": "i"}},
            {"username": {"$regex": search, "$options": "i"}},
            {"full_name": {"$regex": search, "$options": "i"}}
        ]
    
    skip = (page - 1) * limit
    cursor = db.users.find(query).sort("created_at", -1).skip(skip).limit(limit)
    users = await cursor.to_list(length=limit)
    
    return [{
        "id": u["id"],
        "email": u["email"],
        "username": u["username"],
        "full_name": u.get("full_name"),
        "role": u["role"],
        "is_active": u.get("is_active", True),
        "created_at": u["created_at"],
        "avatar_url": u.get("avatar_url")
    } for u in users]


@router.get("/admin/count")
async def get_users_count(
    role: Optional[UserRole] = None,
    current_user: dict = Depends(get_current_admin)
):
    """Admin: Get user counts"""
    pipeline = [
        {"$group": {"_id": "$role", "count": {"$sum": 1}}}
    ]
    cursor = db.users.aggregate(pipeline)
    results = await cursor.to_list(length=10)
    
    counts = {r["_id"]: r["count"] for r in results}
    total = sum(counts.values())
    
    return {
        "total": total,
        "users": counts.get("user", 0),
        "admins": counts.get("admin", 0)
    }


@router.get("/admin/{user_id}")
async def get_user(
    user_id: str,
    current_user: dict = Depends(get_current_admin)
):
    """Admin: Get a single user"""
    user = await db.users.find_one({"id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return {
        "id": user["id"],
        "email": user["email"],
        "username": user["username"],
        "full_name": user.get("full_name"),
        "role": user["role"],
        "is_active": user.get("is_active", True),
        "created_at": user["created_at"],
        "updated_at": user.get("updated_at"),
        "avatar_url": user.get("avatar_url"),
        "bio": user.get("bio"),
        "favorites": user.get("favorites", [])
    }


@router.put("/admin/{user_id}")
async def update_user(
    user_id: str,
    update_data: AdminUserUpdate,
    current_user: dict = Depends(get_current_admin)
):
    """Admin: Update a user"""
    user = await db.users.find_one({"id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Prevent demoting yourself
    if user_id == current_user["user_id"] and update_data.role == UserRole.USER:
        raise HTTPException(
            status_code=400,
            detail="Cannot demote yourself"
        )
    
    update_dict = {k: v.value if hasattr(v, 'value') else v 
                   for k, v in update_data.dict().items() if v is not None}
    update_dict["updated_at"] = datetime.utcnow()
    
    await db.users.update_one({"id": user_id}, {"$set": update_dict})
    
    updated = await db.users.find_one({"id": user_id})
    return {
        "id": updated["id"],
        "email": updated["email"],
        "username": updated["username"],
        "full_name": updated.get("full_name"),
        "role": updated["role"],
        "is_active": updated.get("is_active", True)
    }


@router.delete("/admin/{user_id}")
async def delete_user(
    user_id: str,
    current_user: dict = Depends(get_current_admin)
):
    """Admin: Delete a user"""
    if user_id == current_user["user_id"]:
        raise HTTPException(
            status_code=400,
            detail="Cannot delete yourself"
        )
    
    result = await db.users.delete_one({"id": user_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Also delete user's comments
    await db.comments.delete_many({"user_id": user_id})
    
    return {"message": "User deleted successfully"}


# User profile update (for logged in user)
@router.put("/profile")
async def update_own_profile(
    update_data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Update own profile"""
    allowed_fields = ["full_name", "bio", "avatar_url"]
    update_dict = {k: v for k, v in update_data.items() if k in allowed_fields and v is not None}
    update_dict["updated_at"] = datetime.utcnow()
    
    await db.users.update_one(
        {"id": current_user["user_id"]},
        {"$set": update_dict}
    )
    
    updated = await db.users.find_one({"id": current_user["user_id"]})
    return {
        "id": updated["id"],
        "email": updated["email"],
        "username": updated["username"],
        "full_name": updated.get("full_name"),
        "bio": updated.get("bio"),
        "avatar_url": updated.get("avatar_url"),
        "role": updated["role"]
    }
