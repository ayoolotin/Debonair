from transformers import pipeline
import time
import logging
from PIL import Image
from typing import Tuple
from app.utils import hex_to_colour_name

logger = logging.getLogger(__name__)


class ClassifierService:
    """Service for zero-shot image classification of clothing using CLIP.

    Returns both a broad category (top/bottom/outer/shoes/dress) and a
    specific sub-category (t-shirt, jeans, trainers, etc.), and can also
    generate a descriptive item name (e.g. "Black Zip-Up Hoodie").
    """

    def __init__(self):
        self.classifier = None

        # ── Sub-category labels ────────────────────────────────────────────
        # Each label maps to: (base_category, canonical_sub_category)
        self.label_map: dict[str, tuple[str, str]] = {
            # tops
            "a t-shirt":                 ("top", "t-shirt"),
            "a polo shirt":              ("top", "polo shirt"),
            "a dress shirt":             ("top", "dress shirt"),
            "a casual shirt":            ("top", "casual shirt"),
            "a blouse":                  ("top", "blouse"),
            "a sweater":                 ("top", "sweater"),
            "a hoodie":                  ("outer", "hoodie"),
            "a sweatshirt":              ("top", "sweatshirt"),
            "a tank top":                ("top", "tank top"),
            "a vest top":                ("top", "vest top"),
            "a crop top":                ("top", "crop top"),
            "a turtleneck":              ("top", "turtleneck"),
            "a henley shirt":            ("top", "henley shirt"),
            "a long sleeve shirt":       ("top", "long sleeve shirt"),
            # bottoms
            "a pair of jeans":           ("bottom", "jeans"),
            "a pair of chinos":          ("bottom", "chinos"),
            "a pair of trousers":        ("bottom", "trousers"),
            "a pair of shorts":          ("bottom", "shorts"),
            "a skirt":                   ("bottom", "skirt"),
            "a pair of joggers":         ("bottom", "joggers"),
            "a pair of sweatpants":      ("bottom", "sweatpants"),
            "a pair of leggings":        ("bottom", "leggings"),
            "a pair of cargo pants":     ("bottom", "cargo pants"),
            "a pair of wide-leg trousers": ("bottom", "wide-leg trousers"),
            "a mini skirt":              ("bottom", "mini skirt"),
            "a midi skirt":              ("bottom", "midi skirt"),
            "a pair of culottes":        ("bottom", "culottes"),
            # outerwear
            "a bomber jacket":           ("outer", "bomber jacket"),
            "a denim jacket":            ("outer", "denim jacket"),
            "a leather jacket":          ("outer", "leather jacket"),
            "a blazer":                  ("outer", "blazer"),
            "a suit jacket":             ("outer", "suit jacket"),
            "an overcoat":               ("outer", "overcoat"),
            "a parka":                   ("outer", "parka"),
            "a trench coat":             ("outer", "trench coat"),
            "a puffer jacket":           ("outer", "puffer jacket"),
            "a raincoat":                ("outer", "raincoat"),
            "a windbreaker":             ("outer", "windbreaker"),
            "a fleece jacket":           ("outer", "fleece jacket"),
            # dresses
            "a casual dress":            ("dress", "casual dress"),
            "a maxi dress":              ("dress", "maxi dress"),
            "a midi dress":              ("dress", "midi dress"),
            "a mini dress":              ("dress", "mini dress"),
            "a shirt dress":             ("dress", "shirt dress"),
            "a wrap dress":              ("dress", "wrap dress"),
            "an evening gown":           ("dress", "evening gown"),
            "a slip dress":              ("dress", "slip dress"),
            "a sundress":                ("dress", "sundress"),
            # shoes
            "a pair of trainers":        ("shoes", "trainers"),
            "a pair of sneakers":        ("shoes", "sneakers"),
            "a pair of running shoes":   ("shoes", "running shoes"),
            "a pair of dress shoes":     ("shoes", "dress shoes"),
            "a pair of oxford shoes":    ("shoes", "oxford shoes"),
            "a pair of loafers":         ("shoes", "loafers"),
            "a pair of boots":           ("shoes", "boots"),
            "a pair of ankle boots":     ("shoes", "ankle boots"),
            "a pair of heels":           ("shoes", "heels"),
            "a pair of sandals":         ("shoes", "sandals"),
            "a pair of flip flops":      ("shoes", "flip flops"),
            "a pair of canvas shoes":    ("shoes", "canvas shoes"),
        }

        self.candidate_labels = list(self.label_map.keys())

        # ── Attribute refinements per sub-category ─────────────────────────
        # Maps sub_category → list of more specific CLIP labels to distinguish
        # between, e.g. "zip-up hoodie" vs "pullover hoodie".
        # The winning label IS used as the final display name (no further mapping).
        self._attribute_labels: dict[str, list[str]] = {
            "hoodie":           ["zip-up hoodie", "pullover hoodie"],
            "casual shirt":     ["button-up shirt", "plain casual shirt", "flannel shirt", "linen shirt"],
            "dress shirt":      ["formal dress shirt", "slim-fit dress shirt", "Oxford dress shirt"],
            "sweater":          ["crew-neck sweater", "v-neck sweater", "cable-knit sweater", "ribbed sweater"],
            "sweatshirt":       ["crew-neck sweatshirt", "graphic sweatshirt"],
            "jeans":            ["skinny jeans", "slim jeans", "straight-leg jeans", "wide-leg jeans", "bootcut jeans", "ripped jeans"],
            "trousers":         ["slim-fit trousers", "straight-leg trousers", "wide-leg trousers", "pleated trousers"],
            "chinos":           ["slim chinos", "straight chinos", "tapered chinos"],
            "shorts":           ["denim shorts", "casual shorts", "tailored shorts", "board shorts", "cargo shorts"],
            "cargo pants":      ["slim cargo pants", "relaxed cargo pants"],
            "skirt":            ["pleated skirt", "A-line skirt", "pencil skirt", "wrap skirt"],
            "bomber jacket":    ["classic bomber jacket", "satin bomber jacket", "quilted bomber jacket"],
            "denim jacket":     ["classic denim jacket", "oversized denim jacket"],
            "leather jacket":   ["biker leather jacket", "smooth leather jacket", "suede jacket"],
            "puffer jacket":    ["lightweight puffer jacket", "heavy puffer jacket", "longline puffer jacket"],
            "blazer":           ["single-breasted blazer", "double-breasted blazer", "oversized blazer"],
            "trainers":         ["low-top trainers", "high-top trainers", "retro trainers"],
            "sneakers":         ["low-top sneakers", "high-top sneakers", "platform sneakers"],
            "boots":            ["Chelsea boots", "lace-up boots", "chunky boots", "knee-high boots"],
            "ankle boots":      ["Chelsea ankle boots", "lace-up ankle boots", "heeled ankle boots"],
            "heels":            ["stiletto heels", "block heels", "kitten heels", "platform heels"],
            "sandals":          ["strappy sandals", "flat sandals", "sport sandals", "slide sandals"],
        }

    def load_model(self):
        """Load the CLIP model into memory. Called during app startup."""
        if self.classifier is None:
            try:
                start_time = time.time()
                logger.info("Loading CLIP model: openai/clip-vit-base-patch32")
                self.classifier = pipeline(
                    "zero-shot-image-classification",
                    model="openai/clip-vit-base-patch32"
                )
                logger.info(f"CLIP model loaded in {time.time() - start_time:.2f}s")
            except Exception as e:
                logger.error(f"Failed to load CLIP model: {e}")

    def _load_image(self, image_path: str) -> Image.Image:
        """Load image and ensure it is RGB."""
        img = Image.open(image_path)
        if img.mode != "RGB":
            img = img.convert("RGB")
        return img

    def infer_category(self, image_path: str) -> Tuple[str, str]:
        """
        Infer the clothing category and sub-category using CLIP zero-shot classification.

        Returns:
            Tuple of (base_category, sub_category), e.g. ("top", "t-shirt").
            Falls back to ("top", "t-shirt") if classification fails.
        """
        if self.classifier is None:
            logger.warning("CLIP model not loaded — loading now (slow first call)…")
            self.load_model()

        try:
            img = self._load_image(image_path)
            results = self.classifier(img, candidate_labels=self.candidate_labels)

            if results:
                best_label = results[0]["label"]
                best_score = results[0]["score"]
                base_category, sub_category = self.label_map[best_label]
                logger.info(
                    f"CLIP: '{best_label}' ({best_score:.2f}) "
                    f"→ category='{base_category}', sub_category='{sub_category}'"
                )
                return base_category, sub_category

        except Exception as e:
            logger.error(f"Error classifying image {image_path}: {e}")

        logger.warning("Classification failed — falling back to ('top', 't-shirt')")
        return "top", "t-shirt"

    def generate_item_name(self, image_path: str, sub_category: str, color_hex: str) -> str:
        """
        Generate a descriptive item name such as "Black Zip-Up Hoodie" or "Navy Slim Jeans".

        Strategy:
          1. Convert color_hex to a human-readable colour name.
          2. If the sub_category has attribute refinement labels defined, run a
             second focused CLIP inference to pick the most specific descriptor
             (e.g. "zip-up hoodie" vs "pullover hoodie").
          3. Compose and title-case the result: "{colour} {attribute/sub_category}".

        Args:
            image_path:   Path to the (cropped) clothing image.
            sub_category: Already-detected sub-category string, e.g. "hoodie".
            color_hex:    Dominant colour in hex, e.g. "#1a1a1a".

        Returns:
            A descriptive name string, e.g. "Black Zip-Up Hoodie".
        """
        if self.classifier is None:
            self.load_model()

        colour_name = hex_to_colour_name(color_hex)

        # Check if we have attribute refinements for this sub-category
        attr_labels = self._attribute_labels.get(sub_category)

        if attr_labels:
            try:
                img = self._load_image(image_path)
                results = self.classifier(img, candidate_labels=attr_labels)
                if results:
                    best_attr = results[0]["label"]
                    best_score = results[0]["score"]
                    logger.info(
                        f"Attribute CLIP: '{best_attr}' ({best_score:.2f}) "
                        f"for sub_category='{sub_category}'"
                    )
                    # The attribute label IS the descriptive name (e.g. "zip-up hoodie")
                    descriptive_name = f"{colour_name} {best_attr}"
                    return descriptive_name.title()
            except Exception as e:
                logger.warning(f"Attribute detection failed for '{sub_category}': {e}")

        return f"{colour_name} {sub_category}".title()


# Global singleton
classifier_service = ClassifierService()
