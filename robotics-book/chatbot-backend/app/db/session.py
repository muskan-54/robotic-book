"""
Database session management for FastAPI
Provides SQLAlchemy session factory and dependency injection
"""

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, Session
from sqlalchemy import text
from config import settings
import logging

logger = logging.getLogger(__name__)

# Create database engine with connection pooling
# SQLite uses different connection pool settings than PostgreSQL
engine_kwargs = {
    "echo": settings.SQLALCHEMY_ECHO,
    "pool_pre_ping": True,
}

if settings.DATABASE_URL.startswith("sqlite"):
    # SQLite specific settings
    engine = create_engine(
        settings.DATABASE_URL,
        **engine_kwargs,
        connect_args={"check_same_thread": False},
    )
else:
    # PostgreSQL and other databases
    engine_kwargs.update({
        "pool_size": 20,
        "max_overflow": 40,
        "pool_recycle": 3600,
        "pool_timeout": 30,
        "connect_args": {"connect_timeout": 10},
    })
    engine = create_engine(settings.DATABASE_URL, **engine_kwargs)

# Create session factory
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
)


def get_db() -> Session:
    """
    Dependency for FastAPI to get database session
    Auto-closes session after request completes
    """
    db = SessionLocal()
    try:
        yield db
    except Exception as e:
        logger.error(f"Database error: {e}")
        db.rollback()
        raise
    finally:
        db.close()


def create_all_tables():
    """Create all database tables from models"""
    from app.models.base import Base
    Base.metadata.create_all(bind=engine)
    logger.info("Database tables created/verified")


async def verify_database_connection() -> bool:
    """Verify database connection is working"""
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        logger.info("Database connection verified")
        return True
    except Exception as e:
        logger.error(f"Database connection failed: {e}")
        return False
