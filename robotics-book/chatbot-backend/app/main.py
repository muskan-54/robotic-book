"""
FastAPI application entry point
Configures middleware, routes, and exception handlers
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import logging

from config import settings
from app.db.session import create_all_tables, verify_database_connection
from app.api.v1 import v1_router

# Configure logging
logging.basicConfig(
    level=settings.LOG_LEVEL,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Create FastAPI app
app = FastAPI(
    title=settings.API_TITLE,
    version=settings.API_VERSION,
    debug=settings.DEBUG,
    openapi_url="/openapi.json",
    docs_url="/docs",
    redoc_url="/redoc",
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Startup event
@app.on_event("startup")
async def startup_event():
    """Initialize database and tables on startup"""
    logger.info("🚀 FastAPI startup...")
    try:
        # Verify database connection
        is_connected = await verify_database_connection()
        if is_connected:
            # Create tables
            create_all_tables()
            logger.info("✅ Database initialized successfully")
        else:
            logger.warning("⚠️  Database connection unavailable - proceeding without database")
    except Exception as e:
        logger.warning(f"⚠️  Database startup warning: {e} - proceeding without database")


# Shutdown event
@app.on_event("shutdown")
async def shutdown_event():
    """Clean up on shutdown"""
    logger.info("🛑 FastAPI shutdown...")


# Health check endpoint
@app.get("/health")
async def health_check():
    """Simple health check endpoint"""
    return {
        "status": "healthy",
        "service": "robotics-book-chatbot",
        "version": settings.API_VERSION,
    }


# Include V1 API routes
app.include_router(v1_router, prefix="/api/v1")


# API Routes root
@app.get("/api/v1")
async def api_root():
    """API v1 root endpoint with documentation"""
    return {
        "service": "Robotics Book ChatBot API",
        "version": "1.0.0",
        "documentation": "/docs",
        "endpoints": {
            "chapters": {
                "list": {
                    "get": "GET /api/v1/chapters",
                    "description": "List all chapters"
                },
                "get": {
                    "get": "GET /api/v1/chapters/{chapter_id}",
                    "description": "Get specific chapter"
                },
                "personalize": {
                    "post": "POST /api/v1/chapters/{chapter_id}/personalize",
                    "description": "Get personalized chapter content (optional parameters: software_level, learning_style, preferred_language)"
                }
            },
        }
    }


# Exception handlers
@app.exception_handler(Exception)
async def general_exception_handler(request, exc):
    """Handle uncaught exceptions"""
    logger.error(f"Unhandled exception: {exc}", exc_info=True)
    return {
        "error": "Internal server error",
        "detail": str(exc) if settings.DEBUG else "An error occurred"
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        app,
        host=settings.HOST,
        port=settings.PORT,
        log_level=settings.LOG_LEVEL.lower(),
    )
