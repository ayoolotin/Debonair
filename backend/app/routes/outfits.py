from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.schemas import (
    GenerateOutfitRequest,
    GenerateOutfitResponse,
    OutfitResponse,
    OutfitItemResponse
)
from app.services.outfit_engine import outfit_engine
from app import crud
import logging
import json

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/outfits", tags=["outfits"])


@router.post("/generate", response_model=GenerateOutfitResponse)
def generate_outfits(
    request: GenerateOutfitRequest,
    db: Session = Depends(get_db)
):
    """
    Generate outfit suggestions for a selected item.
    
    Returns at least 3 outfit combinations based on:
    - Rule constraints (max 1 outer, mandatory top+bottom)
    - Color harmony (RGB distance < 120)
    - Diversity scoring
    """
    # Get the query item
    query_item = crud.get_wardrobe_item(db, request.query_item_id)
    
    if not query_item:
        raise HTTPException(status_code=404, detail="Query item not found")
    
    # Get all wardrobe items
    all_items = crud.get_all_wardrobe_items(db)
    
    if len(all_items) < 3:
        raise HTTPException(
            status_code=400,
            detail="Not enough items in wardrobe to generate outfits (minimum 3 required)"
        )
    
    logger.info(f"Generating outfits for item: {query_item.name}")
    
    # Generate outfits
    outfit_combinations = outfit_engine.generate_outfits(query_item, all_items)
    
    if len(outfit_combinations) < outfit_engine.min_outfits:
        raise HTTPException(
            status_code=400,
            detail=f"Could not generate enough outfits (minimum {outfit_engine.min_outfits} required). Try adding more items to your wardrobe."
        )
    
    # Create outfit responses
    outfits = []
    for outfit_items, rule_tags, score in outfit_combinations:
        # Store outfit in database
        item_ids = [item.id for item in outfit_items]
        outfit = crud.create_outfit(
            db,
            item_ids=item_ids,
            query_item_id=query_item.id,
            rule_tags=json.dumps(rule_tags)
        )
        
        # Generate description
        description = outfit_engine.generate_outfit_description(outfit_items, rule_tags)
        
        # Convert items to response format
        outfit_item_responses = []
        for item in outfit_items:
            outfit_item_responses.append(
                OutfitItemResponse(
                    id=item.id,
                    name=item.name,
                    category=item.category,
                    color_hex=item.color_hex,
                    image_path=f"/uploads/{item.image_path}"
                )
            )
        
        outfits.append(
            OutfitResponse(
                id=outfit.id,
                items=outfit_item_responses,
                rule_tags=rule_tags,
                description=description
            )
        )
    
    logger.info(f"Generated {len(outfits)} outfits")
    
    return GenerateOutfitResponse(outfits=outfits)
