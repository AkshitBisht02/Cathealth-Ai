"""
Cat Health AI — Data Preparation Script
========================================
1. Generates cat_vitals.csv (600 records with realistic veterinary ranges)
2. Documents the vision dataset setup (Oxford IIIT Pet → filter cats)

Run from /backend/:
    python ml/training/prepare_data.py
"""
import random
import numpy as np
import pandas as pd
from pathlib import Path

SEED = 42
random.seed(SEED)
np.random.seed(SEED)

BASE = Path(__file__).resolve().parent.parent
DATA_DIR = BASE / "data"
DATA_DIR.mkdir(exist_ok=True)


def generate_vitals_dataset(n: int = 600) -> pd.DataFrame:
    """
    Synthetic cat health records using veterinary reference ranges.

    Veterinary references:
      - Normal body temp: 38.0–39.2 °C (AVMA guidelines)
      - Healthy adult weight: 3.5–5.5 kg
      - Age spans: kitten <12 mo, adult 12–120 mo, senior >120 mo
    """
    records = []

    for _ in range(n):
        # Age: weighted toward adult range
        age_months = int(np.random.choice(
            [
                np.random.randint(1, 12),      # kitten
                np.random.randint(12, 120),    # adult
                np.random.randint(120, 200),   # senior
            ],
            p=[0.15, 0.65, 0.20],
        ))

        weight_kg = float(np.clip(np.random.normal(4.5, 1.2), 1.5, 10.0))
        weight_kg = round(weight_kg, 2)

        temperature_c = float(np.clip(np.random.normal(38.6, 0.55), 36.0, 41.5))
        temperature_c = round(temperature_c, 1)

        # --- Score derivation (mirrors services.py) ---
        if 38.0 <= temperature_c <= 39.2:
            temp_score = 100
        elif temperature_c < 37.0 or temperature_c > 40.5:
            temp_score = 20
        elif temperature_c < 38.0:
            temp_score = max(20, 100 - (38.0 - temperature_c) * 40)
        else:
            temp_score = max(20, 100 - (temperature_c - 39.2) * 30)

        if 3.5 <= weight_kg <= 5.5:
            weight_score = 100
        elif weight_kg < 1.5 or weight_kg > 9.0:
            weight_score = 30
        else:
            weight_score = max(30, 100 - abs(weight_kg - 4.5) * 15)

        age_modifier = 0.85 if age_months < 3 else (0.90 if age_months > 120 else 1.0)
        noise = float(np.random.normal(0, 3))
        health_score = int(np.clip(
            (temp_score * 0.4 + weight_score * 0.6) * age_modifier + noise,
            0, 100
        ))

        records.append({
            "age_months": age_months,
            "weight_kg": weight_kg,
            "temperature_c": temperature_c,
            "health_score": health_score,
        })

    df = pd.DataFrame(records)
    out = DATA_DIR / "cat_vitals.csv"
    df.to_csv(out, index=False)
    print(f"[✓] {len(df)} vital records → {out}")
    return df


def print_vision_setup_instructions():
    """Prints step-by-step instructions for the vision dataset."""
    print("""
[VisionCheck Dataset Setup]
===========================
1. Download Oxford-IIIT Pet Dataset:
   wget https://www.robots.ox.ac.uk/~vgg/data/pets/data/images.tar.gz
   tar -xf images.tar.gz -C ml/data/

2. Filter cat images (filenames starting with uppercase = cats):
   mkdir -p ml/data/vision/healthy ml/data/vision/unhealthy
   for f in ml/data/images/[A-Z]*.jpg; do cp "$f" ml/data/vision/healthy/; done

3. Generate "unhealthy" samples using Pillow transforms (blur + desaturation):
   python ml/training/generate_unhealthy.py

4. Then run: python ml/training/train_models.py
""")


if __name__ == "__main__":
    print("=== Cat Health AI — Data Preparation ===\n")
    df = generate_vitals_dataset(600)
    print(f"\nDataset preview:\n{df.describe().round(2)}\n")
    print_vision_setup_instructions()
    print("[✓] Data preparation complete.")
