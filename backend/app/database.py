from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker, Session
from app.models import Base
from app.config import settings
import logging

logger = logging.getLogger(__name__)

# Create database engine
engine = create_engine(
    settings.database_url,
    connect_args={"check_same_thread": False} if "sqlite" in settings.database_url else {}
)

# Create session factory
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def _column_exists(conn, table: str, column: str) -> bool:
    """Return True if `column` already exists in `table` (SQLite-safe)."""
    result = conn.execute(text(f"PRAGMA table_info({table})"))
    return any(row[1] == column for row in result)


def run_migrations():
    """Apply any schema migrations that are not handled by create_all."""
    with engine.begin() as conn:
        # Add sub_category column to wardrobe_items if it's missing
        if not _column_exists(conn, "wardrobe_items", "sub_category"):
            logger.info("Migration: adding 'sub_category' column to wardrobe_items")
            conn.execute(text(
                "ALTER TABLE wardrobe_items ADD COLUMN sub_category TEXT"
            ))
            
        # Add secondary_color_hex 
        if not _column_exists(conn, "wardrobe_items", "secondary_color_hex"):
            logger.info("Migration: adding 'secondary_color_hex' column to wardrobe_items")
            conn.execute(text(
                "ALTER TABLE wardrobe_items ADD COLUMN secondary_color_hex TEXT"
            ))
            
        # Add tertiary_color_hex
        if not _column_exists(conn, "wardrobe_items", "tertiary_color_hex"):
            logger.info("Migration: adding 'tertiary_color_hex' column to wardrobe_items")
            conn.execute(text(
                "ALTER TABLE wardrobe_items ADD COLUMN tertiary_color_hex TEXT"
            ))

        # Add is_saved to outfits
        if not _column_exists(conn, "outfits", "is_saved"):
            logger.info("Migration: adding 'is_saved' column to outfits")
            conn.execute(text(
                "ALTER TABLE outfits ADD COLUMN is_saved BOOLEAN DEFAULT FALSE"
            ))


def init_db():
    """Initialize the database by creating all tables, then run migrations."""
    Base.metadata.create_all(bind=engine)
    run_migrations()


def get_db():
    """Dependency to get database session."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

