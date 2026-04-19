"""CropCareAI Prediction Service — crop yield prediction and recommendations.

Uses agricultural knowledge base + heuristic models to provide:
- Crop yield prediction (tonnes)
- Risk level assessment (Low / Medium / High) based on weather vs optimal ranges
- Expected profit estimation (DH - Dirhams marocains)
- Contextual recommendations (irrigation, fertilizer, planting, pest, soil, water)
"""
import json
from datetime import date, timedelta

from ..ml.crop_data import (
    CROP_PRICES, CROP_YIELD_RANGES, SOIL_MULTIPLIERS, IRRIGATION_MULTIPLIERS,
    IRRIGATION_ADVICE, FERTILIZER_ADVICE, PLANTING_ADVICE,
    PEST_ADVICE, SOIL_ADVICE, WATER_ADVICE,
)

# Set of valid crop names (lowercase)
VALID_CROPS = set(CROP_YIELD_RANGES.keys())
VALID_SOILS = set(SOIL_MULTIPLIERS.keys())
VALID_IRRIGATIONS = set(IRRIGATION_MULTIPLIERS.keys())


def _weather_score(value: float, optimal_min: float, optimal_max: float) -> float:
    """Return a 0-1 score: 1.0 when value is inside [optimal_min, optimal_max],
    decreasing linearly as the value moves away from the range.
    """
    if optimal_min <= value <= optimal_max:
        return 1.0
    if value < optimal_min:
        distance = optimal_min - value
        tolerance = max(optimal_min * 0.5, 1.0)
        return max(0.0, 1.0 - distance / tolerance)
    # value > optimal_max
    distance = value - optimal_max
    tolerance = max(optimal_max * 0.5, 1.0)
    return max(0.0, 1.0 - distance / tolerance)


def _compute_risk(
    crop_key: str, soil_key: str, irr_key: str,
    temperature: float, humidity: float, rainfall: float,
) -> tuple:
    """Rule-based risk assessment returning (risk_label, overall_score 0-1).

    Score near 1.0 = favourable = Low risk.
    """
    crop_info = CROP_YIELD_RANGES.get(crop_key, {})
    opt_temp = crop_info.get("optimal_temp", (15, 30))
    opt_hum = crop_info.get("optimal_humidity", (40, 70))
    opt_rain = crop_info.get("optimal_rainfall", (300, 800))

    temp_score = _weather_score(temperature, opt_temp[0], opt_temp[1])
    hum_score = _weather_score(humidity, opt_hum[0], opt_hum[1])
    rain_score = _weather_score(rainfall, opt_rain[0], opt_rain[1])

    soil_mult = SOIL_MULTIPLIERS.get(soil_key, {}).get(crop_key, 0.8)
    soil_score = min(soil_mult / 1.2, 1.0)

    irr_mult = IRRIGATION_MULTIPLIERS.get(irr_key, 0.8)
    irr_score = min(irr_mult / 1.15, 1.0)

    overall = (
        temp_score * 0.25
        + hum_score * 0.15
        + rain_score * 0.25
        + soil_score * 0.15
        + irr_score * 0.20
    )

    if overall >= 0.70:
        return "Low", overall
    elif overall >= 0.45:
        return "Medium", overall
    else:
        return "High", overall


def predict_yield(
    crop_type: str,
    land_area: float,
    soil_type: str,
    irrigation_type: str,
    temperature: float,
    humidity: float,
    rainfall: float,
) -> dict:
    """Run CropCareAI prediction and return yield + recommendations.

    Returns a dict with:
        rendement, risk, profits,
        conseil_irrigation, conseil_engrais, conseil_plantation,
        temps_recolte, amelioration_rendement,
        recommendations_json (JSON string for frontend)
    """
    crop_key = crop_type.lower().strip()
    soil_key = soil_type.lower().strip()
    irr_key = irrigation_type.lower().strip()

    crop_info = CROP_YIELD_RANGES[crop_key]
    yield_min = crop_info["min"]
    yield_max = crop_info["max"]

    # --- Rule-based risk ---
    risk_label, overall_score = _compute_risk(
        crop_key, soil_key, irr_key, temperature, humidity, rainfall,
    )

    # --- Yield estimation based on conditions score + multipliers ---
    soil_mult = SOIL_MULTIPLIERS.get(soil_key, {}).get(crop_key, 0.8)
    irr_mult = IRRIGATION_MULTIPLIERS.get(irr_key, 0.85)

    base_yield_ha = yield_min + (yield_max - yield_min) * overall_score
    yield_per_ha = round(base_yield_ha * soil_mult * irr_mult, 2)
    yield_per_ha = round(max(yield_min * 0.5, min(yield_max * 1.1, yield_per_ha)), 2)

    predicted_yield = round(yield_per_ha * land_area, 2)

    # --- Profit Estimation (in Moroccan Dirhams) ---
    price_per_tonne = CROP_PRICES.get(crop_key, 3000)
    profits = round(predicted_yield * price_per_tonne, 2)

    # --- Generate Contextual Recommendations ---
    conseil_irrigation = IRRIGATION_ADVICE.get(
        irr_key,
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

    # Yield improvement advice based on actual conditions vs optimal
    ameliorations = []
    opt_temp = crop_info.get("optimal_temp", (15, 30))
    opt_hum = crop_info.get("optimal_humidity", (40, 70))

    if temperature < opt_temp[0]:
        ameliorations.append(f"Température basse ({temperature}°C). Utiliser des tunnels ou paillage pour réchauffer le sol.")
    elif temperature > opt_temp[1]:
        ameliorations.append(f"Température élevée ({temperature}°C). Installer des filets d'ombrage et augmenter l'irrigation.")

    if humidity < opt_hum[0]:
        ameliorations.append("Humidité faible. Pailler le sol pour conserver l'humidité.")
    elif humidity > opt_hum[1]:
        ameliorations.append("Humidité élevée. Surveiller les maladies fongiques et améliorer la ventilation.")

    if risk_label == "High":
        ameliorations.append("Risque élevé détecté : diversifier les cultures pour réduire les pertes potentielles.")
    elif risk_label == "Medium":
        ameliorations.append("Risque modéré : surveiller les conditions météorologiques et ajuster les pratiques si nécessaire.")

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
        soil_key,
        "Effectuer une analyse de sol annuelle. Maintenir le taux de matière organique au-dessus de 2%.",
    )

    # --- Water Management Advice ---
    opt_rain = crop_info.get("optimal_rainfall", (300, 800))
    if rainfall > opt_rain[1] * 1.2:
        conseil_eau = WATER_ADVICE["excess"]
    elif rainfall < opt_rain[0] * 0.6:
        conseil_eau = WATER_ADVICE["deficit"]
    else:
        conseil_eau = WATER_ADVICE["optimal"]

    # JSON recommendations for frontend display
    recommendations_list = [
        f"🌱 Plantation : {conseil_plantation}",
        f"💧 Irrigation : {conseil_irrigation}",
        f"🧪 Engrais : {conseil_engrais}",
        f"🛡️ Protection phytosanitaire : {conseil_pest}",
        f"🌍 Gestion du sol : {conseil_sol}",
        f"💧 Gestion de l'eau : {conseil_eau}",
        f"📈 Amélioration : {amelioration_rendement}",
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
