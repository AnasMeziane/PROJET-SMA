"""Prediction schemas — CropCareAI input / output models."""
from datetime import date
from typing import Optional, List
from pydantic import BaseModel


class PredictionCreate(BaseModel):
    crop_type: str
    land_area: float
    soil_type: str
    irrigation_type: str
    planting_date: Optional[date] = None
    location: str
    product_id: Optional[int] = None


class RecommendationOut(BaseModel):
    id: int
    ConseilIrrigation: Optional[str] = None
    ConseilEngrais: Optional[str] = None
    ConseilPlantation: Optional[str] = None
    TempsRecolte: Optional[date] = None
    AmeliorationRendement: Optional[str] = None

    class Config:
        from_attributes = True


class PredictionOut(BaseModel):
    id: int
    Date: Optional[date] = None
    RendementPrevue: Optional[float] = None
    RisK: Optional[str] = None
    Profits: Optional[float] = None
    CropType: Optional[str] = None
    LandArea: Optional[float] = None
    SoilType: Optional[str] = None
    IrrigationType: Optional[str] = None
    Location: Optional[str] = None
    Temperature: Optional[float] = None
    Humidity: Optional[float] = None
    Rainfall: Optional[float] = None
    ProductId: Optional[int] = None
    UserId: Optional[int] = None
    recommendations: Optional[List[RecommendationOut]] = []

    class Config:
        from_attributes = True


class PredictionApiResponse(BaseModel):
    """Rich response sent to the frontend after a prediction."""
    id: int
    crop_type: str
    land_area: float
    soil_type: str
    irrigation_type: str
    location: str
    predicted_yield: float
    risk_level: str
    expected_profit: float
    temperature: float
    humidity: float
    rainfall: float
    recommendations: str
    created_at: str
