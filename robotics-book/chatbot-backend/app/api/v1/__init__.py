"""V1 API routes"""

from fastapi import APIRouter
from . import user, chapters, chat

v1_router = APIRouter()

# Include subrouters
v1_router.include_router(user.router)
v1_router.include_router(chapters.router)
v1_router.include_router(chat.router)

__all__ = ["v1_router"]
