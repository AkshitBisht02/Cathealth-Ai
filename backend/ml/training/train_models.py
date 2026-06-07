"""
Cat Health AI — Model Training Script
======================================
Model 1: RandomForestRegressor → ml/models/vital_model.pkl
Model 2: MobileNetV2 (optional, requires TF + dataset)

Run from /backend/:
    python ml/training/train_models.py
"""
import os
import pickle
import numpy as np
import pandas as pd
from pathlib import Path
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.metrics import mean_absolute_error, r2_score

BASE      = Path(__file__).resolve().parent.parent
DATA_DIR  = BASE / "data"
MODEL_DIR = BASE / "models"
MODEL_DIR.mkdir(exist_ok=True)


# ---------------------------------------------------------------------------
# Model 1 — VitalScan (RandomForest)
# ---------------------------------------------------------------------------

def train_vitals_model():
    csv = DATA_DIR / "cat_vitals.csv"
    if not csv.exists():
        print("[!] cat_vitals.csv not found — run prepare_data.py first.")
        return

    df = pd.read_csv(csv)
    X  = df[["age_months", "weight_kg", "temperature_c"]].values
    y  = df["health_score"].values

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )

    model = RandomForestRegressor(
        n_estimators=200,
        max_depth=10,
        min_samples_leaf=3,
        random_state=42,
        n_jobs=-1,
    )
    model.fit(X_train, y_train)

    y_pred = model.predict(X_test)
    mae    = mean_absolute_error(y_test, y_pred)
    r2     = r2_score(y_test, y_pred)

    # 5-fold cross-validation
    cv_scores = cross_val_score(model, X, y, cv=5, scoring="r2")

    print(f"\n[VitalScan Model — RandomForestRegressor]")
    print(f"  Test MAE  : {mae:.2f}")
    print(f"  Test R²   : {r2:.4f}")
    print(f"  CV R² (5-fold): {cv_scores.mean():.4f} ± {cv_scores.std():.4f}")
    print(f"  Feature importances:")
    for name, imp in zip(["age_months","weight_kg","temperature_c"], model.feature_importances_):
        print(f"    {name:20s}: {imp:.3f}")

    out = MODEL_DIR / "vital_model.pkl"
    with open(out, "wb") as f:
        pickle.dump(model, f)
    print(f"  [✓] Saved → {out}")


# ---------------------------------------------------------------------------
# Model 2 — VisionCheck (MobileNetV2) — requires TensorFlow + dataset
# ---------------------------------------------------------------------------

def train_vision_model():
    """
    MobileNetV2 transfer learning pipeline.
    Architecture:
        MobileNetV2 (frozen ImageNet weights)
        → GlobalAveragePooling2D
        → Dense(64, relu)
        → Dropout(0.3)
        → Dense(1, sigmoid)   ← binary: healthy / needs attention

    Requires:
        pip install tensorflow
        Vision dataset in ml/data/vision/{healthy,unhealthy}/
    """
    try:
        import tensorflow as tf
        from tensorflow.keras import layers, Model
        from tensorflow.keras.applications import MobileNetV2
        from tensorflow.keras.preprocessing.image import ImageDataGenerator
    except ImportError:
        print("\n[VisionCheck Model] TensorFlow not installed — skipping.")
        print("  To train: pip install tensorflow  then re-run this script.")
        return

    vision_dir = DATA_DIR / "vision"
    if not vision_dir.exists():
        print("\n[VisionCheck Model] Dataset not found — see prepare_data.py for setup instructions.")
        return

    IMG_SIZE   = (224, 224)
    BATCH      = 32
    EPOCHS     = 15

    datagen = ImageDataGenerator(
        rescale=1./255,
        validation_split=0.2,
        horizontal_flip=True,
        zoom_range=0.1,
        rotation_range=10,
    )

    train_gen = datagen.flow_from_directory(
        str(vision_dir), target_size=IMG_SIZE, batch_size=BATCH,
        class_mode="binary", subset="training"
    )
    val_gen = datagen.flow_from_directory(
        str(vision_dir), target_size=IMG_SIZE, batch_size=BATCH,
        class_mode="binary", subset="validation"
    )

    # --- Architecture ---
    base = MobileNetV2(input_shape=(*IMG_SIZE, 3), include_top=False, weights="imagenet")
    base.trainable = False  # freeze backbone

    x = base.output
    x = layers.GlobalAveragePooling2D()(x)
    x = layers.Dense(64, activation="relu")(x)
    x = layers.Dropout(0.3)(x)
    output = layers.Dense(1, activation="sigmoid")(x)

    model = Model(inputs=base.input, outputs=output)
    model.compile(
        optimizer=tf.keras.optimizers.Adam(1e-4),
        loss="binary_crossentropy",
        metrics=["accuracy"],
    )

    callbacks = [
        tf.keras.callbacks.EarlyStopping(patience=4, restore_best_weights=True),
        tf.keras.callbacks.ReduceLROnPlateau(factor=0.5, patience=2),
    ]

    history = model.fit(
        train_gen, validation_data=val_gen,
        epochs=EPOCHS, callbacks=callbacks, verbose=1
    )

    val_acc = max(history.history["val_accuracy"])
    print(f"\n[VisionCheck Model — MobileNetV2]")
    print(f"  Best Val Accuracy: {val_acc:.4f}")

    out = MODEL_DIR / "vision_model.keras"
    model.save(str(out))
    print(f"  [✓] Saved → {out}")


if __name__ == "__main__":
    print("=== Cat Health AI — Model Training ===\n")
    train_vitals_model()
    train_vision_model()
    print("\n[✓] Training complete.")
