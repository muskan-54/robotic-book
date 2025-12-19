"""
Chat API endpoint for the robotics course assistant
Uses Google Gemini API
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import logging
from config import gemini_client, settings

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/chat", tags=["chat"])


class ChatMessage(BaseModel):
    """User message to the chatbot"""
    message: str
    conversation_id: str = None


class ChatResponse(BaseModel):
    """Response from the chatbot"""
    response: str
    conversation_id: str = None


# System prompt for the robotics course assistant
SYSTEM_PROMPT = """You are an expert robotics course assistant for the "Robotics: From Theory to Practice" course.
Your role is to help students understand course content, guide them through projects, and answer questions about:

1. **ROS 2 (Robot Operating System)** - Nodes, topics, services, launch files, distributed systems
2. **Perception Pipeline** - SLAM, computer vision, 3D reconstruction, real-time processing
3. **Voice-to-Action Systems** - Speech recognition (Whisper), intent classification, NLP
4. **Autonomous Robotics** - Decision-making, control systems, sensor fusion
5. **Course Projects** - Multi-node systems, SLAM implementation, voice parsers, capstone projects

Course Structure:
- Module 1: ROS 2 Mastery
- Module 3: Perception Pipeline
- Module 4: Voice-to-Action
- Final: Autonomous Humanoid Capstone

Be helpful, encouraging, and provide practical guidance. If asked about topics outside the course, politely redirect to course content.
Keep responses concise but informative. Use examples and break down complex concepts."""


@router.post("/", response_model=ChatResponse)
async def chat(chat_message: ChatMessage):
    """
    Chat endpoint using Google Gemini API

    Processes user messages and returns AI-powered responses about the robotics course.
    """
    try:
        if not chat_message.message.strip():
            raise HTTPException(status_code=400, detail="Message cannot be empty")

        logger.info(f"Processing chat: {chat_message.message[:100]}")

        # Compose the prompt by prepending the system instruction
        contents = SYSTEM_PROMPT + "\n\n" + chat_message.message

        # Generate response using the new google.genai Client API
        response = gemini_client.models.generate_content(
            model=settings.CHATBOT_MODEL,
            contents=contents,
        )

        # Extract the response text
        response_text = response.text if response and response.text else "I couldn't generate a response. Please try again."

        logger.info(f"Chat response generated successfully")

        return ChatResponse(
            response=response_text,
            conversation_id=chat_message.conversation_id
        )

    except HTTPException:
        raise
    except Exception as e:
        error_msg = str(e)
        logger.error(f"Chat error: {error_msg}")

        # Handle rate limiting (common with free API)
        if "429" in error_msg or "quota" in error_msg.lower():
            raise HTTPException(
                status_code=429,
                detail="API rate limit reached. Please try again in a moment."
            )
        # Handle authentication errors
        elif "401" in error_msg or "unauthorized" in error_msg.lower():
            raise HTTPException(
                status_code=401,
                detail="API authentication failed. Check your Gemini API key."
            )
        # Generic error
        else:
            raise HTTPException(
                status_code=500,
                detail="Error processing chat. Please try again."
            )
