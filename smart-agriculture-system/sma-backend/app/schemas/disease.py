"""Disease detection schemas."""
from datetime import date
from typing import Optional
from pydantic import BaseModel, Field


class DiseaseDetectionCreate(BaseModel):
    PlantId: Optional[int] = None


class DiseaseDetectionOut(BaseModel):
    id: int
    disease_name: Optional[str] = Field(None, validation_alias="NomMaladie")
    description: Optional[str] = Field(None, validation_alias="Description")
    detected_at: Optional[date] = Field(None, validation_alias="Date")
    severity: Optional[str] = Field(None, validation_alias="NiveauGravite")
    treatment: Optional[str] = Field(None, validation_alias="Solution")
    symptoms: Optional[str] = Field(None, validation_alias="Symptome")
    prevention: Optional[str] = Field(None, validation_alias="Prevention")
    image_path: Optional[str] = Field(None, validation_alias="ImagePath")
    confidence_score: Optional[float] = Field(None, validation_alias="ConfidenceScore")
    user_id: Optional[int] = Field(None, validation_alias="UserId")

    model_config = {
        "from_attributes": True,
        "populate_by_name": True,
    }
