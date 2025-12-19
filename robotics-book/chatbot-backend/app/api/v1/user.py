"""
User profile and background endpoints - no authentication required
"""

from fastapi import APIRouter, HTTPException
from sqlalchemy.orm import Session

from app.db.session import get_db
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1/user", tags=["User"])


__all__ = ["router"]
