"""
GPT API Endpoints (Powered by Groq - FREE & FAST!)
Provides AI-powered prompt parsing and configuration suggestions
"""
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from typing import Dict, Any, Optional, List
from app.db.models import User
from app.api.v1.endpoints.auth import get_current_user
from app.services.gpt_service import gpt_service
import logging

logger = logging.getLogger(__name__)

router = APIRouter()


class PromptParseRequest(BaseModel):
    """Request to parse a natural language prompt"""
    prompt: str = Field(..., min_length=3, max_length=1000, description="Natural language prompt")
    context: Optional[Dict[str, Any]] = Field(None, description="Optional context")


class PromptParseResponse(BaseModel):
    """Response from prompt parsing"""
    dataset_type: str
    understanding: str
    spec: Dict[str, Any]
    suggestions: List[str]
    confidence: str
    source: str


class ConfigSuggestionRequest(BaseModel):
    """Request for configuration suggestions"""
    use_case: str = Field(..., min_length=3, max_length=500)
    dataset_type: str = Field(..., pattern="^(bank|credit_card|nse)$")


class ConfigSuggestionResponse(BaseModel):
    """Response with configuration suggestions"""
    config: Dict[str, Any]
    reasoning: str
    alternatives: Optional[List[str]] = None


class GPTStatusResponse(BaseModel):
    """GPT service status"""
    available: bool
    model: Optional[str] = None
    message: str


@router.get("/status", response_model=GPTStatusResponse)
async def get_gpt_status(
    current_user: User = Depends(get_current_user)
):
    """
    Check if Groq AI service is available
    """
    available = gpt_service.is_available()
    
    return GPTStatusResponse(
        available=available,
        model=gpt_service.model if available else None,
        message="Groq AI service is ready (FREE & FAST!)" if available else "Groq not configured (using fallback parser)"
    )


@router.post("/parse-prompt", response_model=PromptParseResponse)
async def parse_prompt(
    request: PromptParseRequest,
    current_user: User = Depends(get_current_user)
):
    """
    Parse natural language prompt into dataset specification
    
    Uses Groq AI (FREE & FAST!) to understand user intent and extract parameters.
    Falls back to regex parsing if Groq is unavailable.
    
    **Example prompts:**
    - "Generate 5000 credit card transactions with high fraud"
    - "1000 German bank transactions for Q1 2024"
    - "Stock market data with high volatility, 2000 minutes"
    """
    try:
        # Add user ID to context
        context = request.context or {}
        context["user_id"] = current_user.id
        
        # Parse prompt using GPT
        result = await gpt_service.parse_prompt(
            user_prompt=request.prompt,
            context=context
        )
        
        logger.info(f"User {current_user.id} parsed prompt: {request.prompt[:50]}...")
        
        return PromptParseResponse(**result)
    
    except Exception as e:
        logger.error(f"Error parsing prompt: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to parse prompt: {str(e)}"
        )


@router.post("/suggest-config", response_model=ConfigSuggestionResponse)
async def suggest_configuration(
    request: ConfigSuggestionRequest,
    current_user: User = Depends(get_current_user)
):
    """
    Get AI-powered configuration suggestions based on use case
    
    Provides optimal parameter recommendations for specific scenarios.
    
    **Example use cases:**
    - "Train fraud detection model"
    - "Backtest trading strategy"
    - "Performance testing"
    - "Privacy-safe data sharing"
    """
    try:
        result = await gpt_service.suggest_configuration(
            use_case=request.use_case,
            dataset_type=request.dataset_type
        )
        
        logger.info(f"User {current_user.id} requested config for: {request.use_case[:30]}...")
        
        return ConfigSuggestionResponse(**result)
    
    except Exception as e:
        logger.error(f"Error suggesting configuration: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to suggest configuration: {str(e)}"
        )


@router.get("/health")
async def health_check():
    """
    Health check endpoint (no auth required)
    """
    return {
        "status": "healthy",
        "service": "groq-ai",
        "gpt_available": gpt_service.is_available(),
        "message": "Powered by Groq (FREE & FAST!)"
    }
