from fastapi import APIRouter, HTTPException, status, Depends
from typing import List
from datetime import datetime
from models.skill import (
    SkillCategoryCreate, SkillCategoryUpdate, SkillCategoryInDB, SkillCategoryResponse
)
from utils.auth import get_current_admin
from motor.motor_asyncio import AsyncIOMotorClient
import os

router = APIRouter(prefix="/skills", tags=["Skills"])

mongo_url = os.environ.get('MONGO_URL')
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get('DB_NAME', 'neverstare')]


# Public endpoints
@router.get("", response_model=List[SkillCategoryResponse])
async def get_skills():
    """Get all skill categories"""
    cursor = db.skills.find().sort("order", 1)
    skills = await cursor.to_list(length=50)
    return [SkillCategoryResponse(**s) for s in skills]


# Admin endpoints
@router.post("/admin", response_model=SkillCategoryResponse)
async def create_skill_category(
    skill_data: SkillCategoryCreate,
    current_user: dict = Depends(get_current_admin)
):
    """Admin: Create a new skill category"""
    last_skill = await db.skills.find_one(sort=[("order", -1)])
    next_order = (last_skill["order"] + 1) if last_skill else 0
    
    skill = SkillCategoryInDB(
        **skill_data.dict(),
        order=next_order
    )
    
    await db.skills.insert_one(skill.dict())
    return SkillCategoryResponse(**skill.dict())


@router.put("/admin/{skill_id}", response_model=SkillCategoryResponse)
async def update_skill_category(
    skill_id: str,
    skill_data: SkillCategoryUpdate,
    current_user: dict = Depends(get_current_admin)
):
    """Admin: Update a skill category"""
    skill = await db.skills.find_one({"id": skill_id})
    if not skill:
        raise HTTPException(status_code=404, detail="Skill category not found")
    
    update_data = {k: v for k, v in skill_data.dict().items() if v is not None}
    update_data["updated_at"] = datetime.utcnow()
    
    await db.skills.update_one({"id": skill_id}, {"$set": update_data})
    
    updated = await db.skills.find_one({"id": skill_id})
    return SkillCategoryResponse(**updated)


@router.delete("/admin/{skill_id}")
async def delete_skill_category(
    skill_id: str,
    current_user: dict = Depends(get_current_admin)
):
    """Admin: Delete a skill category"""
    result = await db.skills.delete_one({"id": skill_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Skill category not found")
    return {"message": "Skill category deleted successfully"}


@router.put("/admin/reorder")
async def reorder_skills(
    skill_ids: List[str],
    current_user: dict = Depends(get_current_admin)
):
    """Admin: Reorder skill categories"""
    for index, skill_id in enumerate(skill_ids):
        await db.skills.update_one(
            {"id": skill_id},
            {"$set": {"order": index}}
        )
    return {"message": "Skills reordered successfully"}
