from fastapi import APIRouter, Depends, Query, Request
from typing import Optional
from datetime import datetime, timedelta
from models.analytics import (
    PageView, AnalyticsSummary, AnalyticsDashboard,
    TimeSeriesData, PageStats, DeviceStats, BrowserStats, GeoStats
)
from utils.auth import get_current_admin
from utils.analytics import parse_user_agent, generate_session_id, get_client_ip
from motor.motor_asyncio import AsyncIOMotorClient
import os

router = APIRouter(prefix="/analytics", tags=["Analytics"])

mongo_url = os.environ.get('MONGO_URL')
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get('DB_NAME', 'neverstare')]


# Public endpoint for tracking
@router.post("/track")
async def track_page_view(request: Request, page_path: str, page_title: Optional[str] = None):
    """Track a page view"""
    user_agent_string = request.headers.get("User-Agent", "")
    ip = get_client_ip(request)
    ua_info = parse_user_agent(user_agent_string)
    
    page_view = PageView(
        page_path=page_path,
        page_title=page_title,
        referrer=request.headers.get("Referer"),
        user_agent=user_agent_string,
        ip_address=ip,
        device_type=ua_info["device_type"],
        browser=ua_info["browser"],
        os=ua_info["os"],
        session_id=generate_session_id(ip, user_agent_string)
    )
    
    await db.page_views.insert_one(page_view.dict())
    return {"status": "tracked"}


# Admin endpoints
@router.get("/admin/dashboard", response_model=AnalyticsDashboard)
async def get_dashboard(
    days: int = Query(30, ge=1, le=365),
    current_user: dict = Depends(get_current_admin)
):
    """Admin: Get analytics dashboard data"""
    start_date = datetime.utcnow() - timedelta(days=days)
    
    # Summary stats
    total_views = await db.page_views.count_documents({"timestamp": {"$gte": start_date}})
    
    # Unique visitors (by session_id)
    unique_sessions = await db.page_views.distinct("session_id", {"timestamp": {"$gte": start_date}})
    unique_visitors = len([s for s in unique_sessions if s])
    
    # Content counts
    total_posts = await db.blog_posts.count_documents({"status": "published"})
    total_projects = await db.projects.count_documents({})
    total_users = await db.users.count_documents({})
    total_comments = await db.comments.count_documents({})
    new_contacts = await db.contacts.count_documents({"status": "new"})
    
    summary = AnalyticsSummary(
        total_views=total_views,
        unique_visitors=unique_visitors,
        total_posts=total_posts,
        total_projects=total_projects,
        total_users=total_users,
        total_comments=total_comments,
        new_contacts=new_contacts
    )
    
    # Views over time
    pipeline = [
        {"$match": {"timestamp": {"$gte": start_date}}},
        {"$group": {
            "_id": {"$dateToString": {"format": "%Y-%m-%d", "date": "$timestamp"}},
            "views": {"$sum": 1},
            "sessions": {"$addToSet": "$session_id"}
        }},
        {"$project": {
            "_id": 1,
            "views": 1,
            "visitors": {"$size": "$sessions"}
        }},
        {"$sort": {"_id": 1}}
    ]
    cursor = db.page_views.aggregate(pipeline)
    time_data = await cursor.to_list(length=days)
    views_over_time = [TimeSeriesData(date=d["_id"], views=d["views"], visitors=d["visitors"]) for d in time_data]
    
    # Top pages
    pipeline = [
        {"$match": {"timestamp": {"$gte": start_date}}},
        {"$group": {
            "_id": "$page_path",
            "views": {"$sum": 1},
            "sessions": {"$addToSet": "$session_id"}
        }},
        {"$project": {
            "_id": 1,
            "views": 1,
            "unique_visitors": {"$size": "$sessions"}
        }},
        {"$sort": {"views": -1}},
        {"$limit": 10}
    ]
    cursor = db.page_views.aggregate(pipeline)
    pages_data = await cursor.to_list(length=10)
    top_pages = [PageStats(page_path=p["_id"], views=p["views"], unique_visitors=p["unique_visitors"]) for p in pages_data]
    
    # Top posts
    cursor = db.blog_posts.find({"status": "published"}).sort("views", -1).limit(5)
    posts = await cursor.to_list(length=5)
    top_posts = [{"id": p["id"], "title": p["title"], "slug": p["slug"], "views": p["views"]} for p in posts]
    
    # Device breakdown
    pipeline = [
        {"$match": {"timestamp": {"$gte": start_date}, "device_type": {"$ne": None}}},
        {"$group": {"_id": "$device_type", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}}
    ]
    cursor = db.page_views.aggregate(pipeline)
    device_data = await cursor.to_list(length=10)
    device_total = sum(d["count"] for d in device_data)
    device_breakdown = [
        DeviceStats(
            device_type=d["_id"] or "unknown",
            count=d["count"],
            percentage=round(d["count"] / device_total * 100, 1) if device_total > 0 else 0
        ) for d in device_data
    ]
    
    # Browser breakdown
    pipeline = [
        {"$match": {"timestamp": {"$gte": start_date}, "browser": {"$ne": None}}},
        {"$group": {"_id": "$browser", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
        {"$limit": 5}
    ]
    cursor = db.page_views.aggregate(pipeline)
    browser_data = await cursor.to_list(length=5)
    browser_total = sum(b["count"] for b in browser_data)
    browser_breakdown = [
        BrowserStats(
            browser=b["_id"] or "unknown",
            count=b["count"],
            percentage=round(b["count"] / browser_total * 100, 1) if browser_total > 0 else 0
        ) for b in browser_data
    ]
    
    # Geo breakdown (placeholder - would need GeoIP service)
    geo_breakdown = []
    
    return AnalyticsDashboard(
        summary=summary,
        views_over_time=views_over_time,
        top_pages=top_pages,
        top_posts=top_posts,
        device_breakdown=device_breakdown,
        browser_breakdown=browser_breakdown,
        geo_breakdown=geo_breakdown
    )


@router.get("/admin/realtime")
async def get_realtime_stats(current_user: dict = Depends(get_current_admin)):
    """Admin: Get realtime stats (last 30 minutes)"""
    thirty_mins_ago = datetime.utcnow() - timedelta(minutes=30)
    
    pipeline = [
        {"$match": {"timestamp": {"$gte": thirty_mins_ago}}},
        {"$group": {
            "_id": None,
            "active_sessions": {"$addToSet": "$session_id"},
            "page_views": {"$sum": 1}
        }}
    ]
    cursor = db.page_views.aggregate(pipeline)
    result = await cursor.to_list(length=1)
    
    if result:
        return {
            "active_users": len(result[0]["active_sessions"]),
            "page_views_30m": result[0]["page_views"]
        }
    return {"active_users": 0, "page_views_30m": 0}
