from fastapi import APIRouter, HTTPException, status, Depends
from datetime import datetime, timedelta
from models.user import (
    UserCreate, UserLogin, UserInDB, UserResponse, UserRole
)
from utils.auth import (
    get_password_hash, verify_password, create_access_token,
    create_refresh_token, decode_token, get_current_user
)
from motor.motor_asyncio import AsyncIOMotorClient
import os

router = APIRouter(prefix="/auth", tags=["Authentication"])

# Get database
mongo_url = os.environ.get('MONGO_URL')
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get('DB_NAME', 'neverstare')]


@router.post("/signup", response_model=dict)
async def signup(user_data: UserCreate):
    """Register a new user"""
    # Check if email exists
    existing_user = await db.users.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Check if username exists
    existing_username = await db.users.find_one({"username": user_data.username})
    if existing_username:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already taken"
        )
    
    # Create user
    user = UserInDB(
        email=user_data.email,
        username=user_data.username,
        full_name=user_data.full_name,
        hashed_password=get_password_hash(user_data.password),
        role=UserRole.USER
    )
    
    await db.users.insert_one(user.dict())
    
    # Generate tokens
    access_token = create_access_token({
        "sub": user.id,
        "email": user.email,
        "role": user.role.value,
        "username": user.username
    })
    refresh_token = create_refresh_token({"sub": user.id})
    
    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
        "user": UserResponse(**user.dict()).dict()
    }


@router.post("/login", response_model=dict)
async def login(credentials: UserLogin):
    """Login user"""
    user = await db.users.find_one({"email": credentials.email})
    
    if not user or not verify_password(credentials.password, user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    
    if not user.get("is_active", True):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is disabled"
        )
    
    # Generate tokens
    access_token = create_access_token({
        "sub": user["id"],
        "email": user["email"],
        "role": user["role"],
        "username": user["username"]
    })
    refresh_token = create_refresh_token({"sub": user["id"]})
    
    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
        "user": {
            "id": user["id"],
            "email": user["email"],
            "username": user["username"],
            "full_name": user.get("full_name"),
            "role": user["role"],
            "is_active": user.get("is_active", True),
            "created_at": user["created_at"],
            "avatar_url": user.get("avatar_url"),
            "bio": user.get("bio")
        }
    }


@router.post("/admin/login", response_model=dict)
async def admin_login(credentials: UserLogin):
    """Login admin user"""
    user = await db.users.find_one({"email": credentials.email})
    
    if not user or not verify_password(credentials.password, user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    
    if user.get("role") != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required"
        )
    
    if not user.get("is_active", True):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is disabled"
        )
    
    # Generate tokens
    access_token = create_access_token({
        "sub": user["id"],
        "email": user["email"],
        "role": user["role"],
        "username": user["username"]
    })
    refresh_token = create_refresh_token({"sub": user["id"]})
    
    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
        "user": {
            "id": user["id"],
            "email": user["email"],
            "username": user["username"],
            "full_name": user.get("full_name"),
            "role": user["role"],
            "is_active": user.get("is_active", True),
            "created_at": user["created_at"],
            "avatar_url": user.get("avatar_url")
        }
    }


@router.post("/refresh", response_model=dict)
async def refresh_token(refresh_token: str):
    """Refresh access token"""
    payload = decode_token(refresh_token)
    
    if payload.get("type") != "refresh":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token type"
        )
    
    user_id = payload.get("sub")
    user = await db.users.find_one({"id": user_id})
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found"
        )
    
    access_token = create_access_token({
        "sub": user["id"],
        "email": user["email"],
        "role": user["role"],
        "username": user["username"]
    })
    
    return {
        "access_token": access_token,
        "token_type": "bearer"
    }


@router.get("/me", response_model=dict)
async def get_me(current_user: dict = Depends(get_current_user)):
    """Get current user profile"""
    user = await db.users.find_one({"id": current_user["user_id"]})
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    return {
        "id": user["id"],
        "email": user["email"],
        "username": user["username"],
        "full_name": user.get("full_name"),
        "role": user["role"],
        "is_active": user.get("is_active", True),
        "created_at": user["created_at"],
        "avatar_url": user.get("avatar_url"),
        "bio": user.get("bio"),
        "favorites": user.get("favorites", [])
    }


@router.post("/admin/create", response_model=dict)
async def create_admin(user_data: UserCreate, current_user: dict = Depends(get_current_user)):
    """Create a new admin user (only existing admins can do this)"""
    # Check if requester is admin
    if current_user.get("role") != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required"
        )
    
    # Check if email exists
    existing_user = await db.users.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Create admin user
    user = UserInDB(
        email=user_data.email,
        username=user_data.username,
        full_name=user_data.full_name,
        hashed_password=get_password_hash(user_data.password),
        role=UserRole.ADMIN
    )
    
    await db.users.insert_one(user.dict())
    
    return {
        "message": "Admin user created successfully",
        "user": UserResponse(**user.dict()).dict()
    }


# Initialize first admin if none exists
@router.post("/init-admin", response_model=dict)
async def init_admin(user_data: UserCreate):
    """Initialize first admin user (only works if no admins exist)"""
    # Check if any admin exists
    existing_admin = await db.users.find_one({"role": "admin"})
    if existing_admin:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Admin already exists. Use admin login."
        )
    
    # Check if email exists
    existing_user = await db.users.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Create admin user
    user = UserInDB(
        email=user_data.email,
        username=user_data.username,
        full_name=user_data.full_name,
        hashed_password=get_password_hash(user_data.password),
        role=UserRole.ADMIN
    )
    
    await db.users.insert_one(user.dict())
    
    # Generate tokens
    access_token = create_access_token({
        "sub": user.id,
        "email": user.email,
        "role": user.role.value,
        "username": user.username
    })
    refresh_token = create_refresh_token({"sub": user.id})
    
    return {
        "message": "First admin created successfully",
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
        "user": UserResponse(**user.dict()).dict()
    }
