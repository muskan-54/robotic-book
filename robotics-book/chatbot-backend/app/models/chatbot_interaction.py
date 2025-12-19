"""
ChatBot Interaction model for tracking queries and responses
"""

from sqlalchemy import Column, String, Text, UUID, JSON, ForeignKey, Float, Boolean, Integer
from sqlalchemy.dialects.postgresql import ENUM as PG_ENUM
import enum

from .base import BaseModel


class QueryLanguage(str, enum.Enum):
    """Language of the query"""
    ENGLISH = "english"
    URDU = "urdu"


class ChatBotInteraction(BaseModel):
    """Stores ChatBot queries and responses for analytics and debugging"""
    __tablename__ = "chatbot_interactions"

    # User (nullable for anonymous queries)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True, index=True)

    # Query details
    query = Column(Text, nullable=False)
    query_language = Column(PG_ENUM(QueryLanguage), nullable=False, default=QueryLanguage.ENGLISH)
    selected_text = Column(Text, nullable=True)  # If user selected text from chapter

    # Response
    response = Column(Text, nullable=False)
    confidence_score = Column(Float, nullable=True)  # LLM confidence 0.0-1.0

    # Citations (which chapters were referenced)
    # Example: [{"chapter_id": "uuid", "section": "Week 6", "relevance": 0.95}]
    cited_chapters = Column(JSON, nullable=True, default=[])

    # Follow-up
    follow_up_suggested = Column(Boolean, nullable=False, default=False)

    # Metadata
    response_latency_ms = Column(Integer, nullable=True)  # How long did response take?

    def __repr__(self):
        return f"<Interaction(user_id={self.user_id}, lang={self.query_language})>"
