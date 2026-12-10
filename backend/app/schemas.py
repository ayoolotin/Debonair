from pydantic import BaseModel, Field, field_validator
from typing import List, Optional
from datetime import datetime


# Wardrobe Item Schemas

class WardrobeItemBase(BaseModel):
    """Base schema for wardrobe items."""
    name: str
    category: str
    color_hex: str = Field(..., pattern=r'^#[0-9A-Fa-f]{6}$')


class WardrobeItemCreate(WardrobeItemBase):
    """Schema for creating a wardrobe item."""
    image_path: str


VALID_CATEGORIES = {"top", "bottom", "outer", "dress", "shoes"}

class WardrobeItemUpdate(BaseModel):
    """Schema for updating a wardrobe item."""
    name: Optional[str] = None
    is_favorite: Optional[bool] = None
    is_underused: Optional[bool] = None
    category: Optional[str] = None
    sub_category: Optional[str] = None
    secondary_color_hex: Optional[str] = None
    tertiary_color_hex: Optional[str] = None

    @field_validator('category')
    @classmethod
    def validate_category(cls, v: Optional[str]) -> Optional[str]:
        if v is not None and v not in VALID_CATEGORIES:
            raise ValueError(f"Invalid category '{v}'. Must be one of: {', '.join(sorted(VALID_CATEGORIES))}")
        return v


class WardrobeItemResponse(WardrobeItemBase):
    """Schema for wardrobe item response."""
    id: str
    image_path: str
    sub_category: Optional[str] = None
    secondary_color_hex: Optional[str] = None
    tertiary_color_hex: Optional[str] = None
    is_underused: bool
    is_favorite: bool
    created_at: datetime
    
    class Config:
        from_attributes = True


# Upload Schemas

class UploadResponse(BaseModel):
    """Schema for upload response."""
    item_id: str
    status: str
    category: str
    sub_category: Optional[str] = None
    color: str
    secondary_color_hex: Optional[str] = None
    tertiary_color_hex: Optional[str] = None
    name: str
    image_url: str


# Outfit Schemas

class GenerateOutfitRequest(BaseModel):
    """Schema for outfit generation request."""
    query_item_id: str


class CreateManualOutfitRequest(BaseModel):
    """Schema for creating a manual outfit."""
    item_ids: List[str] = Field(..., min_length=3, max_length=4)


class OutfitItemResponse(BaseModel):
    """Simplified item schema for outfit responses."""
    id: str
    name: str
    category: str
    color_hex: str
    image_path: str
    
    class Config:
        from_attributes = True


class OutfitResponse(BaseModel):
    """Schema for outfit response."""
    id: str
    items: List[OutfitItemResponse]
    rule_tags: Optional[List[str]] = []
    title: str
    description: str
    
    class Config:
        from_attributes = True


class GenerateOutfitResponse(BaseModel):
    """Schema for outfit generation response."""
    outfits: List[OutfitResponse]


class GetOutfitsResponse(BaseModel):
    """Schema for getting a list of saved outfits."""
    outfits: List[OutfitResponse]


# Feedback Schemas

class FeedbackRequest(BaseModel):
    """Schema for feedback request."""
    item_id: Optional[str] = None
    outfit_id: Optional[str] = None
    rating: Optional[int] = Field(None, ge=1, le=5)
    liked: Optional[bool] = None


class FeedbackResponse(BaseModel):
    """Schema for feedback response."""
    id: str
    item_id: Optional[str]
    outfit_id: Optional[str]
    rating: Optional[int]
    liked: Optional[bool]
    created_at: datetime
    
    class Config:
        from_attributes = True
