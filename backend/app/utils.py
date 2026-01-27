import math


def hex_to_rgb(hex_color: str) -> tuple[int, int, int]:
    """Convert hex color to RGB tuple."""
    hex_color = hex_color.lstrip('#')
    return tuple(int(hex_color[i:i+2], 16) for i in (0, 2, 4))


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
