from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.schemas import (
    GenerateOutfitRequest,
    CreateManualOutfitRequest,
    GenerateOutfitResponse,
    OutfitResponse,
    OutfitItemResponse,
    GetOutfitsResponse
)
from app.services.outfit_engine import outfit_engine
from app import crud
import logging
import json

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/outfits", tags=["outfits"])


@router.get("", response_model=GetOutfitsResponse)
def get_saved_outfits(db: Session = Depends(get_db)):
    """Retrieve all saved outfits, ordered by newest first."""
    saved_outfits = crud.get_all_outfits(db)
    
    outfit_responses = []
    for outfit in saved_outfits:
        if not outfit.items:
            continue
            
        items = [
            OutfitItemResponse(
                id=item.id,
                name=item.name,
                category=item.category,
                color_hex=item.color_hex,
                image_path=f"/uploads/{item.image_path}"
            )
            for item in outfit.items
        ]
        
        # safely parse rule tags
        rule_tags = []
        if outfit.rule_tags:
            try:
                rule_tags = json.loads(outfit.rule_tags)
            except json.JSONDecodeError:
                pass
                
        # Generate on-the-fly description if none stored (the generation endpoint saves items, but descriptions are ephemeral right now so we recreate it)
        description = outfit_engine.generate_outfit_description(outfit.items, rule_tags)
        title = outfit_engine.generate_outfit_title(outfit.items, rule_tags)
        
        outfit_responses.append(
            OutfitResponse(
                id=outfit.id,
                items=items,
                rule_tags=rule_tags,
                title=title,
                description=description
            )
        )
        
    return GetOutfitsResponse(outfits=outfit_responses)


@router.post("/manual", response_model=OutfitResponse)
def create_manual_outfit(
    request: CreateManualOutfitRequest,
    db: Session = Depends(get_db)
):
    """Create and save a manually assembled outfit from wardrobe items."""
    unique_ids = list(dict.fromkeys(request.item_ids))
    items = []
    for item_id in unique_ids:
        item = crud.get_wardrobe_item(db, item_id)
        if not item:
            raise HTTPException(status_code=404, detail=f"Wardrobe item not found: {item_id}")
        items.append(item)

    score, rule_tags = outfit_engine._score_outfit(items)
    if score <= 0:
        raise HTTPException(
            status_code=400,
            detail="A complete outfit requires one top, one bottom, and one pair of shoes (plus optional outerwear), with no duplicate categories."
        )

    tags = ["manual"] + [tag for tag in rule_tags if tag != "manual"]
    outfit = crud.create_outfit(
        db,
        item_ids=unique_ids,
        rule_tags=json.dumps(tags),
        is_saved=True
    )

    description = outfit_engine.generate_outfit_description(items, tags)
    title = outfit_engine.generate_outfit_title(items, tags)

    return OutfitResponse(
        id=outfit.id,
        items=[
            OutfitItemResponse(
                id=item.id,
                name=item.name,
                category=item.category,
                color_hex=item.color_hex,
                image_path=f"/uploads/{item.image_path}"
            )
            for item in items
        ],
        rule_tags=tags,
        title=title,
        description=description
    )


@router.post("/{outfit_id}/save")
def save_outfit(outfit_id: str, db: Session = Depends(get_db)):
    """Mark an outfit as saved."""
    outfit = crud.save_outfit(db, outfit_id)
    if not outfit:
        raise HTTPException(status_code=404, detail="Outfit not found")
    return {"status": "success", "message": "Outfit saved"}


@router.delete("/{outfit_id}")
def delete_outfit(outfit_id: str, db: Session = Depends(get_db)):
    """Delete an outfit."""
    success = crud.delete_outfit(db, outfit_id)
    if not success:
        raise HTTPException(status_code=404, detail="Outfit not found")
    return {"status": "success", "message": "Outfit deleted"}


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

    # Need at least 1 OTHER item to pair with the query item
    other_items = [i for i in all_items if i.id != request.query_item_id]
    if len(other_items) < 1:
        raise HTTPException(
            status_code=400,
            detail="Add at least 1 more item to your wardrobe to generate outfits."
        )

    logger.info(f"Generating outfits for item: {query_item.name}")

    # Generate outfits — engine always returns >= 0, never raises
    outfit_combinations = outfit_engine.generate_outfits(query_item, all_items)

    if not outfit_combinations:
        raise HTTPException(
            status_code=400,
            detail="Could not generate outfits for this item. Every outfit requires at least a top, a bottom, and shoes—try adding the missing categories to your wardrobe."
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
        title = outfit_engine.generate_outfit_title(outfit_items, rule_tags)
        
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
                title=title,
                description=description
            )
        )
    
    logger.info(f"Generated {len(outfits)} outfits")
    
    return GenerateOutfitResponse(outfits=outfits)
