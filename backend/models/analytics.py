from pydantic import BaseModel, Field
from typing import Optional, Dict, Any
from datetime import datetime
import uuid


class PageView(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    page_path: str
    page_title: Optional[str] = None
    referrer: Optional[str] = None
    user_agent: Optional[str] = None
    ip_address: Optional[str] = None
    country: Optional[str] = None
    city: Optional[str] = None
    device_type: Optional[str] = None  # desktop, mobile, tablet
    browser: Optional[str] = None
    os: Optional[str] = None
    session_id: Optional[str] = None
    user_id: Optional[str] = None
    timestamp: datetime = Field(default_factory=datetime.utcnow)


class AnalyticsSummary(BaseModel):
    total_views: int = 0
    unique_visitors: int = 0
    total_posts: int = 0
    total_projects: int = 0
    total_users: int = 0
    total_comments: int = 0
    new_contacts: int = 0


class PageStats(BaseModel):
    page_path: str
    views: int
    unique_visitors: int


class TimeSeriesData(BaseModel):
    date: str
    views: int
    visitors: int


class DeviceStats(BaseModel):
    device_type: str
    count: int
    percentage: float


class BrowserStats(BaseModel):
    browser: str
    count: int
    percentage: float


class GeoStats(BaseModel):
    country: str
    count: int
    percentage: float


class AnalyticsDashboard(BaseModel):
    summary: AnalyticsSummary
    views_over_time: list[TimeSeriesData] = []
    top_pages: list[PageStats] = []
    top_posts: list[Dict[str, Any]] = []
    device_breakdown: list[DeviceStats] = []
    browser_breakdown: list[BrowserStats] = []
    geo_breakdown: list[GeoStats] = []
