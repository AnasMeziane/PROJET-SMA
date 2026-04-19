"""CropCareAI Prediction & Recommendation router."""
import json
from datetime import date
from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload

from ..core.database import get_db
from ..core.dependencies import get_current_user
from ..models.user import User
from ..models.prediction import Prediction
from ..models.recommendation import Recommendation
from ..schemas.prediction import PredictionCreate, PredictionApiResponse
from ..services.prediction_service import predict_yield, VALID_CROPS
from ..services.weather_service import get_weather_data

router = APIRouter(prefix="/predictions", tags=["Predictions"])


def _prediction_to_response(p: Prediction) -> dict:
    """Convert a DB Prediction row into the frontend-friendly response dict."""
    recs = []
    for r in (p.recommendations or []):
        if r.ConseilPlantation:
            recs.append(f"🌱 Plantation : {r.ConseilPlantation}")
        if r.ConseilIrrigation:
            recs.append(f"💧 Irrigation : {r.ConseilIrrigation}")
        if r.ConseilEngrais:
            recs.append(f"🧪 Engrais : {r.ConseilEngrais}")
        if r.AmeliorationRendement:
            recs.append(f"📈 Amélioration : {r.AmeliorationRendement}")
        if r.TempsRecolte:
            recs.append(f"📅 Récolte estimée : {r.TempsRecolte.strftime('%d/%m/%Y')}")

    return {
        "id": p.id,
        "crop_type": p.CropType or "",
        "land_area": p.LandArea or 0,
        "soil_type": p.SoilType or "",
        "irrigation_type": p.IrrigationType or "",
        "location": p.Location or "",
        "predicted_yield": p.RendementPrevue or 0,
        "risk_level": p.RisK or "Medium",
        "expected_profit": p.Profits or 0,
        "temperature": p.Temperature or 0,
        "humidity": p.Humidity or 0,
        "rainfall": p.Rainfall or 0,
        "recommendations": json.dumps(recs, ensure_ascii=False),
        "created_at": p.Date.isoformat() if p.Date else date.today().isoformat(),
    }


@router.post("/", response_model=PredictionApiResponse, status_code=status.HTTP_201_CREATED)
async def create_prediction(
    data: PredictionCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Run CropCareAI model on user inputs + weather data and save prediction."""
    # 0. Validate crop type
    crop_key = data.crop_type.lower().strip()
    if crop_key not in VALID_CROPS:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Culture '{data.crop_type}' non reconnue. Cultures supportées : {', '.join(sorted(VALID_CROPS))}",
        )

    # 1. Fetch live weather data for the location
    weather = await get_weather_data(data.location)
    temperature = weather["temperature"]
    humidity = weather["humidity"]
    rainfall = weather["rainfall"]

    # 2. Run CropCareAI ML models
    result = predict_yield(
        crop_type=data.crop_type,
        land_area=data.land_area,
        soil_type=data.soil_type,
        irrigation_type=data.irrigation_type,
        temperature=temperature,
        humidity=humidity,
        rainfall=rainfall,
    )

    # 3. Save prediction to DB
    prediction = Prediction(
        Date=data.planting_date or date.today(),
        RendementPrevue=result["rendement"],
        RisK=result["risk"],
        Profits=result["profits"],
        CropType=data.crop_type,
        LandArea=data.land_area,
        SoilType=data.soil_type,
        IrrigationType=data.irrigation_type,
        Location=data.location,
        Temperature=temperature,
        Humidity=humidity,
        Rainfall=rainfall,
        ProductId=data.product_id,
        UserId=current_user.id,
    )
    db.add(prediction)
    db.commit()
    db.refresh(prediction)

    # 4. Save recommendation to DB
    rec = Recommendation(
        ConseilIrrigation=result["conseil_irrigation"],
        ConseilEngrais=result["conseil_engrais"],
        ConseilPlantation=result["conseil_plantation"],
        TempsRecolte=result["temps_recolte"],
        AmeliorationRendement=result["amelioration_rendement"],
        PredictionId=prediction.id,
        UserId=current_user.id,
    )
    db.add(rec)
    db.commit()
    db.refresh(prediction)

    # 5. Return rich response for frontend
    return {
        "id": prediction.id,
        "crop_type": data.crop_type,
        "land_area": data.land_area,
        "soil_type": data.soil_type,
        "irrigation_type": data.irrigation_type,
        "location": data.location,
        "predicted_yield": result["rendement"],
        "risk_level": result["risk"],
        "expected_profit": result["profits"],
        "temperature": temperature,
        "humidity": humidity,
        "rainfall": rainfall,
        "recommendations": result["recommendations_json"],
        "created_at": prediction.Date.isoformat(),
    }

@router.get("/", response_model=List[PredictionApiResponse])
def get_my_predictions(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get all predictions for the current user (history)."""
    predictions = (
        db.query(Prediction)
        .options(joinedload(Prediction.recommendations))
        .filter(Prediction.UserId == current_user.id)
        .order_by(Prediction.id.desc())
        .all()
    )
    return [_prediction_to_response(p) for p in predictions]


@router.get("/{prediction_id}", response_model=PredictionApiResponse)
def get_prediction(
    prediction_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get a specific prediction by ID."""
    prediction = (
        db.query(Prediction)
        .options(joinedload(Prediction.recommendations))
        .filter(Prediction.id == prediction_id, Prediction.UserId == current_user.id)
        .first()
    )
    if not prediction:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Prédiction non trouvée")
    return _prediction_to_response(prediction)


@router.delete("/{prediction_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_prediction(
    prediction_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Delete a prediction and its recommendations."""
    prediction = (
        db.query(Prediction)
        .filter(Prediction.id == prediction_id, Prediction.UserId == current_user.id)
        .first()
    )
    if not prediction:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Prédiction non trouvée")
    db.query(Recommendation).filter(Recommendation.PredictionId == prediction_id).delete()
    db.delete(prediction)
    db.commit()
