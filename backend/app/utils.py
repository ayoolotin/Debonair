import math
from typing import Tuple


def hex_to_rgb(hex_color: str) -> tuple[int, int, int]:
    """Convert hex color to RGB tuple."""
    hex_color = hex_color.lstrip('#')
    if len(hex_color) == 3:
        hex_color = ''.join(c * 2 for c in hex_color)
    return tuple(int(hex_color[i:i+2], 16) for i in (0, 2, 4))


# Lookup table: (R, G, B) → human-readable colour name
_COLOUR_TABLE: list[Tuple[Tuple[int, int, int], str]] = [
    ((0,   0,   0),    "black"),
    ((255, 255, 255),  "white"),
    ((128, 128, 128),  "grey"),
    ((192, 192, 192),  "light grey"),
    ((64,  64,  64),   "dark grey"),
    ((139, 0,   0),    "dark red"),
    ((255, 0,   0),    "red"),
    ((255, 99,  71),   "coral"),
    ((255, 165, 0),    "orange"),
    ((255, 215, 0),    "gold"),
    ((255, 255, 0),    "yellow"),
    ((0,   128, 0),    "green"),
    ((0,   255, 0),    "bright green"),
    ((0,   128, 128),  "teal"),
    ((0,   0,   128),  "navy"),
    ((0,   0,   255),  "blue"),
    ((100, 149, 237),  "cornflower blue"),
    ((135, 206, 235),  "sky blue"),
    ((75,  0,   130),  "indigo"),
    ((128, 0,   128),  "purple"),
    ((255, 20,  147),  "deep pink"),
    ((255, 182, 193),  "light pink"),
    ((210, 180, 140),  "tan"),
    ((139, 69,  19),   "brown"),
    ((245, 245, 220),  "beige"),
    ((64,  224, 208),  "turquoise"),
    ((176, 196, 222),  "steel blue"),
    ((112, 128, 144),  "slate grey"),
    ((34,  139, 34),   "forest green"),
    ((107, 142, 35),   "olive"),
    ((255, 140, 0),    "dark orange"),
    ((220, 20,  60),   "crimson"),
    ((72,  61,  139),  "dark slate blue"),
    ((188, 143, 143),  "rosy brown"),
    ((47,  79,  79),   "dark teal"),
]


def hex_to_colour_name(hex_colour: str) -> str:
    """Return the closest human-readable colour name for a hex colour string."""
    try:
        r, g, b = hex_to_rgb(hex_colour)
    except Exception:
        return "coloured"
    best_name = "coloured"
    best_dist = float("inf")
    for (cr, cg, cb), name in _COLOUR_TABLE:
        dist = (r - cr) ** 2 + (g - cg) ** 2 + (b - cb) ** 2
        if dist < best_dist:
            best_dist = dist
            best_name = name
    return best_name


def rgb_to_hex(rgb: tuple[int, int, int]) -> str:
    """Convert RGB tuple to hex color."""
    return '#{:02x}{:02x}{:02x}'.format(rgb[0], rgb[1], rgb[2])


def color_distance(color1: str, color2: str) -> float:
    """
    Calculate Euclidean distance between two colors in RGB space.
    
    Args:
        color1: Hex color string (e.g., "#4A90E2")
        color2: Hex color string (e.g., "#FF5733")
    
    Returns:
        Distance value (0-441.67, where 0 is identical)
    """
    rgb1 = hex_to_rgb(color1)
    rgb2 = hex_to_rgb(color2)
    
    return math.sqrt(
        (rgb1[0] - rgb2[0]) ** 2 +
        (rgb1[1] - rgb2[1]) ** 2 +
        (rgb1[2] - rgb2[2]) ** 2
    )


def validate_image_format(filename: str) -> bool:
    """Validate if file has an allowed image extension."""
    allowed_extensions = {'.jpg', '.jpeg', '.png', '.webp'}
    return any(filename.lower().endswith(ext) for ext in allowed_extensions)


def generate_filename(original_filename: str, item_id: str) -> str:
    """Generate a unique filename for uploaded images."""
    extension = original_filename.split('.')[-1].lower()
    return f"{item_id}.{extension}"
