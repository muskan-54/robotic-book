"""
Configuration management for ChatBot backend
Uses Google Gemini API for AI-powered chatbot
"""

import os
from functools import lru_cache
import logging
from dotenv import load_dotenv
from google.genai import Client as GenaiClient

# Load .env file
load_dotenv()


class Settings:
    """Application settings loaded from environment variables"""

    # FastAPI Settings
    API_TITLE: str = "Robotics Book ChatBot API"
    API_VERSION: str = "1.0.0"
    DEBUG: bool = os.getenv("DEBUG", "False").lower() == "true"

    # Server
    HOST: str = os.getenv("HOST", "0.0.0.0")
    PORT: int = int(os.getenv("PORT", 8000))

    # Database - SQLite
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL",
        "sqlite:///./robotics_book.db"
    )
    SQLALCHEMY_ECHO: bool = DEBUG

    # Google Gemini API
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    if not GEMINI_API_KEY:
        raise ValueError("GEMINI_API_KEY is not set in environment variables")

    # CORS
    CORS_ORIGINS: list = [
        "http://localhost:3000",
        "http://localhost:8000",
        "http://localhost:5173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:8000",
        "http://127.0.0.1:5173",
    ]
    if not DEBUG:
        CORS_ORIGINS.extend([
            "https://robotics-book.github.io",
            "https://robotics-book.pages.dev",
        ])

    # ChatBot Settings
    CHATBOT_MODEL: str = os.getenv("CHATBOT_MODEL", "gemini-2.0-flash")
    CHATBOT_MAX_TOKENS: int = 1024
    CHATBOT_TEMPERATURE: float = 0.7
    CHATBOT_MAX_RETRIES: int = 3
    CHATBOT_TIMEOUT: int = 30

    # Logging
    LOG_LEVEL: str = os.getenv("LOG_LEVEL", "INFO")


@lru_cache()
def get_settings() -> Settings:
    """Get cached settings instance"""
    return Settings()


# Global client instance - kept alive for the application lifetime
_gemini_client = None

def get_gemini_client():
    """Get or create the Gemini client instance"""
    global _gemini_client
    if _gemini_client is None:
        settings = get_settings()
        # Log masked API key presence for troubleshooting (do not log full key)
        logger = logging.getLogger('chatbot.config')
        try:
            masked = settings.GEMINI_API_KEY[:4] + '...' + settings.GEMINI_API_KEY[-4:]
        except Exception:
            masked = '<unavailable>'
        logger.info(f'Using GEMINI_API_KEY: {masked}')

        # Create a Client instance from the new google.genai SDK
        _gemini_client = GenaiClient(api_key=settings.GEMINI_API_KEY)
    return _gemini_client


# For easy access
settings = get_settings()
gemini_client = get_gemini_client()
