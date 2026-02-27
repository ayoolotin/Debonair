from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.schemas import WardrobeItemResponse, WardrobeItemUpdate
from app import crud
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/wardrobe", tags=["wardrobe"])


@router.get("", response_model=List[WardrobeItemResponse])
def get_all_items(db: Session = Depends(get_db)):
    """Get all wardrobe items."""
    items = crud.get_all_wardrobe_items(db)
    
    # Convert image paths to URLs
    for item in items:
        item.image_path = f"/uploads/{item.image_path}"
    
    return items


@router.get("/{item_id}", response_model=WardrobeItemResponse)
def get_item(item_id: str, db: Session = Depends(get_db)):
    """Get a single wardrobe item by ID."""
    item = crud.get_wardrobe_item(db, item_id)
    
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    
    # Convert image path to URL
    item.image_path = f"/uploads/{item.image_path}"
    
    return item


@router.patch("/{item_id}", response_model=WardrobeItemResponse)
def update_item(
    item_id: str,
    update_data: WardrobeItemUpdate,
    db: Session = Depends(get_db)
):
    """Update a wardrobe item (rename, toggle favorite, or change category)."""
    item = crud.update_wardrobe_item(
        db,
        item_id,
        name=update_data.name,
        is_favorite=update_data.is_favorite,
        is_underused=update_data.is_underused,
        category=update_data.category,
        sub_category=update_data.sub_category
    )
    
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    
    # Convert image path to URL
    item.image_path = f"/uploads/{item.image_path}"
    
    return item


@router.delete("/{item_id}")
def delete_item(item_id: str, db: Session = Depends(get_db)):
    """Delete a wardrobe item."""
    success = crud.delete_wardrobe_item(db, item_id)
    
    if not success:
        raise HTTPException(status_code=404, detail="Item not found")
    
    return {"message": "Item deleted successfully"}
