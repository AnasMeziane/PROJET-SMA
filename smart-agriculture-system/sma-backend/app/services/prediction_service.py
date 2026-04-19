"""CropCareAI Prediction Service — ML-powered crop yield prediction and recommendations.

Loads trained RandomForest models and agricultural knowledge base to provide:
- Crop yield prediction (tonnes)
- Risk level assessment (Low / Medium / High)
- Expected profit estimation (DH - Dirhams marocains)
- Contextual recommendations (irrigation, fertilizer, planting, pest, soil, water, yield improvement)
"""
import os
import json
from datetime import date, timedelta

import numpy as np
import joblib

from ..ml.crop_data import (
    CROP_ENCODING, SOIL_ENCODING, IRRIGATION_ENCODING,
    CROP_PRICES, CROP_YIELD_RANGES,
    IRRIGATION_ADVICE, FERTILIZER_ADVICE, PLANTING_ADVICE,
    PEST_ADVICE, SOIL_ADVICE, WATER_ADVICE,
)

# ---------------------------------------------------------------------------
# Load trained models once at import time
# ---------------------------------------------------------------------------
_MODELS_DIR = os.path.join(os.path.dirname(__file__), "..", "ml", "models")

_yield_model = joblib.load(os.path.join(_MODELS_DIR, "yield_model.pkl"))
_yield_ha_model = joblib.load(os.path.join(_MODELS_DIR, "yield_ha_model.pkl"))
_risk_model = joblib.load(os.path.join(_MODELS_DIR, "risk_model.pkl"))
_risk_encoder = joblib.load(os.path.join(_MODELS_DIR, "risk_encoder.pkl"))


def predict_yield(
    crop_type: str,
    land_area: float,
    soil_type: str,
    irrigation_type: str,
    temperature: float,
    humidity: float,
    rainfall: float,
) -> dict:
    """Run CropCareAI ML models and return prediction + recommendations.

    Returns a dict with:
        rendement, risk, profits,
        conseil_irrigation, conseil_engrais, conseil_plantation,
        temps_recolte, amelioration_rendement,
        recommendations_json (JSON string for frontend)
    """
    # --- Encode features ---
    crop_enc = CROP_ENCODING.get(crop_type.lower(), 0)
    soil_enc = SOIL_ENCODING.get(soil_type.lower(), 0)
    irr_enc = IRRIGATION_ENCODING.get(irrigation_type.lower(), 0)

    features = np.array([[
        crop_enc, soil_enc, irr_enc,
        land_area, temperature, humidity, rainfall,
    ]])

    # --- ML Predictions ---
    predicted_yield = float(_yield_model.predict(features)[0])
    predicted_yield = round(max(0.1, predicted_yield), 2)

    yield_per_ha = float(_yield_ha_model.predict(features)[0])
    yield_per_ha = round(max(0.1, yield_per_ha), 2)

    risk_encoded = _risk_model.predict(features)[0]
    risk_label = _risk_encoder.inverse_transform([risk_encoded])[0]

    # --- Profit Estimation (in Moroccan Dirhams) ---
    crop_key = crop_type.lower()
    price_per_tonne = CROP_PRICES.get(crop_key, 3000)
    profits = round(predicted_yield * price_per_tonne, 2)

    # --- Generate Contextual Recommendations ---
    conseil_irrigation = IRRIGATION_ADVICE.get(
        irrigation_type.lower(),
        "Adaptez votre irrigation selon les besoins en eau de la culture.",
    )
    conseil_engrais = FERTILIZER_ADVICE.get(
        crop_key,
        "Appliquer un engrais équilibré NPK selon l'analyse de sol.",
    )
    conseil_plantation = PLANTING_ADVICE.get(
        crop_key,
        "Respecter les calendriers agricoles locaux pour le semis.",
    )

    # Yield improvement advice based on risk and conditions
    ameliorations = []
    if risk_label == "High":
        ameliorations.append("Risque élevé détecté : diversifier les cultures pour réduire les pertes potentielles.")
    crop_info = CROP_YIELD_RANGES.get(crop_key, {})
    opt_temp = crop_info.get("optimal_temp", (15, 30))
    if temperature < opt_temp[0]:
        ameliorations.append(f"Température basse ({temperature}°C). Utiliser des tunnels ou paillage pour réchauffer le sol.")
    elif temperature > opt_temp[1]:
        ameliorations.append(f"Température élevée ({temperature}°C). Installer des filets d'ombrage et augmenter l'irrigation.")
    opt_hum = crop_info.get("optimal_humidity", (40, 70))
    if humidity < opt_hum[0]:
        ameliorations.append("Humidité faible. Pailler le sol pour conserver l'humidité.")
    elif humidity > opt_hum[1]:
        ameliorations.append("Humidité élevée. Surveiller les maladies fongiques et améliorer la ventilation.")
    if not ameliorations:
        ameliorations.append("Conditions favorables. Maintenir les pratiques actuelles et surveiller la culture régulièrement.")
    amelioration_rendement = " ".join(ameliorations)

    # Estimated harvest time
    crop_days = {
        "wheat": 150, "rice": 130, "corn": 120, "maize": 120,
        "soybean": 110, "cotton": 160, "sugarcane": 300,
        "potato": 100, "tomato": 80, "barley": 130,
        "olive": 200, "date": 180, "citrus": 240,
    }
    days_to_harvest = crop_days.get(crop_key, 120)
    temps_recolte = date.today() + timedelta(days=days_to_harvest)

    # --- Pest & Disease Advice ---
    conseil_pest = PEST_ADVICE.get(
        crop_key,
        "Inspecter régulièrement les cultures. Utiliser la lutte intégrée (IPM) pour gérer les ravageurs.",
    )

    # --- Soil Health Advice ---
    conseil_sol = SOIL_ADVICE.get(
        soil_type.lower(),
        "Effectuer une analyse de sol annuelle. Maintenir le taux de matière organique au-dessus de 2%.",
    )

    # --- Water Management Advice ---
    crop_info_rain = CROP_YIELD_RANGES.get(crop_key, {})
    opt_rain = crop_info_rain.get("optimal_rainfall", (300, 800))
    if rainfall > opt_rain[1]:
        conseil_eau = WATER_ADVICE["excess"]
    elif rainfall < opt_rain[0] * 0.5:
        conseil_eau = WATER_ADVICE["deficit"]
    else:
        conseil_eau = WATER_ADVICE["optimal"]

    # JSON recommendations for frontend display
    recommendations_list = [
        f"🌱 Plantation : {conseil_plantation}",
        f"💧 Irrigation : {conseil_irrigation}",
        f"🧪 Engrais : {conseil_engrais}",
        f"� Protection phytosanitaire : {conseil_pest}",
        f"🌍 Gestion du sol : {conseil_sol}",
        f"💧 Gestion de l'eau : {conseil_eau}",
        f"�📈 Amélioration : {amelioration_rendement}",
        f"📅 Récolte estimée : {temps_recolte.strftime('%d/%m/%Y')} ({days_to_harvest} jours)",
        f"💰 Rendement/ha estimé : {yield_per_ha} tonnes/ha",
        f"💵 Prix estimé du marché : {price_per_tonne:,.0f} DH/tonne",
    ]
    recommendations_json = json.dumps(recommendations_list, ensure_ascii=False)

    return {
        "rendement": predicted_yield,
        "risk": risk_label,
        "profits": profits,
        "conseil_irrigation": conseil_irrigation,
        "conseil_engrais": conseil_engrais,
        "conseil_plantation": conseil_plantation,
        "temps_recolte": temps_recolte,
        "amelioration_rendement": amelioration_rendement,
        "recommendations_json": recommendations_json,
    }
