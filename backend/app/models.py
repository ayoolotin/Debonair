from sqlalchemy import Column, String, Integer, Float, Boolean, DateTime, ForeignKey, Table
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship
from datetime import datetime
import uuid

Base = declarative_base()


def generate_uuid():
    """Generate a unique ID."""
    return str(uuid.uuid4())


# Association table for many-to-many relationship between outfits and items
outfit_items = Table(
    'outfit_items',
    Base.metadata,
    Column('outfit_id', String, ForeignKey('outfits.id'), primary_key=True),
    Column('item_id', String, ForeignKey('wardrobe_items.id'), primary_key=True)
)


class WardrobeItem(Base):
    """Wardrobe item model representing a single clothing item."""
    
    __tablename__ = 'wardrobe_items'
    
    id = Column(String, primary_key=True, default=generate_uuid)
    name = Column(String, nullable=False)
    category = Column(String, nullable=False)  # top, bottom, outer, shoes, dress
    sub_category = Column(String, nullable=True)  # e.g., t-shirt, jeans, trainers
    color_hex = Column(String, nullable=False)  # e.g., "#4A90E2"
    secondary_color_hex = Column(String, nullable=True)
    tertiary_color_hex = Column(String, nullable=True)
    image_path = Column(String, nullable=False)
    is_underused = Column(Boolean, default=False)
    is_favorite = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    outfits = relationship('Outfit', secondary=outfit_items, back_populates='items')
    feedback = relationship('Feedback', back_populates='item', cascade='all, delete-orphan')
    
    def __repr__(self):
        return f"<WardrobeItem(id={self.id}, name={self.name}, category={self.category})>"


class Outfit(Base):
    """Outfit model representing a combination of wardrobe items."""
    
    __tablename__ = 'outfits'
    
    id = Column(String, primary_key=True, default=generate_uuid)
    query_item_id = Column(String, ForeignKey('wardrobe_items.id'), nullable=True)
    rule_tags = Column(String, nullable=True)  # JSON string of rule tags
    is_saved = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    items = relationship('WardrobeItem', secondary=outfit_items, back_populates='outfits')
    
    def __repr__(self):
        return f"<Outfit(id={self.id}, items_count={len(self.items)})>"


class Feedback(Base):
    """Feedback model for capturing user ratings and preferences."""
    
    __tablename__ = 'feedback'
    
    id = Column(String, primary_key=True, default=generate_uuid)
    item_id = Column(String, ForeignKey('wardrobe_items.id'), nullable=True)
    outfit_id = Column(String, nullable=True)  # Optional outfit reference
    rating = Column(Integer, nullable=True)  # 1-5 stars
    liked = Column(Boolean, nullable=True)  # thumbs up/down
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    item = relationship('WardrobeItem', back_populates='feedback')
    
    def __repr__(self):
        return f"<Feedback(id={self.id}, rating={self.rating}, liked={self.liked})>"
