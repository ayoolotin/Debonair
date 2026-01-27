# Frontend-Backend Integration Guide

## Overview

The Debonair frontend and backend are now fully integrated and ready for testing. Both servers are running:
- **Frontend**: http://localhost:3000 (Next.js)
- **Backend**: http://localhost:8000 (FastAPI)

## What's Been Integrated

### API Client (`lib/api.ts`)
Created a comprehensive API client with functions for all backend endpoints:
- `uploadImage(file)` - Upload clothing images
- `getWardrobeItems()` - Fetch all wardrobe items
- `getWardrobeItem(id)` - Get single item
- `updateWardrobeItem(id, data)` - Update item (rename, favorite)
- `deleteWardrobeItem(id)` - Delete item
- `generateOutfits(queryItemId)` - Generate outfit suggestions
- `submitFeedback(data)` - Submit user feedback
- `getImageUrl(path)` - Convert image paths to full URLs

### Updated Pages

#### Wardrobe Page
- **Before**: Mock data with placeholder images
- **After**: Real API data from `GET /wardrobe`
- **Features**:
  - Fetches items on page load
  - Loading skeleton states
  - Error handling with retry
  - Empty state with link to upload
  - Real images from backend

#### Upload Page
- **Before**: Simulated upload with setTimeout
- **After**: Real file upload to `POST /upload`
- **Features**:
  - Actual file upload with FormData
  - Real-time processing status
  - YOLOv8 detection results
  - Error handling with retry
  - Success state with processed images

#### Outfits Page
- **Before**: Mock outfit data
- **After**: Real outfit generation from `POST /outfits/generate`
- **Features**:
  - URL parameter for query item (`?item=<id>`)
  - Fetches query item details
  - Generates outfits using backend engine
  - Loading state during generation
  - Error handling for insufficient items

## Testing the Integration

### 1. Start Both Servers

**Backend** (if not already running):
```bash
cd backend
venv\Scripts\activate
python run.py
```

**Frontend** (if not already running):
```bash
cd frontend
npm run dev
```

### 2. Test Upload Flow

1. Navigate to http://localhost:3000/upload
2. Drag and drop a clothing image or click "Select photos"
3. Watch the upload queue:
   - Status changes to "Processing..."
   - Backend runs YOLOv8 detection
   - Status changes to "Added to wardrobe" (success) or shows error
4. Check the wardrobe page to see the uploaded item

### 3. Test Wardrobe

1. Navigate to http://localhost:3000/wardrobe
2. Should see all uploaded items
3. Hover over cards to see action buttons
4. Check that images load from backend

### 4. Test Outfit Generation

1. From wardrobe, click "Generate outfit" button (in header)
2. Select an item to generate outfits for
3. Navigate to `/outfits?item=<item-id>`
4. Should see:
   - Query item details
   - Loading state while generating
   - 3-5 outfit suggestions
   - Carousel navigation

### 5. Check Backend API Docs

Visit http://localhost:8000/docs to see:
- All available endpoints
- Request/response schemas
- Try out endpoints directly

## API Endpoints Being Used

### Upload
```
POST http://localhost:8000/upload
Content-Type: multipart/form-data

Response:
{
  "item_id": "uuid",
  "status": "processed",
  "category": "top",
  "color": "#4A90E2",
  "name": "Blue Shirt",
  "image_url": "/uploads/uuid.jpg"
}
```

### Get Wardrobe
```
GET http://localhost:8000/wardrobe

Response:
[
  {
    "id": "uuid",
    "name": "Blue Shirt",
    "category": "top",
    "color_hex": "#4A90E2",
    "image_path": "/uploads/uuid.jpg",
    "is_underused": false,
    "is_favorite": false,
    "created_at": "2024-01-27T..."
  }
]
```

### Generate Outfits
```
POST http://localhost:8000/outfits/generate
Content-Type: application/json

{
  "query_item_id": "uuid"
}

Response:
{
  "outfits": [
    {
      "id": "outfit-uuid",
      "items": [...],
      "rule_tags": ["harmonious", "layered"],
      "description": "Balanced color palette with layering"
    }
  ]
}
```

## Environment Configuration

The frontend uses environment variables to configure the API URL:

**File**: `frontend/.env.local`
```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

To change the backend URL (e.g., for production), update this file and restart the frontend server.

## CORS Configuration

The backend is configured to accept requests from:
- http://localhost:3000 (Next.js default)
- http://localhost:5173 (Vite default)

If you change the frontend port, update `backend/app/config.py`:
```python
cors_origins: list[str] = ["http://localhost:3000", "http://localhost:5173"]
```

## Troubleshooting

### Frontend can't connect to backend
- Check that backend is running on port 8000
- Check browser console for CORS errors
- Verify `.env.local` has correct API URL

### Images not loading
- Check that `backend/uploads/` directory exists
- Verify images are being saved during upload
- Check image paths in API responses

### Outfit generation fails
- Need at least 3 items in wardrobe
- Check backend logs for errors
- Verify YOLOv8 model is loaded

### Upload fails
- Check file format (jpg, jpeg, png, webp only)
- Check file size (<10MB)
- Check backend logs for YOLOv8 errors

## Next Steps

1. **Manual Testing**: Test all flows in the browser
2. **Add More Items**: Upload multiple clothing items
3. **Test Outfit Generation**: Generate outfits with different items
4. **Test Edge Cases**: Try invalid files, large files, etc.
5. **Performance Testing**: Measure upload processing time

## Files Changed

### Created
- `frontend/lib/api.ts` - API client library
- `frontend/.env.local` - Environment configuration

### Modified
- `frontend/components/views/WardrobePage.tsx` - Real API integration
- `frontend/components/views/UploadPage.tsx` - Real file upload
- `frontend/components/views/OutfitsPage.tsx` - Real outfit generation
- `frontend/components/common/WardrobeCard.tsx` - Added id prop

All changes maintain the existing UI/UX while connecting to real backend endpoints.
