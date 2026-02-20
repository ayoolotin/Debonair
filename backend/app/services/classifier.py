from transformers import pipeline
import time
import logging
from PIL import Image

logger = logging.getLogger(__name__)

class ClassifierService:
    """Service for zero-shot image classification of clothing categories using CLIP."""

    def __init__(self):
        self.classifier = None
        
        # Map specific clothing items to our base categories
        # CLIP performs much better with specific, concrete nouns than abstract ones like "top" or "bottom"
        self.category_mapping = {
            "t-shirt": "top",
            "shirt": "top",
            "blouse": "top",
            "sweater": "top",
            "hoodie": "top",
            "tank top": "top",
            
            "jeans": "bottom",
            "pants": "bottom",
            "trousers": "bottom",
            "shorts": "bottom",
            "skirt": "bottom",
            
            "jacket": "outer",
            "coat": "outer",
            "blazer": "outer",
            "cardigan": "outer",
            
            "dress": "dress",
            "gown": "dress",
            
            "sneakers": "shoes",
            "boots": "shoes",
            "shoes": "shoes",
            "sandals": "shoes"
        }
        self.candidate_labels = list(self.category_mapping.keys())

    def load_model(self):
        """Load the CLIP model into memory. This should be called during app startup."""
        if self.classifier is None:
            try:
                start_time = time.time()
                logger.info("Loading CLIP model for image classification: openai/clip-vit-base-patch32")
                self.classifier = pipeline("zero-shot-image-classification", model="openai/clip-vit-base-patch32")
                logger.info(f"CLIP model loaded successfully in {time.time() - start_time:.2f}s")
            except Exception as e:
                logger.error(f"Failed to load CLIP model: {e}")
                # We do not raise here so the app can still start without the model, 
                # but we log the error.
    
    def infer_category(self, image_path: str) -> str:
        """
        Infer the clothing category using zero-shot classification on the image.
        
        Args:
            image_path: Path to the image file to classify (preferably cropped).
            
        Returns:
            The predicted category string.
        """
        if self.classifier is None:
            logger.warning("CLIP model was not loaded. Loading now (this will be slow)...")
            self.load_model()
            
        try:
            img = Image.open(image_path)
            # Ensure image is RGB (CLIP expects 3 channels)
            if img.mode != 'RGB':
                img = img.convert('RGB')
                
            results = self.classifier(img, candidate_labels=self.candidate_labels)
            
            # results is a list of dicts sorted by score descending:
            # [{'score': 0.99, 'label': 't-shirt'}, ...]
            if results and len(results) > 0:
                best_match = results[0]
                specific_label = best_match['label']
                base_category = self.category_mapping.get(specific_label, "top")
                
                logger.info(f"CLIP classified image as '{specific_label}' ({best_match['score']:.2f}) -> mapped to '{base_category}'")
                return base_category
            
        except Exception as e:
            logger.error(f"Error classifying image {image_path}: {e}")
            
        # Fallback if classification fails
        logger.warning(f"Classification failed, falling back to 'top'")
        return "top"

# Global classifier service instance
classifier_service = ClassifierService()
