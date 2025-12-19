"""
Chapter content and personalization endpoints
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from uuid import UUID

from app.db.session import get_db
from app.models.chapter import Chapter
from app.models.user import User
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1/chapters", tags=["Chapters"])


@router.get("", response_model=dict)
async def list_chapters(
    module_id: int | None = None,
    db: Session = Depends(get_db),
):
    """
    List all chapters or filter by module
    No authentication required

    Query Parameters:
    - module_id: Optional module ID to filter chapters (1-4)

    Returns:
        List of chapters with metadata
    """
    try:
        query = db.query(Chapter)

        if module_id is not None:
            query = query.filter(Chapter.module_id == module_id)

        chapters = query.order_by(Chapter.module_id, Chapter.week).all()

        return {
            "success": True,
            "count": len(chapters),
            "chapters": [
                {
                    "id": str(chapter.id),
                    "module_id": chapter.module_id,
                    "week": chapter.week,
                    "title": chapter.title,
                    "has_personalization": bool(chapter.personalization_variants),
                    "languages": ["en", "ur"] if chapter.content_urdu else ["en"],
                }
                for chapter in chapters
            ],
        }

    except Exception as e:
        logger.error(f"Failed to list chapters: {e}")
        raise HTTPException(status_code=500, detail="Failed to retrieve chapters")


@router.get("/{chapter_id}", response_model=dict)
async def get_chapter(
    chapter_id: UUID,
    db: Session = Depends(get_db),
):
    """
    Get a specific chapter's content
    No authentication required

    Returns:
        Chapter with full content
    """
    try:
        chapter = db.query(Chapter).filter(Chapter.id == chapter_id).first()

        if not chapter:
            raise HTTPException(status_code=404, detail="Chapter not found")

        return {
            "success": True,
            "chapter": {
                "id": str(chapter.id),
                "module_id": chapter.module_id,
                "week": chapter.week,
                "title": chapter.title,
                "content_en": chapter.content_en,
                "content_urdu": chapter.content_urdu,
                "tags": chapter.tags or [],
                "has_personalization": bool(chapter.personalization_variants),
                "created_at": chapter.created_at.isoformat() if chapter.created_at else None,
                "updated_at": chapter.updated_at.isoformat() if chapter.updated_at else None,
            },
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to get chapter {chapter_id}: {e}")
        raise HTTPException(status_code=500, detail="Failed to retrieve chapter")


@router.post("/{chapter_id}/personalize", response_model=dict)
async def personalize_chapter(
    chapter_id: UUID,
    software_level: str | None = None,
    learning_style: str | None = None,
    preferred_language: str = "en",
    db: Session = Depends(get_db),
):
    """
    Get personalized version of a chapter based on background parameters
    No authentication required - personalization is optional

    Query Parameters:
    - software_level: "beginner" | "intermediate" | "advanced" (optional)
    - learning_style: "theory-first" | "hands-on" | "project-based" (optional)
    - preferred_language: "en" | "ur" (default: "en")

    Personalization Logic:
    1. If software_level + learning_style provided, tries exact variant match
    2. Falls back to software_level only if exact variant not found
    3. Falls back to default content if no variants exist
    4. Applies language preference (English/Urdu)

    Returns:
        Personalized content with variant metadata
    """
    try:
        # Fetch chapter
        chapter = db.query(Chapter).filter(Chapter.id == chapter_id).first()

        if not chapter:
            raise HTTPException(status_code=404, detail="Chapter not found")

        # If no personalization params provided, return default content
        if not software_level and not learning_style:
            content = chapter.content_en
            variant_used = "default"
            personalized = False
        else:
            # Get personalization variants
            variants = chapter.personalization_variants or {}

            if not variants:
                logger.debug(f"No personalization variants for chapter {chapter.id}")
                content = chapter.content_en
                variant_used = "default"
                personalized = False
            else:
                content = None
                variant_used = None

                # Try to find exact variant match if both params provided
                if software_level and learning_style:
                    variant_key = f"{software_level}_{learning_style}"
                    content = variants.get(variant_key)
                    variant_used = variant_key if content else None

                # Fallback 1: Try software_level only
                if not content and software_level:
                    content = variants.get(software_level)
                    variant_used = software_level if content else None

                # Fallback 2: Use default
                if not content:
                    content = chapter.content_en
                    variant_used = "default"

                personalized = variant_used != "default"

                logger.info(
                    f"Personalized chapter {chapter.id} with variant {variant_used}"
                )

        # Apply language preference
        language = "en"
        if preferred_language == "ur" and chapter.content_urdu:
            content = chapter.content_urdu
            language = "ur"

        return {
            "success": True,
            "content": content,
            "personalized": personalized,
            "variant_used": variant_used,
            "language": language,
            "chapter": {
                "id": str(chapter.id),
                "title": chapter.title,
                "module_id": chapter.module_id,
                "week": chapter.week,
            },
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to personalize chapter {chapter_id}: {e}")
        raise HTTPException(status_code=500, detail="Failed to personalize content")


__all__ = ["router"]
