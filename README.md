# 🧥 Debonair

**AI-Powered Wardrobe Manager with Smart Outfit Generation**

Debonair is an intelligent wardrobe management application that transforms how users organize and discover outfits. Using advanced computer vision and sophisticated styling algorithms, Debonair automatically detects, categorizes, and intelligently pairs clothing items—helping users maximize their wardrobe and reduce daily decision fatigue.

---

## ✨ Features

- **📸 AI-Powered Image Recognition**: Automatically detects and categorizes clothing items using YOLOv8 computer vision
- **🎨 Smart Color Extraction**: Intelligently extracts dominant colors using K-means clustering for accurate wardrobe organization
- **✨ Outfit Generation**: Generates personalized outfit suggestions based on color harmony and style compatibility
- **🎯 Drag-and-Drop Upload**: Intuitive upload interface with real-time processing feedback
- **🔒 Privacy-First Design**: All data stored locally with SQLite—your wardrobe stays on your device
- **🎨 Modern UI**: Minimalist, utility-focused interface with sophisticated micro-interactions and smooth animations
- **📱 Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **♿ Accessible**: Full keyboard navigation, ARIA labels, and semantic HTML for inclusive experience
- **⚡ Fast & Efficient**: Async processing backend for snappy performance

---

## 📁 Project Structure

### Full Repository Layout

```
debonair/
├── frontend/                   # Next.js frontend application
│   ├── app/                    # Next.js App Router pages
│   │   ├── wardrobe/          # Wardrobe management page
│   │   ├── outfits/           # Outfit suggestions page
│   │   ├── upload/            # Image upload page
│   │   ├── about/             # About page
│   │   ├── settings/          # Settings page
│   │   ├── layout.tsx         # Root layout with navigation
│   │   └── page.tsx           # Home page
│   ├── components/            # React components
│   │   ├── layout/            # Layout components (AppLayout)
│   │   ├── views/             # Page-level components
│   │   ├── common/            # Shared feature components
│   │   └── ui/                # Base UI components
│   ├── lib/                   # Utility functions and helpers
│   ├── public/                # Static assets
│   ├── package.json           # Dependencies
│   └── README.md              # Frontend documentation
│
├── backend/                    # FastAPI backend application
│   ├── app/
│   │   ├── routes/            # API endpoint handlers
│   │   │   ├── upload.py      # Image upload endpoint
│   │   │   ├── wardrobe.py    # Wardrobe CRUD operations
│   │   │   ├── outfits.py     # Outfit generation endpoint
│   │   │   └── feedback.py    # User feedback endpoint
│   │   ├── services/          # Business logic layer
│   │   │   ├── vision.py      # YOLOv8 clothing detection
│   │   │   ├── image_processor.py  # Image processing pipeline
│   │   │   └── outfit_engine.py    # Outfit generation algorithm
│   │   ├── models.py          # SQLAlchemy ORM models
│   │   ├── schemas.py         # Pydantic request/response schemas
│   │   ├── crud.py            # Database operations
│   │   ├── database.py        # Database connection & setup
│   │   ├── config.py          # Configuration management
│   │   ├── utils.py           # Utility functions
│   │   └── main.py            # FastAPI app initialisation
│   ├── uploads/               # Uploaded clothing images
│   ├── requirements.txt       # Python dependencies
│   ├── run.py                 # Development server launcher
│   ├── .env.example           # Environment variables template
│   └── README.md              # Backend documentation
│
├── .gitignore
├── .env.example
└── README.md                  # This file
```

### Key Directories at a Glance

| Directory | Purpose |
|-----------|---------|
| `frontend/app` | All pages and routes |
| `frontend/components` | Reusable UI components |
| `backend/app/routes` | API endpoints |
| `backend/app/services` | Core business logic (vision, image processing, outfit generation) |
| `backend/uploads` | Temporary storage for uploaded images |

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: [Next.js 14](https://nextjs.org/) (React with App Router)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)

### Backend
- **Framework**: [FastAPI](https://fastapi.tiangolo.com/) (async Python)
- **Database**: [SQLite](https://www.sqlite.org/) with [SQLAlchemy ORM](https://www.sqlalchemy.org/)
- **Computer Vision**: [YOLOv8](https://github.com/ultralytics/ultralytics) (object detection)
- **Image Processing**: [OpenCV](https://opencv.org/), [Pillow](https://python-pillow.org/), [scikit-learn](https://scikit-learn.org/)
- **API**: RESTful with auto-generated interactive documentation
- **Python**: 3.11+

### DevOps & Tools
- **Version Control**: Git & GitHub
- **Package Management**: npm (frontend), pip (backend)

---

## 📡 API Endpoints

### Upload
- `POST /upload` - Upload and process a clothing image

### Wardrobe Management
- `GET /wardrobe` - Get all wardrobe items
- `GET /wardrobe/{id}` - Get a specific wardrobe item
- `PATCH /wardrobe/{id}` - Update item (rename, favourite)
- `DELETE /wardrobe/{id}` - Delete an item

### Outfit Generation
- `POST /outfits/generate` - Generate outfit suggestions

### Feedback
- `POST /feedback` - Submit user feedback

---

## 🤝 Author

**Ayo Olotin** - Full-Stack Developer & Designer

[![GitHub](https://img.shields.io/badge/GitHub-%40ayoolotin-black?style=for-the-badge&logo=github)](https://github.com/ayoolotin)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Ayo%20Olotin-blue?style=for-the-badge&logo=linkedin)](https://linkedin.com/in/ayoolotin)

Feel free to reach out to discuss ideas, ask questions, or collaborate!

---

## 📝 License

This project is **private**. All rights reserved. © 2026 Ayo Olotin

---

## 🙏 Acknowledgments

- [YOLOv8](https://github.com/ultralytics/ultralytics) - State-of-the-art object detection for clothing recognition
- [FastAPI](https://fastapi.tiangolo.com/) - Modern Python web framework with excellent documentation
- [Next.js](https://nextjs.org/) - React framework for production-ready applications
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS framework

---
