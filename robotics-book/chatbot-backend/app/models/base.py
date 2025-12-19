"""
Base model for all SQLAlchemy models
Includes common fields: id, created_at, updated_at
"""

from datetime import datetime
from sqlalchemy import Column, DateTime, UUID, func
from sqlalchemy.ext.declarative import declarative_base
import uuid

Base = declarative_base()


class BaseModel(Base):
    """Base model with common timestamp fields"""
    __abstract__ = True

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow, server_default=func.now())
    updated_at = Column(DateTime, nullable=False, default=datetime.utcnow, onupdate=datetime.utcnow, server_default=func.now())

    def __repr__(self):
        return f"<{self.__class__.__name__}(id={self.id})>"
