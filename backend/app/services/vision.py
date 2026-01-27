from ultralytics import YOLO
from typing import Optional, Tuple, List
from pathlib import Path
from app.config import settings, CATEGORY_MAPPING
import logging

logger = logging.getLogger(__name__)


class VisionService:
    """Service for clothing detection using YOLOv8."""
    
    def __init__(self):
        """Initialize the YOLO model."""
        self.model = None
        self.confidence_threshold = settings.yolo_confidence_threshold
        
    def load_model(self):
        """Load the YOLOv8 model."""
        if self.model is None:
            try:
                logger.info(f"Loading YOLO model: {settings.yolo_model}")
                self.model = YOLO(settings.yolo_model)
                logger.info("YOLO model loaded successfully")
            except Exception as e:
                logger.error(f"Failed to load YOLO model: {e}")
                raise
    
    def detect_clothing(
        self,
        image_path: str
    ) -> Optional[Tuple[Tuple[int, int, int, int], str, float]]:
        """
        Detect clothing in an image and return bounding box and category.
        
        Args:
            image_path: Path to the image file
        
        Returns:
            Tuple of (bbox, category, confidence) or None if no detection
            bbox: (x1, y1, x2, y2) coordinates
            category: Detected category (mapped to our categories)
            confidence: Detection confidence score
        """
        if self.model is None:
            self.load_model()
        
        try:
            # Run inference
            results = self.model(image_path, verbose=False)
            
            if not results or len(results) == 0:
                logger.warning(f"No detections in image: {image_path}")
                return None
            
            # Get the first result
            result = results[0]
            
            if result.boxes is None or len(result.boxes) == 0:
                logger.warning(f"No bounding boxes detected in image: {image_path}")
                return None
            
            # Find the detection with highest confidence
            best_detection = None
            best_confidence = 0.0
            
            for box in result.boxes:
                confidence = float(box.conf[0])
                
                if confidence >= self.confidence_threshold and confidence > best_confidence:
                    # Get bounding box coordinates
                    x1, y1, x2, y2 = box.xyxy[0].tolist()
                    bbox = (int(x1), int(y1), int(x2), int(y2))
                    
                    # Get class name
                    class_id = int(box.cls[0])
                    class_name = result.names[class_id].lower()
                    
                    # Map to our category
                    category = self._map_category(class_name)
                    
                    if category:
                        best_detection = (bbox, category, confidence)
                        best_confidence = confidence
            
            if best_detection:
                logger.info(f"Detected {best_detection[1]} with confidence {best_detection[2]:.2f}")
                return best_detection
            else:
                logger.warning(f"No confident detections above threshold {self.confidence_threshold}")
                return None
                
        except Exception as e:
            logger.error(f"Error during detection: {e}")
            return None
    
    def _map_category(self, yolo_class: str) -> Optional[str]:
        """
        Map YOLO class name to our category system.
        
        Args:
            yolo_class: YOLO detected class name
        
        Returns:
            Mapped category or None if not clothing
        """
        # Direct mapping
        if yolo_class in CATEGORY_MAPPING:
            return CATEGORY_MAPPING[yolo_class]
        
        # Fuzzy matching for common variations
        for key, value in CATEGORY_MAPPING.items():
            if key in yolo_class or yolo_class in key:
                return value
        
        # Default categories based on common YOLO classes
        # YOLO COCO model doesn't have specific clothing classes,
        # so we'll use a simplified approach for the MVP
        clothing_keywords = {
            'top': ['shirt', 'blouse', 'sweater', 'hoodie', 'top', 't-shirt'],
            'bottom': ['pants', 'jeans', 'trousers', 'shorts', 'skirt'],
            'outer': ['jacket', 'coat', 'blazer', 'cardigan'],
            'dress': ['dress', 'gown'],
            'shoes': ['shoe', 'boot', 'sneaker', 'sandal']
        }
        
        for category, keywords in clothing_keywords.items():
            if any(keyword in yolo_class for keyword in keywords):
                return category
        
        # If we can't map it, default to 'top' for MVP
        # In production, you'd want to use a clothing-specific model
        logger.warning(f"Could not map YOLO class '{yolo_class}', defaulting to 'top'")
        return 'top'
    
    def get_fallback_bbox(self, image_path: str) -> Tuple[int, int, int, int]:
        """
        Get a fallback bounding box (center crop) when detection fails.
        
        Args:
            image_path: Path to the image file
        
        Returns:
            Bounding box coordinates (x1, y1, x2, y2)
        """
        from PIL import Image
        
        img = Image.open(image_path)
        width, height = img.size
        
        # Create a center crop that's 80% of the image
        crop_width = int(width * 0.8)
        crop_height = int(height * 0.8)
        
        x1 = (width - crop_width) // 2
        y1 = (height - crop_height) // 2
        x2 = x1 + crop_width
        y2 = y1 + crop_height
        
        return (x1, y1, x2, y2)


# Global vision service instance
vision_service = VisionService()
