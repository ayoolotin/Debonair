from sqlalchemy.orm import Session
from typing import List, Optional
from app.models import WardrobeItem, Outfit, Feedback, outfit_items
from datetime import datetime, timedelta


# Wardrobe Item CRUD operations

def create_wardrobe_item(
    db: Session,
    name: str,
    category: str,
    color_hex: str,
    image_path: str,
    sub_category: Optional[str] = None,
    secondary_color_hex: Optional[str] = None,
    tertiary_color_hex: Optional[str] = None
) -> WardrobeItem:
    """Create a new wardrobe item."""
    item = WardrobeItem(
        name=name,
        category=category,
        sub_category=sub_category,
        color_hex=color_hex,
        secondary_color_hex=secondary_color_hex,
        tertiary_color_hex=tertiary_color_hex,
        image_path=image_path
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    
    # Update underused status for all items
    update_underused_status(db)
    
    return item


def get_wardrobe_item(db: Session, item_id: str) -> Optional[WardrobeItem]:
    """Get a single wardrobe item by ID."""
    return db.query(WardrobeItem).filter(WardrobeItem.id == item_id).first()


def get_all_wardrobe_items(db: Session) -> List[WardrobeItem]:
    """Get all wardrobe items."""
    return db.query(WardrobeItem).order_by(WardrobeItem.created_at.desc()).all()


def get_items_by_category(db: Session, category: str) -> List[WardrobeItem]:
    """Get wardrobe items by category."""
    return db.query(WardrobeItem).filter(WardrobeItem.category == category).all()


def update_wardrobe_item(
    db: Session,
    item_id: str,
    name: Optional[str] = None,
    is_favorite: Optional[bool] = None,
    is_underused: Optional[bool] = None,
    category: Optional[str] = None,
    sub_category: Optional[str] = None,
    secondary_color_hex: Optional[str] = None,
    tertiary_color_hex: Optional[str] = None
) -> Optional[WardrobeItem]:
    """Update a wardrobe item."""
    item = get_wardrobe_item(db, item_id)
    if not item:
        return None

    if name is not None:
        item.name = name
    if is_favorite is not None:
        item.is_favorite = is_favorite
    if is_underused is not None:
        item.is_underused = is_underused
    if category is not None:
        item.category = category
    if sub_category is not None:
        item.sub_category = sub_category
    if secondary_color_hex is not None:
        item.secondary_color_hex = secondary_color_hex
    if tertiary_color_hex is not None:
        item.tertiary_color_hex = tertiary_color_hex
    
    db.commit()
    db.refresh(item)
    return item


def delete_wardrobe_item(db: Session, item_id: str) -> bool:
    """Delete a wardrobe item."""
    item = get_wardrobe_item(db, item_id)
    if not item:
        return False
    
    db.delete(item)
    db.commit()
    return True


def update_underused_status(db: Session):
    """
    Update the underused status for all items.
    An item is considered underused if it hasn't been used in an outfit
    in the last 30 days or has been used less than average.
    """
    # Get all items
    all_items = db.query(WardrobeItem).all()
    
    if len(all_items) < 5:
        # Not enough items to determine underused status
        return
    
    # Count outfit usage for each item in the last 30 days
    thirty_days_ago = datetime.utcnow() - timedelta(days=30)
    
    for item in all_items:
        # Count recent outfits
        recent_outfit_count = db.query(Outfit).join(
            outfit_items
        ).filter(
            outfit_items.c.item_id == item.id,
            Outfit.created_at >= thirty_days_ago
        ).count()
        
        # Mark as underused if used in 0-1 outfits
        item.is_underused = recent_outfit_count <= 1
    
    db.commit()


# Outfit CRUD operations

def create_outfit(
    db: Session,
    item_ids: List[str],
    query_item_id: Optional[str] = None,
    rule_tags: Optional[str] = None,
    is_saved: bool = False
) -> Outfit:
    """Create a new outfit with associated items."""
    outfit = Outfit(
        query_item_id=query_item_id,
        rule_tags=rule_tags,
        is_saved=is_saved
    )
    
    # Add items to outfit
    for item_id in item_ids:
        item = get_wardrobe_item(db, item_id)
        if item:
            outfit.items.append(item)
    
    db.add(outfit)
    db.commit()
    db.refresh(outfit)
    
    # Update underused status after creating outfit
    update_underused_status(db)
    
    return outfit


def get_outfit(db: Session, outfit_id: str) -> Optional[Outfit]:
    """Get a single outfit by ID."""
    return db.query(Outfit).filter(Outfit.id == outfit_id).first()


def get_all_outfits(db: Session, only_saved: bool = True) -> List[Outfit]:
    """Get all outfits, optionally filtered by is_saved."""
    query = db.query(Outfit)
    if only_saved:
        query = query.filter(Outfit.is_saved == True)
    return query.order_by(Outfit.created_at.desc()).all()


def save_outfit(db: Session, outfit_id: str) -> Optional[Outfit]:
    """Mark an outfit as saved."""
    outfit = get_outfit(db, outfit_id)
    if outfit:
        outfit.is_saved = True
        db.commit()
        db.refresh(outfit)
    return outfit


# Feedback CRUD operations

def create_feedback(
    db: Session,
    item_id: Optional[str] = None,
    outfit_id: Optional[str] = None,
    rating: Optional[int] = None,
    liked: Optional[bool] = None
) -> Feedback:
    """Create feedback entry."""
    feedback = Feedback(
        item_id=item_id,
        outfit_id=outfit_id,
        rating=rating,
        liked=liked
    )
    db.add(feedback)
    db.commit()
    db.refresh(feedback)
    return feedback


def get_feedback_for_item(db: Session, item_id: str) -> List[Feedback]:
    """Get all feedback for a specific item."""
    return db.query(Feedback).filter(Feedback.item_id == item_id).all()
