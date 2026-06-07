"""
VitalScan business logic.
Combines rule-based scoring with the trained RandomForest model when available.
Falls back to the pure algorithmic approach if the model file is missing.
"""
import os
import math
import pickle
import numpy as np
from django.conf import settings


def _load_model():
    """Lazy-load the trained vitals model from disk."""
    model_path = settings.VITAL_MODEL_PATH
    if os.path.exists(model_path):
        with open(model_path, "rb") as f:
            return pickle.load(f)
    return None


_MODEL = None  # module-level cache


def compute_vitals(age_months: int, weight_kg: float, temperature_c: float) -> dict:
    """
    Core scoring engine.

    Scoring algorithm:
      - Temperature score (40%): ideal range 38.0–39.2°C
      - Weight score (30%): ideal range 3.5–5.5 kg
      - Age penalty (30%): minor deductions for kittens < 3 mo or seniors > 120 mo

    Returns full result dict matching the API response schema.
    """
    global _MODEL

    # --- Temperature sub-score ---
    if 38.0 <= temperature_c <= 39.2:
        temp_score = 100
    elif temperature_c < 37.0 or temperature_c > 40.5:
        temp_score = 20
    elif temperature_c < 38.0:
        temp_score = max(20, 100 - (38.0 - temperature_c) * 40)
    else:
        temp_score = max(20, 100 - (temperature_c - 39.2) * 30)

    # --- Weight sub-score ---
    if 3.5 <= weight_kg <= 5.5:
        weight_score = 100
    elif weight_kg < 1.5 or weight_kg > 9.0:
        weight_score = 30
    elif weight_kg < 3.5:
        weight_score = max(30, 100 - (3.5 - weight_kg) * 20)
    else:
        weight_score = max(30, 100 - (weight_kg - 5.5) * 15)

    # --- Age modifier ---
    if age_months < 3:
        age_modifier = 0.85  # very young kittens carry higher risk
    elif age_months > 120:
        age_modifier = 0.90  # senior cats get slight penalty
    else:
        age_modifier = 1.0

    # --- Composite score ---
    raw_score = (temp_score * 0.4 + weight_score * 0.6) * age_modifier

    # Try to use the ML model for refinement if available
    if _MODEL is None:
        _MODEL = _load_model()

    if _MODEL is not None:
        try:
            features = np.array([[age_months, weight_kg, temperature_c]])
            ml_score = float(_MODEL.predict(features)[0])
            # Blend: 60% rule-based, 40% ML
            final_score = int(round(raw_score * 0.6 + ml_score * 0.4))
        except Exception:
            final_score = int(round(raw_score))
    else:
        final_score = int(round(raw_score))

    final_score = max(0, min(100, final_score))

    # --- Health status mapping ---
    if final_score >= 85:
        status = "excellent"
    elif final_score >= 65:
        status = "good"
    elif final_score >= 40:
        status = "monitor"
    else:
        status = "critical"

    # --- RER calories (Resting Energy Requirement) ---
    rer = round(70 * (weight_kg ** 0.75), 1)

    # --- Protein requirement (approx 6–7 g/kg for adult cats) ---
    protein_g = round(weight_kg * 6.5, 1)

    # --- Meal recommendations ---
    recommendations = _build_meal_recommendations(
        age_months, weight_kg, final_score
    )

    return {
        "health_score": final_score,
        "health_status": status,
        "rer_calories": rer,
        "protein_requirement": protein_g,
        "meal_recommendations": recommendations,
    }


def _build_meal_recommendations(age_months, weight_kg, score):
    """Rule-based meal tag generation."""
    tags = []

    if age_months < 12:
        tags.append("Kitten Formula")
        tags.append("High Calorie")
    elif age_months > 120:
        tags.append("Senior Cat Support")
        tags.append("Joint Health")

    if weight_kg < 3.5:
        tags.append("Weight Gain Formula")
    elif weight_kg > 6.0:
        tags.append("Weight Control")
        tags.append("Low Calorie")

    if score >= 80:
        tags.append("Maintenance Diet")
        tags.append("High Protein")
    elif score >= 60:
        tags.append("Balanced Nutrition")
    else:
        tags.append("Veterinary Diet")
        tags.append("Recovery Support")

    tags.append("Hydration Boost")
    return list(dict.fromkeys(tags))  # deduplicate while preserving order
