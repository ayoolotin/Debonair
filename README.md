# Debonair

**AI-Powered Wardrobe Manager with Smart Outfit Generation**

Debonair helps you catalog the clothes you already own and build complete, color-matched outfits. Using local computer vision, zero-shot classification, and a rule-based outfit engine, Debonair organizes your wardrobe on your own device and pairs garments by category and color harmony.

---

## Features

- **Garment Upload & Cropping**: Drag-and-drop single or batch photo uploads (`.jpg`, `.jpeg`, `.png`, `.webp`) with YOLOv8 bounding-box detection and center-crop fallback.
- **Automatic Categorization**: Zero-shot CLIP classification (`transformers`) assigns garments into `top`, `bottom`, `outer`, or `shoes` along with a specific sub-category and descriptive name.
- **Dominant Color Extraction**: K-means clustering extracts up to three dominant hex colors per item (`primary`, `secondary`, `tertiary`).
- **Wardrobe Filtering & Editing**: Responsive grid with category filter buttons (**All**, **Top**, **Bottom**, **Shoes**, **Outerwear**), inline renaming, category/color editing, favorites, underused flags, and deletion.
- **Quality-Gated Outfit Generation**: Builds complete outfits requiring at least a `top`, `bottom`, and `shoes` (+ optional `outer`), scoring RGB color harmony and returning 3–5 outfits—filtering out low-scoring combinations and applying stricter score thresholds for 4th and 5th suggestions.
- **Manual Outfit Builder**: Assemble and save custom outfits directly from your uploaded wardrobe in the **Build Manually** tab (`/outfits?tab=build`), selecting a `top`, `bottom`, `shoes`, and optional `outer` (`POST /outfits/manual`).
- **Saved Outfits & Lookbook**: Browse generated and manual looks in an interactive carousel, save favorites, and manage saved outfits.
- **Privacy-First Local Storage**: Images are stored locally in `backend/uploads/` and metadata in a local SQLite database (`backend/debonair.db`).
- **Theme Support**: Light and dark warm-neutral themes configurable in Settings.

---

## Quick Start

### 1. Backend (FastAPI)

```powershell
cd backend
.\venv\Scripts\activate
python run.py
```

The API runs on `http://localhost:8000` (interactive docs at `http://localhost:8000/docs`).

*(First-time setup: `python -m venv venv`, activate it, `pip install -r requirements.txt`, and `copy .env.example .env`.)*

### 2. Frontend (Next.js)

```powershell
cd frontend
npm run dev
```

Open `http://localhost:3000` in your browser.

*(First-time setup: run `npm install` before `npm run dev`.)*

---

## Project Structure

```
debonair/
├── frontend/                       # Next.js 14 (App Router) application
│   ├── app/
│   │   ├── page.tsx                # Home landing page
│   │   ├── wardrobe/page.tsx       # Wardrobe grid & category filters
│   │   ├── outfits/page.tsx        # Saved outfits, generator & manual builder
│   │   ├── upload/page.tsx         # Drag-and-drop clothing upload
│   │   ├── faq/page.tsx            # Frequently asked questions
│   │   ├── about/page.tsx          # About Debonair
│   │   ├── settings/page.tsx       # Theme & appearance settings
│   │   ├── privacy/page.tsx        # Privacy policy
│   │   ├── terms/page.tsx          # Terms of service
│   │   ├── layout.tsx              # Root layout (DM Sans & Newsreader)
│   │   └── globals.css             # Warm-neutral theme tokens
│   ├── components/
│   │   ├── layout/AppLayout.tsx    # Top navigation, mobile menu & footer
│   │   ├── views/                  # WardrobePage, OutfitsPage, UploadPage
│   │   ├── common/                 # WardrobeCard, OutfitCarousel, ManualOutfitBuilder, etc.
│   │   └── ui/                     # Base UI primitives (shadcn/ui)
│   ├── lib/api.ts                  # Typed backend API client
│   └── package.json
│
├── backend/                        # FastAPI backend application
│   ├── app/
│   │   ├── routes/
│   │   │   ├── upload.py           # POST /upload
│   │   │   ├── wardrobe.py         # GET/PATCH/DELETE /wardrobe
│   │   │   ├── outfits.py          # GET/POST/DELETE /outfits & POST /outfits/manual
│   │   │   └── feedback.py         # POST /feedback
│   │   ├── services/
│   │   │   ├── vision.py           # YOLOv8 detection & crop fallback
│   │   │   ├── classifier.py       # CLIP zero-shot garment classification
│   │   │   ├── image_processor.py  # Cropping, thumbnails & K-means colors
│   │   │   └── outfit_engine.py    # Rule-based outfit scoring & descriptions
│   │   ├── models.py               # SQLAlchemy ORM models
│   │   ├── schemas.py              # Pydantic request/response schemas
│   │   ├── crud.py                 # Database operations
│   │   ├── database.py             # SQLite setup & lightweight migrations
│   │   ├── config.py               # Settings & category mappings
│   │   ├── utils.py                # Color distance & naming helpers
│   │   └── main.py                 # FastAPI app initialization
│   ├── uploads/                    # Local image storage
│   ├── requirements.txt            # Python dependencies
│   └── run.py                      # Development server launcher
│
└── README.md
```

---

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, shadcn/ui, Lucide Icons
- **Backend**: FastAPI, Uvicorn, SQLAlchemy, SQLite, Pydantic
- **Vision & ML**: Ultralytics YOLOv8 (`yolov8n.pt`), HuggingFace `transformers` (CLIP zero-shot classification), OpenCV, Pillow, scikit-learn (K-means)

---

## Author

**Ayo Olotin** — Full-Stack Developer & Designer

[![GitHub](https://img.shields.io/badge/GitHub-%40ayoolotin-black?style=for-the-badge&logo=github)](https://github.com/ayoolotin)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Ayo%20Olotin-blue?style=for-the-badge&logo=linkedin)](https://linkedin.com/in/ayoolotin)

---

## License

This project is **public**. All rights reserved. © 2026 Ayo Olotin
