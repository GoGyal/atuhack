from fastapi import FastAPI
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path

# Load environment variables
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get('DB_NAME', 'neverstare')]

# Create the main app
app = FastAPI(
    title="Neverstare API",
    description="Backend API for Neverstare Portfolio",
    version="1.0.0"
)

# Import routes
from routes.auth import router as auth_router
from routes.blog import router as blog_router
from routes.projects import router as projects_router
from routes.skills import router as skills_router
from routes.contact import router as contact_router
from routes.analytics import router as analytics_router
from routes.users import router as users_router

# Include all routers with /api prefix
app.include_router(auth_router, prefix="/api")
app.include_router(blog_router, prefix="/api")
app.include_router(projects_router, prefix="/api")
app.include_router(skills_router, prefix="/api")
app.include_router(contact_router, prefix="/api")
app.include_router(analytics_router, prefix="/api")
app.include_router(users_router, prefix="/api")

# Health check endpoint
@app.get("/api/")
async def root():
    return {"message": "Neverstare API is running", "version": "1.0.0"}

@app.get("/api/health")
async def health_check():
    return {"status": "healthy"}

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("startup")
async def startup_db_client():
    # Create indexes for better query performance
    await db.users.create_index("email", unique=True)
    await db.users.create_index("username", unique=True)
    await db.users.create_index("id", unique=True)
    await db.blog_posts.create_index("slug", unique=True)
    await db.blog_posts.create_index("id", unique=True)
    await db.blog_posts.create_index([("status", 1), ("published_at", -1)])
    await db.projects.create_index("id", unique=True)
    await db.skills.create_index("id", unique=True)
    await db.contacts.create_index("id", unique=True)
    await db.contacts.create_index([("status", 1), ("created_at", -1)])
    await db.page_views.create_index([("timestamp", -1)])
    await db.page_views.create_index("session_id")
    await db.comments.create_index([("post_id", 1), ("created_at", -1)])
    logger.info("Database indexes created")

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
