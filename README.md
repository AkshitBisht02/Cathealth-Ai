# 🐱 Cat Health AI

> An AI-powered feline health platform — built as a production-quality portfolio project suitable for internship applications, SWE/ML interviews, and startup MVP demonstrations.

**Live demo architecture:** React/Vite → Vercel · Django REST Framework → Render · SQLite (dev) / PostgreSQL (prod)

---

## What's inside

| Module | Technology | Description |
|---|---|---|
| **VitalScan** | RandomForestRegressor + rule-based scoring | Enter age, weight, temperature → get health score (0–100), RER calories, protein needs, meal tags |
| **VisionCheck** | MobileNetV2 + Pillow heuristics fallback | Upload a cat photo → coat density, ocular clarity, symmetry, body condition metrics |
| **CatSpace** | Django + React masonry feed | Pinterest-style community gallery with likes, infinite scroll, upload modal |
| **Auth** | JWT (simplejwt) | Register / login / refresh · password strength indicator · split-screen layout |
| **Landing** | Framer Motion · animated counters | Long-scroll SaaS landing page with hero, metrics, feature cards, how-it-works, testimonials |

---

## Project Structure

```
cat-health-ai/
├── backend/
│   ├── accounts/          # Custom User model, JWT auth endpoints
│   ├── scans/             # VitalScan model, scoring service, API
│   ├── vision/            # VisionCheck model, inference service, API
│   ├── social/            # GalleryPost, Like, Comment, feed/gallery APIs
│   ├── config/            # Django settings, root URLs, WSGI
│   ├── ml/
│   │   ├── models/        # vital_model.pkl, vision_model.keras (generated)
│   │   ├── training/      # prepare_data.py, train_models.py, generate_unhealthy.py
│   │   └── data/          # cat_vitals.csv (generated)
│   ├── requirements.txt
│   ├── build.sh           # Render build script
│   └── render.yaml        # Render deployment config
│
└── frontend/
    ├── src/
    │   ├── api/           # Axios client + per-feature API modules
    │   ├── components/    # Navbar, PageLayout (shared)
    │   ├── context/       # AuthContext (JWT state)
    │   └── pages/         # Landing, Auth, VitalScan, VisionCheck, CatSpace
    ├── vercel.json
    └── .env.example
```

---

## Local Development

### Backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Generate dataset + train ML model
python ml/training/prepare_data.py
python ml/training/train_models.py

# Run migrations + start dev server
python manage.py migrate
python manage.py runserver
```

API will be available at `http://localhost:8000/api/v1/`

### Frontend

```bash
cd frontend
npm install
cp .env.example .env             # VITE_API_URL=http://localhost:8000/api/v1
npm run dev
```

App will be at `http://localhost:5173`

---

## API Reference

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/auth/register/` | Create account |
| POST | `/api/v1/auth/login/` | JWT login (returns access + refresh) |
| POST | `/api/v1/auth/refresh/` | Refresh access token |
| GET/PATCH | `/api/v1/auth/profile/` | Get / update profile |

### VitalScan
```json
POST /api/v1/scans/analyze/
{ "age": 24, "weight": 4.2, "temperature": 38.6 }

→ {
  "health_score": 92,
  "health_status": "excellent",
  "rer_calories": 205.3,
  "protein_requirement": 27.3,
  "meal_recommendations": ["High Protein", "Maintenance Diet", "Hydration Boost"],
  "scan_id": 42
}
```

### VisionCheck
```
POST /api/v1/vision/analyze/
Content-Type: multipart/form-data
image: <file>

→ {
  "prediction": "Healthy",
  "confidence": 94,
  "coat_density": 88,
  "ocular_clarity": 91,
  "symmetry": 85,
  "body_condition": 88,
  "wellness_tips": [...]
}
```

### CatSpace
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/social/feed/` | Paginated community feed |
| POST | `/api/v1/social/posts/` | Create post (multipart) |
| DELETE | `/api/v1/social/posts/<id>/` | Delete own post |
| POST | `/api/v1/social/posts/<id>/like/` | Toggle like |
| GET | `/api/v1/social/my-gallery/` | Current user's posts |

---

## Deployment

### Backend → Render

1. Push `backend/` to a GitHub repo
2. Create a new **Web Service** on [render.com](https://render.com)
   - Build Command: `./build.sh`
   - Start Command: `gunicorn config.wsgi:application --bind 0.0.0.0:$PORT --workers 2`
3. Add environment variables:
   ```
   DJANGO_SECRET_KEY    = <generate with: python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())">
   DEBUG                = False
   ALLOWED_HOSTS        = .onrender.com
   CORS_ALLOWED_ORIGINS = https://your-app.vercel.app
   DATABASE_URL         = (auto-set by Render PostgreSQL add-on)
   ```
4. Attach a **PostgreSQL** database from the Render dashboard

### Frontend → Vercel

1. Push `frontend/` to a GitHub repo
2. Import in [vercel.com](https://vercel.com) → Framework: Vite
3. Set environment variable:
   ```
   VITE_API_URL = https://your-backend.onrender.com/api/v1
   ```
4. Deploy — Vercel auto-handles SPA routing via `vercel.json`

---

## ML Pipeline Details

### VitalScan Model
- **Algorithm:** `RandomForestRegressor` (200 trees, max_depth=10)
- **Features:** `age_months`, `weight_kg`, `temperature_c`
- **Target:** `health_score` (0–100, derived from veterinary reference ranges)
- **Performance:** ~R² 0.81, MAE ~2.6 on held-out test set
- **Fallback:** Pure algorithmic scoring if model file is missing (graceful degradation)

### VisionCheck Model
- **Architecture:** MobileNetV2 (ImageNet pretrained) → GlobalAveragePooling → Dense(64) → Dropout(0.3) → Dense(1, sigmoid)
- **Dataset:** Oxford-IIIT Pet (cat classes only) + synthetically degraded "unhealthy" class
- **Fallback:** Pillow-based image quality heuristics (brightness, contrast, sharpness) when Keras model is absent

---

## Design System

```css
Primary:    #FF8C61  /* warm coral */
Accent:     #2EC4B6  /* teal */
Background: #FDFBF7  /* warm off-white */
Dark:       #111827
Mid:        #374151
Muted:      #9CA3AF

Font display: Fraunces (editorial serif)
Font body:    DM Sans (clean geometric)
Font mono:    DM Mono
```

---

## Interview Talking Points

**Architecture decisions:**
- Dual-DB strategy (SQLite dev / PostgreSQL prod) with no external dependency — pure regex URL parsing avoids the `dj-database-url` package
- ML model lazy-loads at module level (singleton cache) — avoids cold-start overhead per request
- Vision fallback chain: Keras model → Pillow heuristics → never errors out to the user
- JWT token refresh interceptor in Axios — transparent token rotation without user re-login
- Whitenoise for static files eliminates need for S3/CDN on Render's free tier

**ML decisions:**
- RandomForest blended 60/40 with rule-based scoring for interpretability + ML accuracy
- MobileNetV2 frozen backbone keeps training time under 10 minutes on CPU
- Synthetic unhealthy dataset via Gaussian blur + desaturation is explainable and reproducible

---

## Tech Stack

**Frontend:** React 19 · Vite · React Router · Axios · Tailwind CSS · Framer Motion · Recharts · Lucide React

**Backend:** Django 4.2 · Django REST Framework · djangorestframework-simplejwt · django-cors-headers · Whitenoise · Gunicorn

**ML:** scikit-learn · TensorFlow/Keras · NumPy · Pandas · Pillow

**Deployment:** Vercel (frontend) · Render (backend + PostgreSQL)

---

*Built as a complete portfolio project — every architectural decision is intentional and explainable in a technical interview.*
