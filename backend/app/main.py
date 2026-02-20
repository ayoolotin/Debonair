from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager
import logging
from pathlib import Path

from app.config import settings
from app.database import init_db
from app.routes import upload, wardrobe, outfits, feedback
from app.services.classifier import classifier_service

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifespan context manager for startup and shutdown events."""
    # Startup
    logger.info("Starting Debonair backend...")
    
    # Initialize database
    init_db()
    logger.info("Database initialized")
    
    # Ensure upload directory exists
    settings.upload_dir.mkdir(exist_ok=True)
    logger.info(f"Upload directory ready: {settings.upload_dir}")
    
    # Load background models
    classifier_service.load_model()
    
    yield
    
    # Shutdown
    logger.info("Shutting down Debonair backend...")


# Create FastAPI app
app = FastAPI(
    title="Debonair API",
    description="Backend API for Debonair wardrobe management system",
    version="1.0.0",
    lifespan=lifespan
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static files for uploaded images
app.mount("/uploads", StaticFiles(directory=str(settings.upload_dir)), name="uploads")

# Include routers
app.include_router(upload.router)
app.include_router(wardrobe.router)
app.include_router(outfits.router)
app.include_router(feedback.router)


@app.get("/")
def root():
    """Root endpoint."""
    return {
        "message": "Debonair API",
        "version": "1.0.0",
        "docs": "/docs"
    }


@app.get("/health")
def health_check():
    """Health check endpoint."""
    return {"status": "healthy"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host=settings.host,
        port=settings.port,
        reload=True
    )
