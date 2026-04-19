"""Plant Disease Detection router — CropCareAI image analysis."""
from datetime import date
from typing import List

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from ..core.database import get_db
from ..core.dependencies import get_current_user
from ..models.user import User
from ..models.disease_detection import DiseaseDetection
from ..schemas.disease import DiseaseDetectionOut
from ..services.disease_service import detect_disease_from_image, save_disease_image

router = APIRouter(prefix="/diseases", tags=["Disease Detection"])

_ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp", "image/gif"}
_MAX_SIZE = 10 * 1024 * 1024  # 10 MB


@router.post("/detect", response_model=DiseaseDetectionOut, status_code=status.HTTP_201_CREATED)
async def detect_plant_disease(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Analyse an uploaded plant/leaf image and detect diseases using CropCareAI."""
    if file.content_type not in _ALLOWED_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Format non supporté. Utilisez JPG, PNG ou WEBP.",
        )

    image_bytes = await file.read()

    if len(image_bytes) > _MAX_SIZE:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Image trop grande. Taille maximale : 10 MB.",
        )

    # Run CropCareAI image analysis
    result = detect_disease_from_image(image_bytes)

    # Save the image to disk
    image_path = save_disease_image(image_bytes, file.filename or "image.jpg")

    detection = DiseaseDetection(
        NomMaladie=result["nom_maladie"],
        Description=result["description"],
        Date=date.today(),
        NiveauGravite=result["niveau_gravite"],
        Solution=result["solution"],
        Symptome=result["symptome"],
        Prevention=result["prevention"],
        ImagePath=image_path,
        ConfidenceScore=result["confidence"],
        PlantId=None,
        UserId=current_user.id,
    )
    db.add(detection)
    db.commit()
    db.refresh(detection)
    return detection


@router.get("/", response_model=List[DiseaseDetectionOut])
def get_my_detections(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get all disease detections for the current user."""
    detections = (
        db.query(DiseaseDetection)
        .filter(DiseaseDetection.UserId == current_user.id)
        .order_by(DiseaseDetection.id.desc())
        .all()
    )
    return detections


@router.get("/{detection_id}", response_model=DiseaseDetectionOut)
def get_detection(
    detection_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get a specific disease detection by ID."""
    detection = (
        db.query(DiseaseDetection)
        .filter(DiseaseDetection.id == detection_id, DiseaseDetection.UserId == current_user.id)
        .first()
    )
    if not detection:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Détection non trouvée")
    return detection


@router.delete("/{detection_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_detection(
    detection_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Delete a disease detection record."""
    detection = (
        db.query(DiseaseDetection)
        .filter(DiseaseDetection.id == detection_id, DiseaseDetection.UserId == current_user.id)
        .first()
    )
    if not detection:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Détection non trouvée")
    db.delete(detection)
    db.commit()
