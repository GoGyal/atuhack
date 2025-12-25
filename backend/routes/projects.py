from fastapi import APIRouter, HTTPException, status, Depends, Query
from typing import List
from datetime import datetime
from models.project import (
    ProjectCreate, ProjectUpdate, ProjectInDB, ProjectResponse
)
from utils.auth import get_current_admin
from motor.motor_asyncio import AsyncIOMotorClient
import os

router = APIRouter(prefix="/projects", tags=["Projects"])

mongo_url = os.environ.get('MONGO_URL')
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get('DB_NAME', 'neverstare')]


# Public endpoints
@router.get("", response_model=List[ProjectResponse])
async def get_projects(category: str = None):
    """Get all projects"""
    query = {}
    if category:
        query["category"] = category
    
    cursor = db.projects.find(query).sort("order", 1)
    projects = await cursor.to_list(length=100)
    return [ProjectResponse(**p) for p in projects]


@router.get("/featured", response_model=List[ProjectResponse])
async def get_featured_projects():
    """Get featured projects"""
    cursor = db.projects.find({"is_featured": True}).sort("order", 1)
    projects = await cursor.to_list(length=10)
    return [ProjectResponse(**p) for p in projects]


@router.get("/categories")
async def get_project_categories():
    """Get all unique project categories"""
    categories = await db.projects.distinct("category")
    return {"categories": categories}


@router.get("/{project_id}", response_model=ProjectResponse)
async def get_project(project_id: str):
    """Get a single project by ID"""
    project = await db.projects.find_one({"id": project_id})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return ProjectResponse(**project)


# Admin endpoints
@router.post("/admin", response_model=ProjectResponse)
async def create_project(
    project_data: ProjectCreate,
    current_user: dict = Depends(get_current_admin)
):
    """Admin: Create a new project"""
    # Get max order
    last_project = await db.projects.find_one(sort=[("order", -1)])
    next_order = (last_project["order"] + 1) if last_project else 0
    
    project = ProjectInDB(
        **project_data.dict(),
        order=next_order
    )
    
    await db.projects.insert_one(project.dict())
    return ProjectResponse(**project.dict())


@router.put("/admin/{project_id}", response_model=ProjectResponse)
async def update_project(
    project_id: str,
    project_data: ProjectUpdate,
    current_user: dict = Depends(get_current_admin)
):
    """Admin: Update a project"""
    project = await db.projects.find_one({"id": project_id})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    update_data = {k: v for k, v in project_data.dict().items() if v is not None}
    update_data["updated_at"] = datetime.utcnow()
    
    await db.projects.update_one({"id": project_id}, {"$set": update_data})
    
    updated = await db.projects.find_one({"id": project_id})
    return ProjectResponse(**updated)


@router.delete("/admin/{project_id}")
async def delete_project(
    project_id: str,
    current_user: dict = Depends(get_current_admin)
):
    """Admin: Delete a project"""
    result = await db.projects.delete_one({"id": project_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Project not found")
    return {"message": "Project deleted successfully"}


@router.put("/admin/reorder")
async def reorder_projects(
    project_ids: List[str],
    current_user: dict = Depends(get_current_admin)
):
    """Admin: Reorder projects"""
    for index, project_id in enumerate(project_ids):
        await db.projects.update_one(
            {"id": project_id},
            {"$set": {"order": index}}
        )
    return {"message": "Projects reordered successfully"}
