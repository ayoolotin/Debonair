# Debonair Backend

FastAPI backend for the Debonair wardrobe management system with YOLOv8 image processing and rule-based outfit generation.

## Features

- **Image Upload & Processing**: Async upload with YOLOv8 clothing detection
- **Feature Extraction**: Automated category and color extraction using K-means
- **Outfit Generation**: Rule-based engine with color harmony scoring
- **Local-First**: Privacy-preserving local storage with SQLite
- **RESTful API**: Clean FastAPI endpoints with automatic documentation

## Tech Stack

- **Framework**: FastAPI (async)
- **Database**: SQLite with SQLAlchemy ORM
- **Vision**: YOLOv8 (ultralytics)
- **Image Processing**: OpenCV, Pillow, scikit-learn
- **Python**: 3.11+

## Setup

### 1. Create Virtual Environment

```bash
# Windows
python -m venv venv
venv\Scripts\activate

# macOS/Linux
python3 -m venv venv
source venv/bin/activate
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

### 3. Configure Environment

```bash
# Copy example env file
copy .env.example .env

# Edit .env if needed (defaults should work for local development)
```

### 4. Run Development Server

```bash
python run.py
```

The API will be available at:
- **API**: http://localhost:8000
- **Docs**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## API Endpoints

### Upload
- `POST /upload` - Upload and process clothing image

### Wardrobe
- `GET /wardrobe` - Get all wardrobe items
- `GET /wardrobe/{id}` - Get single item
- `PATCH /wardrobe/{id}` - Update item (rename, favorite)
- `DELETE /wardrobe/{id}` - Delete item

### Outfits
- `POST /outfits/generate` - Generate outfit suggestions

### Feedback
- `POST /feedback` - Submit user feedback

## Architecture

```
backend/
├── app/
│   ├── routes/          # API endpoints
│   │   ├── upload.py    # Image upload
│   │   ├── wardrobe.py  # Wardrobe CRUD
│   │   ├── outfits.py   # Outfit generation
│   │   └── feedback.py  # Feedback capture
│   ├── services/        # Business logic
│   │   ├── vision.py    # YOLOv8 detection
│   │   ├── image_processor.py  # Image processing
│   │   └── outfit_engine.py    # Outfit generation
│   ├── models.py        # SQLAlchemy models
│   ├── schemas.py       # Pydantic schemas
│   ├── crud.py          # Database operations
│   ├── database.py      # DB connection
│   ├── config.py        # Configuration
│   ├── utils.py         # Utilities
│   └── main.py          # FastAPI app
├── uploads/             # Uploaded images (created automatically)
├── requirements.txt     # Python dependencies
├── run.py              # Dev server launcher
└── README.md           # This file
```

## Image Processing Pipeline

1. **Upload**: Receive multipart file upload
2. **Detection**: YOLOv8 detects clothing with ≥70% confidence
3. **Cropping**: Extract detected region (fallback to center crop)
4. **Color Extraction**: K-means clustering (k=3) for dominant color
5. **Category Mapping**: Map YOLO classes to simplified categories
6. **Storage**: Save cropped image and metadata to database

## Outfit Generation Rules

### Constraints
- **Mandatory**: Top + Bottom (or dress)
- **Max 1 Outer**: Only one jacket/coat per outfit
- **Optional**: Shoes and accessories

### Color Harmony
- Euclidean distance in RGB space
- Threshold: <120 for harmonious combinations
- Scoring: Lower distance = higher score

### Ranking
1. Color harmony score
2. Diversity bonus (prefer different items)
3. Completeness bonus (4+ items)

## Configuration

Edit `.env` to customize:

```env
# Database
DATABASE_URL=sqlite:///./debonair.db

# Upload settings
UPLOAD_DIR=uploads
MAX_FILE_SIZE=10485760  # 10MB

# YOLOv8 settings
YOLO_MODEL=yolov8n.pt
YOLO_CONFIDENCE_THRESHOLD=0.7

# Color extraction
KMEANS_CLUSTERS=3

# Outfit generation
COLOR_HARMONY_THRESHOLD=120
MIN_OUTFITS=3
MAX_OUTFITS=5

# Server
HOST=0.0.0.0
PORT=8000
```

## Development

### Hot Reload
The development server automatically reloads on code changes.

### Logging
Logs are output to console with INFO level by default.

### API Documentation
FastAPI automatically generates interactive API docs:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Testing

```bash
# Run tests (when implemented)
pytest tests/

# Test specific module
pytest tests/test_vision.py
```

## Troubleshooting

### YOLOv8 Model Download
On first run, YOLOv8 will download the model (~6MB). This may take a moment.

### Image Detection Issues
If detection fails frequently:
1. Check image quality (clear, well-lit photos work best)
2. Adjust `YOLO_CONFIDENCE_THRESHOLD` in `.env`
3. Check logs for detection details

### Database Issues
To reset the database:
```bash
rm debonair.db
# Restart server to recreate
```

## Production Deployment

For production deployment:
1. Set `reload=False` in `run.py`
2. Use a production WSGI server (e.g., Gunicorn)
3. Configure proper CORS origins
4. Set up proper logging
5. Use environment variables for sensitive config

## License

Private project - All rights reserved
