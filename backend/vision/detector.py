"""
detector.py - Garment Detection Module

Stateless utility for detecting and cropping clothing items from user-uploaded images.
Uses a pre-trained object detection model (YOLOv11) for garment localisation.

Requirements:
- FR2: Automatic garment detection & cropping (IoU ≥ 0.5 for ≥70% of items)
- NFR4: Responsive performance for demo
- NFR7: Graceful failure handling
"""

import numpy as np
import cv2
import torch
from typing import List, Tuple, Optional, Union
from dataclasses import dataclass
from pathlib import Path
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# ============================================================================
# Data Structures
# ============================================================================

@dataclass
class BoundingBox:
    """
    Represents a detected garment bounding box.
    
    Attributes:
        x1, y1: Top-left corner coordinates
        x2, y2: Bottom-right corner coordinates
        confidence: Detection confidence score (0-1)
        class_id: Detected class ID (if applicable)
        class_name: Human-readable class name
    """
    x1: int
    y1: int
    x2: int
    y2: int
    confidence: float
    class_id: Optional[int] = None
    class_name: Optional[str] = None
    
    def area(self) -> int:
        """Calculate bounding box area."""
        return (self.x2 - self.x1) * (self.y2 - self.y1)
    
    def to_dict(self) -> dict:
        """Convert to dictionary for JSON serialization."""
        return {
            'x1': self.x1,
            'y1': self.y1,
            'x2': self.x2,
            'y2': self.y2,
            'confidence': float(self.confidence),
            'class_id': self.class_id,
            'class_name': self.class_name
        }


# ============================================================================
# Model Loading and Caching
# ============================================================================

# Global cache for the detector model
_DETECTOR_CACHE = None


def get_detector(
    model_name: str = 'yolo11n',
    device: Optional[str] = None,
    force_reload: bool = False
):
    """
    Load and cache the pre-trained object detection model.
    
    Uses YOLOv5 by default (lightweight, fast, suitable for on-device demos).
    The model is cached globally to avoid repeated loading.
    
    Args:
        model_name: Model identifier ('yolov5s', 'yolov5m', etc.)
        device: Device to run inference on ('cuda', 'cpu', or None for auto)
        force_reload: Force reload the model even if cached
    
    Returns:
        Loaded PyTorch model ready for inference
    
    Raises:
        RuntimeError: If model fails to load
    """
    global _DETECTOR_CACHE
    
    # Return cached model if available
    if _DETECTOR_CACHE is not None and not force_reload:
        logger.debug("Using cached detector model")
        return _DETECTOR_CACHE
    
    try:
        # Auto-detect device if not specified (use GPU if available, fallback to CPU)
        if device is None:
            device = 'cuda' if torch.cuda.is_available() else 'cpu'
        
        logger.info(f"Loading detector model '{model_name}' on device '{device}'")
        
        # Load YOLOv5 from torch hub (pre-trained on COCO dataset)
        # For fashion-specific detection, you can fine-tune on DeepFashion2 later
        model = torch.hub.load('ultralytics/yolov5', model_name, pretrained=True)
        model.to(device)  # Move model to specified device (GPU or CPU)
        model.eval()  # Set to evaluation mode (disables dropout, batch norm updates)
        
        # Configure model for clothing detection
        # YOLOv5 COCO classes include: person, tie, handbag, backpack, etc.
        # For better results, fine-tune on DeepFashion2 dataset
        model.conf = 0.4  # Confidence threshold (40% = only keep predictions with >40% confidence)
        model.iou = 0.45  # NMS (Non-Maximum Suppression) IOU threshold (filter overlapping boxes)
        model.classes = None  # Detect all classes initially (filter clothing-specific later)
        
        _DETECTOR_CACHE = model
        logger.info("Detector model loaded successfully")
        return model
    
    except Exception as e:
        logger.error(f"Failed to load detector model: {str(e)}")
        raise RuntimeError(f"Could not load detection model '{model_name}': {str(e)}")


def clear_detector_cache():
    """Clear the cached detector model to free memory."""
    global _DETECTOR_CACHE
    _DETECTOR_CACHE = None
    logger.info("Detector cache cleared")


# ============================================================================
# Image Preprocessing
# ============================================================================

def preprocess_image(
    image: np.ndarray,
    target_size: Optional[Tuple[int, int]] = None,
    normalize: bool = False
) -> np.ndarray:
    """
    Preprocess image before detection.
    
    Args:
        image: Input image as numpy array (BGR format from OpenCV)
        target_size: Optional (width, height) to resize to
        normalize: Whether to normalize pixel values to [0, 1]
    
    Returns:
        Preprocessed image
    
    Raises:
        ValueError: If image is invalid
    """
    if image is None or image.size == 0:
        raise ValueError("Invalid image: empty or None")
    
    # Ensure 3-channel image
    if len(image.shape) == 2:
        image = cv2.cvtColor(image, cv2.COLOR_GRAY2BGR)
    elif image.shape[2] == 4:
        image = cv2.cvtColor(image, cv2.COLOR_BGRA2BGR)
    
    # Resize if target size specified
    if target_size is not None:
        image = cv2.resize(image, target_size, interpolation=cv2.INTER_LINEAR)
    
    # Normalize pixel values
    if normalize:
        image = image.astype(np.float32) / 255.0
    
    return image


def load_image(image_path: Union[str, Path]) -> np.ndarray:
    """
    Load image from file path with error handling.
    
    Args:
        image_path: Path to image file
    
    Returns:
        Loaded image as numpy array (BGR format)
    
    Raises:
        FileNotFoundError: If image file doesn't exist
        ValueError: If image cannot be decoded
    """
    path = Path(image_path)
    
    if not path.exists():
        raise FileNotFoundError(f"Image file not found: {image_path}")
    
    image = cv2.imread(str(path))
    
    if image is None:
        raise ValueError(f"Failed to decode image: {image_path}")
    
    return image


# ============================================================================
# Core Detection Functions
# ============================================================================

def detect_garment(
    image: Union[np.ndarray, str, Path],
    min_confidence: float = 0.4,
    max_detections: int = 5
) -> List[BoundingBox]:
    """
    Detect clothing items in an image and return bounding boxes.
    
    This is the main detection function. It handles images that may contain
    multiple garments and returns all detected items above the confidence threshold.
    
    Args:
        image: Input image (numpy array, file path, or Path object)
        min_confidence: Minimum detection confidence (0-1)
        max_detections: Maximum number of detections to return
    
    Returns:
        List of BoundingBox objects, sorted by confidence (highest first)
    
    Raises:
        ValueError: If image is invalid or cannot be processed
        RuntimeError: If detection fails
    
    Example:
        >>> img = cv2.imread('wardrobe/shirt.jpg')
        >>> boxes = detect_garment(img, min_confidence=0.5)
        >>> print(f"Found {len(boxes)} garments")
    """
    try:
        # Load image if path provided
        if isinstance(image, (str, Path)):
            image = load_image(image)
        
        # Validate image
        if image is None or image.size == 0:
            raise ValueError("Invalid image: empty or None")
        
        # Check minimum image size (NFR7: graceful failure)
        min_size = 50
        if image.shape[0] < min_size or image.shape[1] < min_size:
            raise ValueError(
                f"Image too small: {image.shape[1]}x{image.shape[0]}. "
                f"Minimum size is {min_size}x{min_size}. Please retake photo."
            )
        
        # Get detector model (cached after first load)
        model = get_detector()
        
        # Convert BGR (OpenCV) -> RGB for YOLOv5 model
        image_rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
        
        # Run inference on image (returns detections)
        results = model(image_rgb)
        
        # Parse detection results
        boxes = []  # Will store BoundingBox objects
        detections = results.xyxy[0].cpu().numpy()  # Extract predictions: [x1, y1, x2, y2, conf, class]
        
        # Iterate through each detection
        for det in detections:
            x1, y1, x2, y2, conf, cls = det  # Unpack detection coordinates and metadata
            
            # Filter by confidence threshold (only keep high-confidence predictions)
            if conf < min_confidence:
                continue
            
            # Filter for clothing-related classes (COCO dataset)
            # Classes of interest: person (0), tie (27), handbag (26), suitcase (28), etc.
            # For production, use a model fine-tuned on DeepFashion2
            clothing_classes = {0, 26, 27, 28}  # Extend based on your model
            if int(cls) not in clothing_classes and len(clothing_classes) > 0:
                # If using general COCO model, be permissive for now
                pass
            
            box = BoundingBox(
                x1=int(x1),
                y1=int(y1),
                x2=int(x2),
                y2=int(y2),
                confidence=float(conf),
                class_id=int(cls),
                class_name=model.names[int(cls)] if hasattr(model, 'names') else None
            )
            boxes.append(box)
        
        # Sort by confidence (highest first) and limit results
        boxes.sort(key=lambda b: b.confidence, reverse=True)
        boxes = boxes[:max_detections]
        
        logger.info(f"Detected {len(boxes)} garment(s) with confidence >= {min_confidence}")
        return boxes
    
    except Exception as e:
        logger.error(f"Detection failed: {str(e)}")
        raise RuntimeError(f"Garment detection failed: {str(e)}")


def crop_main_item(
    image: np.ndarray,
    boxes: List[BoundingBox],
    padding: int = 10,
    selection_strategy: str = 'largest'
) -> np.ndarray:
    """
    Crop the main garment item from the image.
    
    When multiple items are detected, selects the "main" item based on strategy:
    - 'largest': Largest bounding box by area
    - 'most_confident': Highest confidence score
    - 'centered': Closest to image center
    
    Args:
        image: Original image (numpy array)
        boxes: List of detected bounding boxes
        padding: Pixels to add around the crop for context
        selection_strategy: Method to select main item
    
    Returns:
        Cropped image containing the main garment
    
    Raises:
        ValueError: If no boxes provided or invalid strategy
    
    Example:
        >>> boxes = detect_garment(image)
        >>> cropped = crop_main_item(image, boxes, padding=15)
        >>> cv2.imwrite('cropped_shirt.jpg', cropped)
    """
    if not boxes:
        raise ValueError("No bounding boxes provided for cropping")
    
    # Select main item based on strategy
    if selection_strategy == 'largest':
        main_box = max(boxes, key=lambda b: b.area())
    elif selection_strategy == 'most_confident':
        main_box = max(boxes, key=lambda b: b.confidence)
    elif selection_strategy == 'centered':
        img_center = (image.shape[1] / 2, image.shape[0] / 2)
        main_box = min(boxes, key=lambda b: 
            ((b.x1 + b.x2) / 2 - img_center[0])**2 + 
            ((b.y1 + b.y2) / 2 - img_center[1])**2
        )
    else:
        raise ValueError(f"Invalid selection strategy: {selection_strategy}")
    
    # Apply padding and ensure within image bounds
    h, w = image.shape[:2]
    x1 = max(0, main_box.x1 - padding)
    y1 = max(0, main_box.y1 - padding)
    x2 = min(w, main_box.x2 + padding)
    y2 = min(h, main_box.y2 + padding)
    
    # Crop image
    cropped = image[y1:y2, x1:x2]
    
    # Validate crop
    if cropped.size == 0:
        raise ValueError("Cropping resulted in empty image")
    
    logger.debug(f"Cropped main item: {cropped.shape[1]}x{cropped.shape[0]} pixels")
    return cropped


def detect_and_crop(
    image: Union[np.ndarray, str, Path],
    min_confidence: float = 0.4,
    padding: int = 10,
    selection_strategy: str = 'largest'
) -> Tuple[np.ndarray, List[BoundingBox]]:
    """
    Convenience function: detect garments and crop the main item in one call.
    
    Args:
        image: Input image or path
        min_confidence: Minimum detection confidence
        padding: Crop padding in pixels
        selection_strategy: How to select main item
    
    Returns:
        Tuple of (cropped_image, all_detected_boxes)
    
    Example:
        >>> cropped, boxes = detect_and_crop('wardrobe/jacket.jpg')
        >>> print(f"Cropped main item from {len(boxes)} detections")
    """
    # Load image if needed
    if isinstance(image, (str, Path)):
        image = load_image(image)
    
    # Detect garments
    boxes = detect_garment(image, min_confidence=min_confidence)
    
    if not boxes:
        raise ValueError("No garments detected in image. Please ensure the item is clearly visible.")
    
    # Crop main item
    cropped = crop_main_item(image, boxes, padding=padding, selection_strategy=selection_strategy)
    
    return cropped, boxes


# ============================================================================
# Utility Functions
# ============================================================================

def visualize_detections(
    image: np.ndarray,
    boxes: List[BoundingBox],
    show_labels: bool = True
) -> np.ndarray:
    """
    Draw bounding boxes on image for visualization/debugging.
    
    Args:
        image: Input image
        boxes: List of bounding boxes to draw
        show_labels: Whether to show confidence and class labels
    
    Returns:
        Image with drawn bounding boxes
    """
    vis_image = image.copy()
    
    for box in boxes:
        # Draw rectangle
        color = (0, 255, 0)  # Green
        cv2.rectangle(
            vis_image,
            (box.x1, box.y1),
            (box.x2, box.y2),
            color,
            2
        )
        
        # Draw label
        if show_labels:
            label = f"{box.confidence:.2f}"
            if box.class_name:
                label = f"{box.class_name}: {label}"
            
            cv2.putText(
                vis_image,
                label,
                (box.x1, box.y1 - 10),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.5,
                color,
                2
            )
    
    return vis_image


def calculate_iou(box1: BoundingBox, box2: BoundingBox) -> float:
    """
    Calculate Intersection over Union (IoU) between two bounding boxes.
    
    Used for evaluation (FR2 requires IoU ≥ 0.5 for ≥70% of items).
    
    Args:
        box1, box2: Bounding boxes to compare
    
    Returns:
        IoU score (0-1)
    """
    # Calculate intersection
    x1 = max(box1.x1, box2.x1)
    y1 = max(box1.y1, box2.y1)
    x2 = min(box1.x2, box2.x2)
    y2 = min(box1.y2, box2.y2)
    
    intersection = max(0, x2 - x1) * max(0, y2 - y1)
    
    # Calculate union
    area1 = box1.area()
    area2 = box2.area()
    union = area1 + area2 - intersection
    
    # Calculate IoU
    iou = intersection / union if union > 0 else 0.0
    
    return iou


# ============================================================================
# Testing and Validation
# ============================================================================

if __name__ == "__main__":
    """
    Basic testing and demonstration of detector functionality.
    Run: python detector.py
    """
    import sys
    
    # Example usage
    print("=== Garment Detector Test ===")
    
    if len(sys.argv) > 1:
        # Test with provided image
        test_image_path = sys.argv[1]
        print(f"Testing with image: {test_image_path}")
        
        try:
            # Detect and crop
            cropped, boxes = detect_and_crop(test_image_path)
            
            print(f"✓ Detected {len(boxes)} garment(s)")
            for i, box in enumerate(boxes):
                print(f"  {i+1}. Confidence: {box.confidence:.3f}, "
                      f"Area: {box.area()} px², Class: {box.class_name}")
            
            print(f"✓ Cropped main item: {cropped.shape[1]}x{cropped.shape[0]} pixels")
            
            # Save results
            output_path = "test_cropped.jpg"
            cv2.imwrite(output_path, cropped)
            print(f"✓ Saved cropped image to: {output_path}")
            
            # Save visualization
            img = load_image(test_image_path)
            vis = visualize_detections(img, boxes)
            vis_path = "test_detections.jpg"
            cv2.imwrite(vis_path, vis)
            print(f"✓ Saved visualization to: {vis_path}")
            
        except Exception as e:
            print(f"✗ Error: {str(e)}")
            sys.exit(1)
    else:
        print("Usage: python detector.py <image_path>")
        print("\nTo test with your own image:")
        print("  python detector.py wardrobe/shirt.jpg")
        
        # Load model to verify setup
        try:
            print("\nVerifying detector setup...")
            model = get_detector()
            print("✓ Detector model loaded successfully")
            print(f"✓ Device: {next(model.parameters()).device}")
        except Exception as e:
            print(f"✗ Setup error: {str(e)}")
