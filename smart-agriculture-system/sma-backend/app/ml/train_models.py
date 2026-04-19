"""CropCareAI — Train and save ML models for crop yield prediction and risk assessment.

Generates synthetic but realistic training data based on agricultural knowledge,
then trains RandomForest models and saves them as .pkl files.

Usage:
    python -m app.ml.train_models
"""
import os
import numpy as np
import joblib
from sklearn.ensemble import RandomForestRegressor, RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder

from .crop_data import (
    CROP_YIELD_RANGES, SOIL_MULTIPLIERS, IRRIGATION_MULTIPLIERS,
    CROP_ENCODING, SOIL_ENCODING, IRRIGATION_ENCODING, CROP_PRICES,
)

MODELS_DIR = os.path.join(os.path.dirname(__file__), "models")
N_SAMPLES = 5000
RANDOM_STATE = 42


def _generate_training_data():
    """Generate synthetic agricultural dataset based on real crop science."""
    rng = np.random.RandomState(RANDOM_STATE)
    rows = []

    crops = list(CROP_YIELD_RANGES.keys())
    soils = list(SOIL_MULTIPLIERS.keys())
    irrigations = list(IRRIGATION_MULTIPLIERS.keys())

    for _ in range(N_SAMPLES):
        crop = rng.choice(crops)
        soil = rng.choice(soils)
        irrigation = rng.choice(irrigations)

        info = CROP_YIELD_RANGES[crop]
        base_yield_min, base_yield_max = info["min"], info["max"]
        opt_temp = info["optimal_temp"]
        opt_hum = info["optimal_humidity"]
        opt_rain = info["optimal_rainfall"]

        # Random environmental conditions
        temperature = rng.uniform(5, 45)
        humidity = rng.uniform(10, 95)
        rainfall = rng.uniform(0, 2500)
        land_area = rng.uniform(0.5, 50)

        # Calculate yield based on conditions
        base_yield = rng.uniform(base_yield_min, base_yield_max)

        # Temperature factor
        if opt_temp[0] <= temperature <= opt_temp[1]:
            temp_factor = 1.0
        else:
            dist = min(abs(temperature - opt_temp[0]), abs(temperature - opt_temp[1]))
            temp_factor = max(0.3, 1.0 - dist * 0.04)

        # Humidity factor
        if opt_hum[0] <= humidity <= opt_hum[1]:
            hum_factor = 1.0
        else:
            dist = min(abs(humidity - opt_hum[0]), abs(humidity - opt_hum[1]))
            hum_factor = max(0.4, 1.0 - dist * 0.02)

        # Rainfall factor
        if opt_rain[0] <= rainfall <= opt_rain[1]:
            rain_factor = 1.0
        else:
            dist = min(abs(rainfall - opt_rain[0]), abs(rainfall - opt_rain[1]))
            rain_factor = max(0.3, 1.0 - dist * 0.001)

        soil_factor = SOIL_MULTIPLIERS[soil].get(crop, 1.0)
        irr_factor = IRRIGATION_MULTIPLIERS[irrigation]

        # Final yield with noise
        yield_per_ha = base_yield * temp_factor * hum_factor * rain_factor * soil_factor * irr_factor
        noise = rng.normal(1.0, 0.08)
        yield_per_ha = max(0.1, yield_per_ha * noise)
        total_yield = round(yield_per_ha * land_area, 2)

        # Risk classification
        combined_factor = temp_factor * hum_factor * rain_factor * soil_factor * irr_factor
        if combined_factor >= 0.85:
            risk = "Low"
        elif combined_factor >= 0.55:
            risk = "Medium"
        else:
            risk = "High"

        # Features
        crop_enc = CROP_ENCODING[crop]
        soil_enc = SOIL_ENCODING[soil]
        irr_enc = IRRIGATION_ENCODING[irrigation]

        rows.append({
            "crop_enc": crop_enc,
            "soil_enc": soil_enc,
            "irr_enc": irr_enc,
            "land_area": land_area,
            "temperature": temperature,
            "humidity": humidity,
            "rainfall": rainfall,
            "yield": total_yield,
            "yield_per_ha": yield_per_ha,
            "risk": risk,
        })

    return rows


def train_and_save():
    """Train yield and risk models, save to disk."""
    print("🌾 CropCareAI — Generating training data...")
    data = _generate_training_data()

    features = np.array([
        [r["crop_enc"], r["soil_enc"], r["irr_enc"],
         r["land_area"], r["temperature"], r["humidity"], r["rainfall"]]
        for r in data
    ])
    yields = np.array([r["yield"] for r in data])
    yields_per_ha = np.array([r["yield_per_ha"] for r in data])
    risks = np.array([r["risk"] for r in data])

    # Encode risk labels
    risk_encoder = LabelEncoder()
    risk_labels = risk_encoder.fit_transform(risks)

    # Split data
    X_train, X_test, y_yield_train, y_yield_test = train_test_split(
        features, yields, test_size=0.2, random_state=RANDOM_STATE
    )
    _, _, y_yield_ha_train, y_yield_ha_test = train_test_split(
        features, yields_per_ha, test_size=0.2, random_state=RANDOM_STATE
    )
    _, _, y_risk_train, y_risk_test = train_test_split(
        features, risk_labels, test_size=0.2, random_state=RANDOM_STATE
    )

    # --- Yield Prediction Model (RandomForestRegressor) ---
    print("🧠 Training yield prediction model (RandomForestRegressor)...")
    yield_model = RandomForestRegressor(
        n_estimators=150, max_depth=20, min_samples_split=5,
        random_state=RANDOM_STATE, n_jobs=-1,
    )
    yield_model.fit(X_train, y_yield_train)
    yield_score = yield_model.score(X_test, y_yield_test)
    print(f"   Yield model R² score: {yield_score:.4f}")

    # --- Yield per Hectare Model ---
    print("🧠 Training yield-per-hectare model...")
    yield_ha_model = RandomForestRegressor(
        n_estimators=150, max_depth=20, min_samples_split=5,
        random_state=RANDOM_STATE, n_jobs=-1,
    )
    yield_ha_model.fit(X_train, y_yield_ha_train)
    yield_ha_score = yield_ha_model.score(X_test, y_yield_ha_test)
    print(f"   Yield/ha model R² score: {yield_ha_score:.4f}")

    # --- Risk Classification Model (RandomForestClassifier) ---
    print("🧠 Training risk classification model (RandomForestClassifier)...")
    risk_model = RandomForestClassifier(
        n_estimators=120, max_depth=15, min_samples_split=5,
        random_state=RANDOM_STATE, n_jobs=-1,
    )
    risk_model.fit(X_train, y_risk_train)
    risk_score = risk_model.score(X_test, y_risk_test)
    print(f"   Risk model accuracy: {risk_score:.4f}")

    # Save models
    os.makedirs(MODELS_DIR, exist_ok=True)
    joblib.dump(yield_model, os.path.join(MODELS_DIR, "yield_model.pkl"))
    joblib.dump(yield_ha_model, os.path.join(MODELS_DIR, "yield_ha_model.pkl"))
    joblib.dump(risk_model, os.path.join(MODELS_DIR, "risk_model.pkl"))
    joblib.dump(risk_encoder, os.path.join(MODELS_DIR, "risk_encoder.pkl"))

    print(f"✅ Models saved to {MODELS_DIR}/")
    print(f"   - yield_model.pkl")
    print(f"   - yield_ha_model.pkl")
    print(f"   - risk_model.pkl")
    print(f"   - risk_encoder.pkl")

    return {
        "yield_r2": yield_score,
        "yield_ha_r2": yield_ha_score,
        "risk_accuracy": risk_score,
    }


if __name__ == "__main__":
    train_and_save()
