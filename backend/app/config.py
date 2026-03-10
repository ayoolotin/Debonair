from pydantic_settings import BaseSettings
from pathlib import Path


class Settings(BaseSettings):
    """Application configuration settings."""
    
    # Database
    database_url: str = "sqlite:///./debonair.db"
    
    # Upload settings
    upload_dir: Path = Path("uploads")
    max_file_size: int = 10485760  # 10MB
    
    # YOLOv8 settings
    yolo_model: str = "yolov8n.pt"
    yolo_confidence_threshold: float = 0.7
    
    # Color extraction
    kmeans_clusters: int = 3
    
    # Outfit generation
    color_harmony_threshold: int = 120
    min_outfits: int = 3
    max_outfits: int = 5
    
    # Server
    host: str = "0.0.0.0"
    port: int = 8000
    
    # CORS
    cors_origins: list[str] = ["http://localhost:3000", "http://localhost:5173"]
    
    class Config:
        env_file = ".env"
        case_sensitive = False


# Global settings instance
settings = Settings()

# Ensure upload directory exists
settings.upload_dir.mkdir(exist_ok=True)

# Category mapping from YOLO classes to our categories
CATEGORY_MAPPING = {
    # YOLO class names to our simplified categories
    "shirt": "top",
    "t-shirt": "top",
    "top": "top",
    "blouse": "top",
    "sweater": "top",
    "hoodie": "outer",
    "pants": "bottom",
    "jeans": "bottom",
    "trousers": "bottom",
    "shorts": "bottom",
    "skirt": "bottom",
    "dress": "dress",
    "coat": "outer",
    "jacket": "outer",
    "blazer": "outer",
    "cardigan": "outer",
    "shoes": "shoes",
    "sneakers": "shoes",
    "boots": "shoes",
    "sandals": "shoes",
}

# Reverse mapping for outfit generation rules
CATEGORY_TYPES = {
    "top": ["top"],
    "bottom": ["bottom", "dress"],
    "outer": ["outer"],
    "shoes": ["shoes"],
}
