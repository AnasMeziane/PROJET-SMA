"""Entry point for the Smart Agriculture FastAPI backend."""
from pathlib import Path

from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import text
from sqlalchemy.orm import Session

from .core.database import check_database_connection, get_db
from .routers import auth, predictions, diseases, products, messages, news, admin

app = FastAPI(title="Smart Agriculture API", version="0.1.0")

# --- CORS (allow React dev server) ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3001",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Static files (uploaded images) ---
UPLOAD_DIR = Path(__file__).resolve().parent.parent / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")

# --- Include routers ---
app.include_router(auth.router)
app.include_router(predictions.router)
app.include_router(diseases.router)
app.include_router(products.router)
app.include_router(messages.router)
app.include_router(news.router)
app.include_router(admin.router)


@app.on_event("startup")
def startup_event() -> None:
    """Verify the database connectivity when the server boots."""

    check_database_connection()


@app.get("/", tags=["root"])
def root():
    """API root — basic info."""
    return {"message": "Smart Agriculture API", "version": "0.1.0", "docs": "/docs"}


@app.get("/health/db", tags=["health"])
def database_health(db: Session = Depends(get_db)) -> dict:
    """Lightweight endpoint to ensure the DB connection stays healthy."""

    db.execute(text("SELECT 1"))
    return {"status": "ok"}
