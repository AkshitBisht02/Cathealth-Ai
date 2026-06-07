#!/usr/bin/env bash
# Render build script — runs before the web service starts.
set -o errexit

pip install -r requirements.txt

python manage.py collectstatic --no-input
python manage.py migrate

# Seed ML model if it doesn't exist yet
if [ ! -f "ml/models/vital_model.pkl" ]; then
  echo "Training vitals model..."
  python ml/training/prepare_data.py
  python ml/training/train_models.py
fi
