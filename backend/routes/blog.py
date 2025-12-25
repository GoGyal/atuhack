from fastapi import APIRouter, HTTPException, status, Depends, Query
from typing import Optional, List
from datetime import datetime
from models.blog import (
    BlogPostCreate, BlogPostUpdate, BlogPostInDB, BlogPostResponse,
    BlogStatus, CommentCreate, CommentInDB, CommentResponse
)
from utils.auth import get_current_user, get_current_admin, get_optional_user
from motor.motor_asyncio import AsyncIOMotorClient
import os
import re

router = APIRouter(prefix="/blog", tags=["Blog"])

mongo_url = os.environ.get('MONGO_URL')
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get('DB_NAME', 'neverstare')]


def generate_slug(title: str) -> str:
    """Generate URL-friendly slug from title"""
    slug = title.lower()
    slug = re.sub(r'[^a-z0-9\s-]', '', slug)
    slug = re.sub(r'[\s_]+', '-', slug)
    slug = re.sub(r'-+', '-', slug)
    return slug.strip('-')


def calculate_read_time(content: str) -> int:
    """Calculate estimated read time in minutes"""
    words = len(content.split())
    return max(1, round(words / 200))  # Average reading speed: 200 wpm


# Public endpoints
@router.get("/posts", response_model=List[BlogPostResponse])
async def get_posts(
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=50),
    tag: Optional[str] = None,
    category: Optional[str] = None,
    search: Optional[str] = None
):
    """Get published blog posts"""
    query = {"status": BlogStatus.PUBLISHED.value}
    
    if tag:
        query["tags"] = tag
    if category:
        query["category"] = category
    if search:
        query["$or"] = [
            {"title": {"$regex": search, "$options": "i"}},
            {"excerpt": {"$regex": search, "$options": "i"}}
        ]
    
    skip = (page - 1) * limit
    cursor = db.blog_posts.find(query).sort("published_at", -1).skip(skip).limit(limit)
    posts = await cursor.to_list(length=limit)
    
    return [BlogPostResponse(**post) for post in posts]


@router.get("/posts/count")
async def get_posts_count(
    tag: Optional[str] = None,
    category: Optional[str] = None,
    search: Optional[str] = None
):
    """Get total count of published posts"""
    query = {"status": BlogStatus.PUBLISHED.value}
    
    if tag:
        query["tags"] = tag
    if category:
        query["category"] = category
    if search:
        query["$or"] = [
            {"title": {"$regex": search, "$options": "i"}},
            {"excerpt": {"$regex": search, "$options": "i"}}
        ]
    
    count = await db.blog_posts.count_documents(query)
    return {"count": count}


@router.get("/posts/{slug}", response_model=BlogPostResponse)
async def get_post_by_slug(slug: str):
    """Get a single blog post by slug"""
    post = await db.blog_posts.find_one({"slug": slug, "status": BlogStatus.PUBLISHED.value})
    
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Post not found"
        )
    
    # Increment view count
    await db.blog_posts.update_one(
        {"id": post["id"]},
        {"$inc": {"views": 1}}
    )
    
    post["views"] += 1
    return BlogPostResponse(**post)


@router.get("/tags")
async def get_all_tags():
    """Get all unique tags from published posts"""
    pipeline = [
        {"$match": {"status": BlogStatus.PUBLISHED.value}},
        {"$unwind": "$tags"},
        {"$group": {"_id": "$tags", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}}
    ]
    cursor = db.blog_posts.aggregate(pipeline)
    tags = await cursor.to_list(length=100)
    return [{"tag": t["_id"], "count": t["count"]} for t in tags]


@router.get("/categories")
async def get_all_categories():
    """Get all unique categories from published posts"""
    pipeline = [
        {"$match": {"status": BlogStatus.PUBLISHED.value, "category": {"$ne": None}}},
        {"$group": {"_id": "$category", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}}
    ]
    cursor = db.blog_posts.aggregate(pipeline)
    categories = await cursor.to_list(length=50)
    return [{"category": c["_id"], "count": c["count"]} for c in categories]


# Admin endpoints
@router.get("/admin/posts", response_model=List[BlogPostResponse])
async def admin_get_posts(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    status_filter: Optional[BlogStatus] = None,
    current_user: dict = Depends(get_current_admin)
):
    """Admin: Get all blog posts including drafts"""
    query = {}
    if status_filter:
        query["status"] = status_filter.value
    
    skip = (page - 1) * limit
    cursor = db.blog_posts.find(query).sort("updated_at", -1).skip(skip).limit(limit)
    posts = await cursor.to_list(length=limit)
    
    return [BlogPostResponse(**post) for post in posts]


@router.get("/admin/posts/{post_id}", response_model=BlogPostResponse)
async def admin_get_post(
    post_id: str,
    current_user: dict = Depends(get_current_admin)
):
    """Admin: Get a single post by ID"""
    post = await db.blog_posts.find_one({"id": post_id})
    
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Post not found"
        )
    
    return BlogPostResponse(**post)


@router.post("/admin/posts", response_model=BlogPostResponse)
async def create_post(
    post_data: BlogPostCreate,
    current_user: dict = Depends(get_current_admin)
):
    """Admin: Create a new blog post"""
    # Generate slug if not provided
    slug = post_data.slug or generate_slug(post_data.title)
    
    # Check if slug exists
    existing = await db.blog_posts.find_one({"slug": slug})
    if existing:
        slug = f"{slug}-{datetime.utcnow().strftime('%Y%m%d%H%M%S')}"
    
    # Calculate read time
    read_time = calculate_read_time(post_data.content)
    
    post = BlogPostInDB(
        **post_data.dict(exclude={"slug", "read_time"}),
        slug=slug,
        read_time=read_time,
        author_id=current_user["user_id"],
        author_name=current_user["username"],
        published_at=datetime.utcnow() if post_data.status == BlogStatus.PUBLISHED else None
    )
    
    await db.blog_posts.insert_one(post.dict())
    return BlogPostResponse(**post.dict())


@router.put("/admin/posts/{post_id}", response_model=BlogPostResponse)
async def update_post(
    post_id: str,
    post_data: BlogPostUpdate,
    current_user: dict = Depends(get_current_admin)
):
    """Admin: Update a blog post"""
    post = await db.blog_posts.find_one({"id": post_id})
    
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Post not found"
        )
    
    update_data = {k: v for k, v in post_data.dict().items() if v is not None}
    update_data["updated_at"] = datetime.utcnow()
    
    # Recalculate read time if content changed
    if "content" in update_data:
        update_data["read_time"] = calculate_read_time(update_data["content"])
    
    # Set published_at if status changed to published
    if update_data.get("status") == BlogStatus.PUBLISHED.value and not post.get("published_at"):
        update_data["published_at"] = datetime.utcnow()
    
    await db.blog_posts.update_one({"id": post_id}, {"$set": update_data})
    
    updated_post = await db.blog_posts.find_one({"id": post_id})
    return BlogPostResponse(**updated_post)


@router.delete("/admin/posts/{post_id}")
async def delete_post(
    post_id: str,
    current_user: dict = Depends(get_current_admin)
):
    """Admin: Delete a blog post"""
    result = await db.blog_posts.delete_one({"id": post_id})
    
    if result.deleted_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Post not found"
        )
    
    # Also delete comments
    await db.comments.delete_many({"post_id": post_id})
    
    return {"message": "Post deleted successfully"}


# Comments
@router.get("/posts/{post_id}/comments", response_model=List[CommentResponse])
async def get_comments(post_id: str):
    """Get comments for a post"""
    # First verify post exists and is published
    post = await db.blog_posts.find_one({"id": post_id, "status": BlogStatus.PUBLISHED.value})
    if not post:
        # Try by slug
        post = await db.blog_posts.find_one({"slug": post_id, "status": BlogStatus.PUBLISHED.value})
    
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    
    cursor = db.comments.find({"post_id": post["id"], "is_approved": True}).sort("created_at", -1)
    comments = await cursor.to_list(length=100)
    return [CommentResponse(**c) for c in comments]


@router.post("/posts/{post_id}/comments", response_model=CommentResponse)
async def create_comment(
    post_id: str,
    comment_data: CommentCreate,
    current_user: dict = Depends(get_current_user)
):
    """Create a comment on a post (requires authentication)"""
    post = await db.blog_posts.find_one({"id": post_id, "status": BlogStatus.PUBLISHED.value})
    if not post:
        post = await db.blog_posts.find_one({"slug": post_id, "status": BlogStatus.PUBLISHED.value})
    
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    
    # Get user info
    user = await db.users.find_one({"id": current_user["user_id"]})
    
    comment = CommentInDB(
        content=comment_data.content,
        post_id=post["id"],
        user_id=current_user["user_id"],
        user_name=user.get("username", current_user["username"]),
        user_avatar=user.get("avatar_url")
    )
    
    await db.comments.insert_one(comment.dict())
    return CommentResponse(**comment.dict())
