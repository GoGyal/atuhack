from user_agents import parse
from typing import Optional, Dict
import hashlib


def parse_user_agent(user_agent_string: Optional[str]) -> Dict[str, Optional[str]]:
    """Parse user agent string to extract device, browser, and OS info"""
    if not user_agent_string:
        return {
            "device_type": None,
            "browser": None,
            "os": None
        }
    
    try:
        user_agent = parse(user_agent_string)
        
        # Determine device type
        if user_agent.is_mobile:
            device_type = "mobile"
        elif user_agent.is_tablet:
            device_type = "tablet"
        else:
            device_type = "desktop"
        
        return {
            "device_type": device_type,
            "browser": user_agent.browser.family,
            "os": user_agent.os.family
        }
    except:
        return {
            "device_type": "unknown",
            "browser": "unknown",
            "os": "unknown"
        }


def generate_session_id(ip: str, user_agent: str) -> str:
    """Generate a session ID based on IP and user agent"""
    data = f"{ip}-{user_agent}"
    return hashlib.md5(data.encode()).hexdigest()


def get_client_ip(request) -> str:
    """Get client IP from request, handling proxies"""
    forwarded = request.headers.get("X-Forwarded-For")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"
