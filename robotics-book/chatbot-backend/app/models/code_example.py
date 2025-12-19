"""
Code Example model for tracking code snippets in chapters
"""

from sqlalchemy import Column, String, Text, UUID, ForeignKey, Boolean, Integer, JSON
from sqlalchemy.dialects.postgresql import ENUM as PG_ENUM
import enum

from .base import BaseModel


class CodeLanguage(str, enum.Enum):
    """Programming language of the code example"""
    PYTHON = "python"
    BASH = "bash"
    URDF = "urdf"
    XML = "xml"
    JSON = "json"
    YAML = "yaml"


class CodeExample(BaseModel):
    """Executable code examples embedded in chapters"""
    __tablename__ = "code_examples"

    # Reference
    chapter_id = Column(UUID(as_uuid=True), ForeignKey("chapters.id"), nullable=False, index=True)

    # Code details
    language = Column(PG_ENUM(CodeLanguage), nullable=False)
    code = Column(Text, nullable=False)
    description = Column(Text, nullable=True)  # What does this code do?

    # Executability
    is_executable = Column(Boolean, nullable=False, default=True)
    expected_output = Column(Text, nullable=True)  # Expected output when run

    # Metadata
    line_number_start = Column(Integer, nullable=True)  # Line # in chapter
    version = Column(String(50), nullable=True)  # e.g., "1.0", "ROS 2 Humble"
    tags = Column(JSON, nullable=True, default=[])  # ["example", "ros2", "python"]

    def __repr__(self):
        return f"<CodeExample(lang={self.language}, chapter_id={self.chapter_id})>"
