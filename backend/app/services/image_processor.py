from PIL import Image
import numpy as np
from sklearn.cluster import KMeans
from pathlib import Path
from typing import Tuple, Optional, List
from app.utils import rgb_to_hex


def extract_dominant_colors(image_path: str, k: int = 3) -> List[str]:
    """
    Extract the top dominant colors from an image using K-means clustering.
    
    Args:
        image_path: Path to the image file
        k: Number of clusters for K-means (default: 3)
    
    Returns:
        List of hex color strings, ordered by dominance (largest cluster first)
    """
    # Load image
    img = Image.open(image_path)
    img = img.convert('RGB')
    
    # Resize for faster processing
    img = img.resize((150, 150))
    
    # Convert to numpy array and reshape
    img_array = np.array(img)
    pixels = img_array.reshape(-1, 3)
    
    # Apply K-means clustering
    kmeans = KMeans(n_clusters=k, random_state=42, n_init=10)
    kmeans.fit(pixels)
    
    # Get cluster centers (dominant colors)
    colors = kmeans.cluster_centers_
    
    # Count pixels in each cluster
    labels = kmeans.labels_
    counts = np.bincount(labels)
    
    # Sort clusters by size in descending order
    sorted_indices = np.argsort(counts)[::-1]
    
    dominant_colors = []
    for idx in sorted_indices:
        rgb = tuple(int(c) for c in colors[idx])
        dominant_colors.append(rgb_to_hex(rgb))
        
    return dominant_colors


def crop_image(
    image_path: str,
    bbox: Tuple[int, int, int, int],
    output_path: str
) -> str:
    """
    Crop an image based on bounding box coordinates.
    
    Args:
        image_path: Path to the original image
        bbox: Bounding box as (x1, y1, x2, y2)
        output_path: Path to save the cropped image
    
    Returns:
        Path to the cropped image
    """
    img = Image.open(image_path)
    
    # Ensure bbox is within image bounds
    width, height = img.size
    x1, y1, x2, y2 = bbox
    x1 = max(0, min(x1, width))
    y1 = max(0, min(y1, height))
    x2 = max(0, min(x2, width))
    y2 = max(0, min(y2, height))
    
    # Crop image
    cropped = img.crop((x1, y1, x2, y2))
    
    # Save cropped image
    cropped.save(output_path)
    
    return output_path


def create_thumbnail(image_path: str, size: Tuple[int, int] = (400, 600)) -> str:
    """
    Create a thumbnail of an image.
    
    Args:
        image_path: Path to the original image
        size: Thumbnail size as (width, height)
    
    Returns:
        Path to the thumbnail
    """
    img = Image.open(image_path)
    img.thumbnail(size, Image.Resampling.LANCZOS)
    img.save(image_path)
    return image_path


def save_uploaded_file(file_content: bytes, output_path: str) -> str:
    """
    Save uploaded file content to disk.
    
    Args:
        file_content: Binary content of the file
        output_path: Path to save the file
    
    Returns:
        Path to the saved file
    """
    # Ensure parent directory exists
    Path(output_path).parent.mkdir(parents=True, exist_ok=True)
    
    # Write file
    with open(output_path, 'wb') as f:
        f.write(file_content)
    
    return output_path
