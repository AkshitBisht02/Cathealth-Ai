# 🐱 Cat Health AI

> An AI-powered feline health platform that combines Machine Learning, Computer Vision, and Full-Stack Web Development to provide preliminary health insights for cats.

> **🚧 Project Status: Under Active Development**
>
> The **VitalScan** module is fully functional and powered by a trained Random Forest model.
> The **VisionCheck** computer vision module is currently under development and not yet available in the production version.

---

## 🌟 Inspiration

Pet owners often struggle to determine whether small changes in their cat's behavior or appearance indicate a potential health issue. While AI cannot replace professional veterinary care, it can help provide early insights and encourage timely medical attention.

Cat Health AI was created to explore how Machine Learning and Computer Vision can be used to build a practical healthcare assistant for pet owners while showcasing real-world AI integration in a full-stack application.

---

## 🎯 Project Goals

* Build a production-style AI-powered web application
* Apply Machine Learning to a real-world problem
* Integrate AI models with a scalable backend API
* Create an intuitive user experience for pet owners
* Demonstrate Full-Stack Development and ML deployment skills

---

## 🚀 Current Features

### ✅ VitalScan (Completed)

VitalScan analyzes numerical health indicators and generates a wellness assessment.

#### User Inputs

* Age (Months)
* Weight (kg)
* Body Temperature (°C)

#### AI Outputs

* Health Score (0–100)
* Health Status Classification
* Recommended Daily Calories
* Protein Requirements
* Personalized Dietary Suggestions

The prediction engine uses a trained **Random Forest Regressor** combined with veterinary-inspired scoring rules to produce interpretable health recommendations.

---

### 🚧 VisionCheck (In Development)

VisionCheck is the upcoming Computer Vision module.

#### Planned Features

* Cat image upload
* Coat condition analysis
* Eye clarity detection
* Body condition assessment
* AI-powered health prediction from images

The frontend and backend structure have been prepared, but the model training and deployment pipeline are still being finalized.

---

### ✅ Authentication System

* User Registration
* Login & Logout
* JWT Authentication
* Protected Routes
* User Profiles

---

### ✅ CatSpace Community

A social platform for cat lovers where users can:

* Upload cat photos
* Browse community posts
* Like content
* Create personal galleries
* Engage with other pet owners

---

## ⚙️ How It Works

### Step 1: User Input

Users enter their cat's health information through the React frontend.

```text
Age + Weight + Temperature
```

### Step 2: Backend Processing

The Django REST API validates the input and prepares the data for analysis.

### Step 3: Machine Learning Prediction

The trained Random Forest model evaluates the health metrics and predicts a health score.

```text
Input Data
      ↓
Feature Processing
      ↓
Random Forest Model
      ↓
Health Score
      ↓
Recommendations
```

### Step 4: Health Report Generation

The system generates:

* Health Score
* Health Status
* Calorie Requirements
* Nutritional Suggestions
* Wellness Recommendations

---

## 🏗️ Architecture

```text
React Frontend
       │
       ▼
Django REST API
       │
       ▼
VitalScan Service
(Random Forest Model)
       │
       ▼
Health Assessment
       │
       ▼
User Dashboard
```

Future versions will integrate the VisionCheck pipeline into this architecture.

---

## 🛠️ Tech Stack

### Frontend

* React
* Vite
* Tailwind CSS
* Axios
* Framer Motion

### Backend

* Django
* Django REST Framework
* JWT Authentication

### Machine Learning

* Scikit-Learn
* NumPy
* Pandas

### Database

* SQLite
* PostgreSQL

### Deployment

* Vercel
* Render

---

## 🤖 Machine Learning Details

### VitalScan Model

**Algorithm:** Random Forest Regressor

**Input Features**

* Age
* Weight
* Temperature

**Output**

* Health Score (0–100)

The model was selected because:

* It performs well on tabular data
* Handles nonlinear relationships effectively
* Requires minimal preprocessing
* Produces stable predictions

To improve interpretability, model predictions are combined with rule-based health recommendations.

---

## 📚 What I Learned

This project helped me gain hands-on experience with:

* Full-Stack Application Development
* REST API Design
* JWT Authentication
* Machine Learning Deployment
* Model Integration in Production Systems
* Frontend–Backend Communication
* Data Processing Pipelines
* Software Architecture Design

---

## 🔮 Future Improvements

* Complete VisionCheck computer vision pipeline
* Breed-specific health recommendations
* Health history tracking
* Veterinary consultation integration
* Disease risk prediction
* Mobile application support
* Real-time health monitoring dashboard

---

## 📸 Screenshots

Add screenshots here:

* Landing Page
* VitalScan Input Form
* VitalScan Results Dashboard
* Authentication Pages
* CatSpace Community Feed

---

## 👨‍💻 Author

Built as a portfolio project to demonstrate Full-Stack Development, Machine Learning, and AI integration using modern web technologies.

**Current Status:** Active Development 🚀
