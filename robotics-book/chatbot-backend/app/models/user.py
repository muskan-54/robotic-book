"""
User model for authentication and personalization
"""

from sqlalchemy import Column, String, Boolean, Enum
from sqlalchemy.dialects.postgresql import ENUM as PG_ENUM
import enum

from .base import BaseModel


class SoftwareLevel(str, enum.Enum):
    """User's software engineering experience level"""
    BEGINNER = "beginner"
    INTERMEDIATE = "intermediate"
    ADVANCED = "advanced"


class RoboticsExperience(str, enum.Enum):
    """User's robotics experience"""
    NONE = "none"
    SOME = "some"
    EXTENSIVE = "extensive"


class LearningStyle(str, enum.Enum):
    """User's preferred learning style"""
    THEORY_FIRST = "theory-first"
    HANDS_ON = "hands-on"
    PROJECT_BASED = "project-based"


class Language(str, enum.Enum):
    """User's preferred language"""
    ENGLISH = "english"
    URDU = "urdu"


class User(BaseModel):
    """User account and profile"""
    __tablename__ = "users"

    # Authentication
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)

    # Profile information
    software_level = Column(
        PG_ENUM(SoftwareLevel),
        nullable=True,
        default=SoftwareLevel.BEGINNER
    )
    robotics_experience = Column(
        PG_ENUM(RoboticsExperience),
        nullable=True,
        default=RoboticsExperience.NONE
    )
    learning_style = Column(
        PG_ENUM(LearningStyle),
        nullable=True,
        default=LearningStyle.HANDS_ON
    )

    # Preferences
    preferred_language = Column(
        PG_ENUM(Language),
        nullable=False,
        default=Language.ENGLISH
    )
    personalization_enabled = Column(Boolean, nullable=False, default=True)

    # Status
    is_active = Column(Boolean, nullable=False, default=True)

    def __repr__(self):
        return f"<User(email={self.email}, level={self.software_level})>"
