from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from sqlalchemy.orm import Session
from pathlib import Path
import io
import logging
from app.database import get_db
from app.schemas import UploadResponse
from app.services.vision import vision_service
from app.services.classifier import classifier_service
from app.services.image_processor import (
    extract_dominant_colors,
    crop_image,
    save_uploaded_file,
    create_thumbnail
)
from app.utils import validate_image_format, generate_filename
from app.config import settings
from app import crud
from PIL import Image

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/upload", tags=["upload"])


@router.post("", response_model=UploadResponse)
async def upload_clothing_image(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    """
    Upload and process a clothing image.
    
    Steps:
    1. Validate file format
    2. Save uploaded file
    3. Detect clothing with YOLOv8
    4. Crop to detected region
    5. Extract dominant color
    6. Store in database
    7. Return processed item
    """
    # Validate file format (extension check)
    if not validate_image_format(file.filename):
        raise HTTPException(
            status_code=400,
            detail="Invalid file format. Allowed: jpg, jpeg, png, webp"
        )
    
    try:
        # Read file content
        content = await file.read()

        # H2 — Enforce file size limit BEFORE doing any disk/ML work
        if len(content) > settings.max_file_size:
            raise HTTPException(
                status_code=413,
                detail=f"File too large. Maximum allowed size is {settings.max_file_size // 1_048_576} MB."
            )

        # M2 — Validate actual file content is a real image (magic-bytes check)
        try:
            img_check = Image.open(io.BytesIO(content))
            img_check.verify()  # raises if not a valid image
        except Exception:
            raise HTTPException(
                status_code=400,
                detail="File content is not a valid image."
            )

        # M1 — Sanitise filename to prevent path traversal
        safe_name = Path(file.filename).name  # strips any ../ segments

        # Generate temporary path using safe basename only
        temp_path = settings.upload_dir / f"temp_{safe_name}"
        save_uploaded_file(content, str(temp_path))
        
        logger.info(f"Processing uploaded file: {file.filename}")

        # --- Category resolution ---------------------------------------------
        # Always run YOLO for the bounding box
        detection = vision_service.detect_clothing(str(temp_path))

        if detection:
            bbox, _, _ = detection
        else:
            logger.warning("No YOLO detection — using fallback bbox")
            bbox = vision_service.get_fallback_bbox(str(temp_path))
            
        # Crop image to detected region FIRST
        # Create item in database to get ID
        item_name = file.filename.rsplit('.', 1)[0].replace('_', ' ').replace('-', ' ').title()
        
        # Generate temporary item
        temp_item = crud.create_wardrobe_item(
            db=db,
            name=item_name,
            category="top",  # Temporary category
            color_hex="#000000",
            image_path="temp"
        )
        
        # Generate final paths
        final_filename = generate_filename(file.filename, temp_item.id)
        final_path = settings.upload_dir / final_filename
        
        # Crop image to detected region
        crop_image(str(temp_path), bbox, str(final_path))
        
        # Run classification on the cropped image — returns (category, sub_category)
        category, sub_category = classifier_service.infer_category(str(final_path))
        logger.info(f"Classified {file.filename}: category='{category}', sub_category='{sub_category}'")
        
        # Extract dominant colors (returns a sorted list of up to 3 hex codes)
        dominant_colors = extract_dominant_colors(str(final_path), k=settings.kmeans_clusters)
        
        primary_color_hex = dominant_colors[0] if len(dominant_colors) > 0 else "#000000"
        secondary_color_hex = dominant_colors[1] if len(dominant_colors) > 1 else None
        tertiary_color_hex = dominant_colors[2] if len(dominant_colors) > 2 else None
        
        # Generate descriptive name (e.g. "Black Zip-Up Hoodie") using the primary color
        item_name = classifier_service.generate_item_name(str(final_path), sub_category, primary_color_hex)
        logger.info(f"Generated descriptive name: '{item_name}'")
        # ----------------------------------------------------------------------
        
        # Create thumbnail
        create_thumbnail(str(final_path))
        
        temp_item.name = item_name
        temp_item.category = category
        temp_item.sub_category = sub_category
        temp_item.color_hex = primary_color_hex
        temp_item.secondary_color_hex = secondary_color_hex
        temp_item.tertiary_color_hex = tertiary_color_hex
        temp_item.image_path = final_filename
        db.commit()
        db.refresh(temp_item)
        
        # Clean up temp file
        temp_path.unlink(missing_ok=True)
        
        logger.info(f"Successfully processed item: {temp_item.id}")
        
        return UploadResponse(
            item_id=temp_item.id,
            status="processed",
            category=category,
            sub_category=sub_category,
            color=primary_color_hex,
            secondary_color_hex=secondary_color_hex,
            tertiary_color_hex=tertiary_color_hex,
            name=item_name,
            image_url=f"/uploads/{final_filename}"
        )
        
    except HTTPException:
        raise  # re-raise our own HTTP errors as-is
    except Exception as e:
        logger.error(f"Error processing upload: {e}", exc_info=True)
        # Clean up temp file if it exists
        if 'temp_path' in locals() and temp_path.exists():
            temp_path.unlink(missing_ok=True)
        # H3 — Return a generic message; full detail is in server logs only
        raise HTTPException(status_code=500, detail="Failed to process the uploaded image. Please try again.")
