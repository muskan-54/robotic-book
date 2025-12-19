"""
JWT Authentication middleware for FastAPI
Validates tokens from Auth Service and provides current user context
"""

from fastapi import HTTPException, Security, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt, JWTError
from functools import lru_cache
from datetime import datetime, timedelta
import logging

from config import settings
from app.db.session import get_db
from app.models.user import User
from sqlalchemy.orm import Session

logger = logging.getLogger(__name__)

security = HTTPBearer()

# Token cache with 5-minute TTL for performance
_token_cache = {}
_cache_ttl = 300  # 5 minutes


def _clear_expired_cache():
    """Clear expired tokens from cache"""
    now = datetime.now().timestamp()
    expired_keys = [
        key for key, (timestamp, _) in _token_cache.items() if now - timestamp > _cache_ttl
    ]
    for key in expired_keys:
        del _token_cache[key]


def _get_cached_token(token: str) -> dict | None:
    """Get cached token payload if not expired"""
    _clear_expired_cache()
    if token in _token_cache:
        _, payload = _token_cache[token]
        return payload
    return None


def _cache_token(token: str, payload: dict):
    """Cache token payload"""
    _token_cache[token] = (datetime.now().timestamp(), payload)


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Security(security),
    db: Session = Depends(get_db),
) -> User:
    """
    Validate JWT token and return current user
    This dependency can be used on protected routes

    Usage:
        @router.get("/api/v1/profile")
        async def get_profile(current_user: User = Depends(get_current_user)):
            return current_user
    """
    token = credentials.credentials

    try:
        # Try to get from cache first
        cached_payload = _get_cached_token(token)
        if cached_payload:
            logger.debug(f"Token loaded from cache for user {cached_payload.get('sub')}")
            payload = cached_payload
        else:
            # Decode and verify JWT
            payload = jwt.decode(
                token,
                settings.SECRET_KEY,
                algorithms=[settings.ALGORITHM],
            )

            # Cache the decoded payload
            _cache_token(token, payload)

        # Extract user
         ID from token
        user_id: str = payload.get("sub")
        if user_id is None:
            logger.warning("Token missing 'sub' claim")
            raise HTTPException(status_code=401, detail="Invalid token")

    except JWTError as e:
        logger.warning(f"JWT verification failed: {e}")
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    except Exception as e:
        logger.error(f"Token verification error: {e}")
        raise HTTPException(status_code=401, detail="Token verification failed")

    # Fetch user from database
    try:
        user = db.query(User).filter(User.id == user_id).first()
        if user is None:
            logger.warning(f"User not found: {user_id}")
            raise HTTPException(status_code=401, detail="User not found")

        if not user.is_active:
            logger.warning(f"Inactive user attempted access: {user_id}")
            raise HTTPException(status_code=401, detail="User account is inactive")

        logger.debug(f"User authenticated: {user.email}")
        return user

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Database lookup error: {e}")
        raise HTTPException(status_code=500, detail="Authentication failed")


async def get_current_user_optional(
    credentials: HTTPAuthorizationCredentials | None = Security(security, scopes=[]),
    db: Session = Depends(get_db),
) -> User | None:
    """
    Optional authentication - returns user if token provided, None otherwise

    Usage:
        @router.get("/api/v1/chapters")
        async def list_chapters(current_user: User | None = Depends(get_current_user_optional)):
            # current_user is None for anonymous requests, User object for authenticated
            pass
    """
    if credentials is None:
        return None

    try:
        return await get_current_user(credentials, db)
    except HTTPException:
        return None


def clear_token_cache():
    """Clear all cached tokens (useful for testing or logout-all scenarios)"""
    global _token_cache
    _token_cache.clear()
    logger.info("Token cache cleared")


# Export for use in other modules
__all__ = [
    "get_current_user",
    "get_current_user_optional",
    "security",
    "clear_token_cache",
]
