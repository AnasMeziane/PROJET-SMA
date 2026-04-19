"""File upload utilities."""
import os
import uuid
from pathlib import Path

from fastapi import UploadFile

UPLOAD_DIR = Path(__file__).resolve().parents[2] / "uploads"
ALLOWED_IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".gif", ".webp"}


def ensure_upload_dir(subfolder: str = "") -> Path:
    """Create the upload directory if it doesn't exist and return its path."""
    target = UPLOAD_DIR / subfolder if subfolder else UPLOAD_DIR
    target.mkdir(parents=True, exist_ok=True)
    return target


async def save_upload_file(file: UploadFile, subfolder: str = "") -> str:
    """Save an uploaded file and return its relative path."""
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in ALLOWED_IMAGE_EXTENSIONS:
        raise ValueError(f"Extension non autorisée: {ext}")

    target_dir = ensure_upload_dir(subfolder)
    unique_name = f"{uuid.uuid4().hex}{ext}"
    file_path = target_dir / unique_name

    content = await file.read()
    with open(file_path, "wb") as f:
        f.write(content)

    return f"uploads/{subfolder}/{unique_name}" if subfolder else f"uploads/{unique_name}"
