from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.schemas import FeedbackRequest, FeedbackResponse
from app import crud
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/feedback", tags=["feedback"])


@router.post("", response_model=FeedbackResponse)
def submit_feedback(
    feedback: FeedbackRequest,
    db: Session = Depends(get_db)
):
    """
    Submit user feedback for an item or outfit.
    
    Captures:
    - Rating (1-5 stars)
    - Like/dislike (thumbs up/down)
    """
    # Validate that at least one feedback type is provided
    if feedback.rating is None and feedback.liked is None:
        raise HTTPException(
            status_code=400,
            detail="At least one feedback type (rating or liked) must be provided"
        )
    
    # Create feedback entry
    feedback_entry = crud.create_feedback(
        db,
        item_id=feedback.item_id,
        outfit_id=feedback.outfit_id,
        rating=feedback.rating,
        liked=feedback.liked
    )
    
    logger.info(f"Feedback submitted: {feedback_entry.id}")
    
    return feedback_entry
