"""
Chapter model for book content
"""

from sqlalchemy import Column, String, Integer, Text, JSON
from .base import BaseModel


class Chapter(BaseModel):
    """Book chapter/section"""
    __tablename__ = "chapters"

    # Basic info
    module_id = Column(Integer, nullable=False, index=True)  # 1-4 for 4 modules
    week = Column(Integer, nullable=False, index=True)  # 1-13 for weeks
    title = Column(String(255), nullable=False)
    section = Column(String(255), nullable=True)  # Sub-section name

    # Content
    content_en = Column(Text, nullable=False)  # English markdown content
    content_urdu = Column(Text, nullable=True)  # Urdu markdown content

    # Personalization: JSON mapping of background → content variants
    # Example: {"beginner": "Simplified explanation...", "advanced": "Advanced explanation..."}
    personalization_variants = Column(JSON, nullable=True, default={})

    # Metadata
    order = Column(Integer, nullable=False)  # Display order within module
    tags = Column(JSON, nullable=True, default=[])  # ["ros2", "nodes", "topics"]

    def __repr__(self):
        return f"<Chapter(module={self.module_id}, week={self.week}, title={self.title[:30]})>"
