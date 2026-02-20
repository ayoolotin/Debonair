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
        NOTE: yolov8n is trained on COCO which has no clothing labels,
        so this is mostly a no-op and the filename heuristic below is
        the primary signal used at upload time.
        """
        if yolo_class in CATEGORY_MAPPING:
            return CATEGORY_MAPPING[yolo_class]

        for key, value in CATEGORY_MAPPING.items():
            if key in yolo_class or yolo_class in key:
                return value

        clothing_keywords = {
            'top':    ['shirt', 'blouse', 'sweater', 'hoodie', 'top', 't-shirt', 'tee'],
            'bottom': ['pants', 'jeans', 'trousers', 'shorts', 'skirt', 'legging'],
            'outer':  ['jacket', 'coat', 'blazer', 'cardigan', 'parka', 'vest'],
            'dress':  ['dress', 'gown', 'jumpsuit', 'romper'],
            'shoes':  ['shoe', 'boot', 'sneaker', 'sandal', 'heel', 'loafer'],
        }
        for category, keywords in clothing_keywords.items():
            if any(keyword in yolo_class for keyword in keywords):
                return category

        # COCO class → broad garment mapping (best-effort)
        coco_to_category = {
            'person':    None,   # skip – we want the clothing, not the person
            'handbag':   'shoes',
            'backpack':  'outer',
            'suitcase':  None,
            'umbrella':  None,
            'tie':       'top',
            'hat':       'top',
            'glasses':   None,
        }
        if yolo_class in coco_to_category:
            return coco_to_category[yolo_class]

        logger.warning(f"Could not map YOLO class '{yolo_class}', defaulting to 'top'")
        return 'top'

    def infer_category_from_filename(self, filename: str) -> Optional[str]:
        """
        Infer clothing category from the filename.  This is the primary
        heuristic for yolov8n (COCO-based) which has no clothing classes.

        e.g. "black_jeans.jpg" → "bottom", "white_shirt.png" → "top"
        """
        name = filename.lower().replace('-', ' ').replace('_', ' ')

        category_keywords = {
            'top':    ['shirt', 't shirt', 'tee', 'blouse', 'top', 'sweater',
                       'hoodie', 'sweatshirt', 'polo', 'tank', 'vest', 'crop'],
            'bottom': ['jeans', 'pants', 'trouser', 'shorts', 'skirt', 'chinos',
                       'legging', 'jogger', 'bottom', 'slacks', 'denim', 'cargo',
                       'capri', 'culottes', 'palazzo', 'tracksuit', 'sweatpant'],
            'outer':  ['jacket', 'coat', 'blazer', 'cardigan', 'parka', 'trench',
                       'anorak', 'windbreaker', 'overcoat', 'outer'],
            'dress':  ['dress', 'gown', 'jumpsuit', 'romper', 'maxi', 'midi', 'mini'],
            'shoes':  ['shoes', 'boot', 'sneaker', 'sandal', 'heel', 'loafer',
                       'trainer', 'pump', 'flat', 'mule', 'slipper', 'oxford'],
        }
        for category, keywords in category_keywords.items():
            if any(kw in name for kw in keywords):
                logger.info(f"Filename '{filename}' → category '{category}'")
                return category

        return None  # caller will use YOLO result or default
    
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
