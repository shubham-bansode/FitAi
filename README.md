# ⚡ FitAI — Personalized Workout & Diet Planner with AI/ML

An AI/ML-powered fitness and nutrition planning application tailored for **college students**. FitAI uses **Python ML models** (scikit-learn) for health predictions and **Google Gemini AI** for generating personalized workout routines and meal plans — respecting individual needs, cultural food habits, dietary restrictions, and budget constraints.

> Built as an AI/ML Internship Project

---

## ✨ Features

- 🔐 **User Authentication** — Secure registration & login with JWT tokens
- 📋 **Profile Setup** — Multi-step onboarding (body metrics, fitness goals, dietary preferences, budget)
- 🤖 **ML-Powered BMI Classification** — Random Forest model predicts BMI category with health tips
- 📊 **ML Calorie Estimation** — Gradient Boosting Regressor estimates daily calorie needs & macro split
- 💪 **ML Exercise Recommender** — Content-based filtering recommends exercises via cosine similarity
- 🏋️ **AI Workout Generator** — Personalized weekly workout plans via Google Gemini 2.0 Flash
- 🥗 **AI Diet Planner** — Culturally-aware, budget-friendly weekly meal plans with calorie & protein breakdowns
- 📊 **Dashboard** — BMI calculation, plan stats, quick actions, and recent plans overview
- 💾 **Saved Plans** — View, expand, and manage all your generated plans
- 📱 **Responsive Design** — Works on desktop and mobile with a modern dark theme

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 19, Vite, React Router v7 |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB with Mongoose ODM |
| **AI** | Google Gemini 2.0 Flash (Generative AI) |
| **ML Models** | Python, scikit-learn, NumPy, Pandas |
| **ML Serving** | Flask REST API microservice |
| **Auth** | JWT (JSON Web Tokens), bcryptjs |
| **Styling** | Vanilla CSS with glassmorphism dark theme |

---

## 📁 Project Structure

```
AI-ML/
├── client/                  # React frontend (Vite)
│   ├── src/
│   │   ├── components/      # Navbar, ProtectedRoute
│   │   ├── context/         # AuthContext (global auth state)
│   │   ├── pages/           # Dashboard, WorkoutGenerator, DietPlanner, etc.
│   │   └── index.css        # Global design system
│   ├── .env                 # VITE_API_URL
│   └── package.json
│
├── server/                  # Express backend
│   ├── middleware/           # JWT auth middleware
│   ├── models/              # User, WorkoutPlan, MealPlan schemas
│   ├── routes/              # auth, profile, generate, plans, ml
│   ├── .env                 # PORT, MONGO_URI, JWT_SECRET, GEMINI_API_KEY
│   └── package.json
│
├── ml/                      # Python ML microservice
│   ├── models/              # ML model training scripts
│   │   ├── bmi_model.py     # Random Forest BMI classifier
│   │   ├── calorie_model.py # Gradient Boosting calorie estimator
│   │   └── exercise_recommender.py  # Content-based exercise recommender
│   ├── saved_models/        # Trained model files (.pkl)
│   ├── app.py               # Flask REST API server (port 5001)
│   ├── train_models.py      # Master training script
│   └── requirements.txt     # Python dependencies
│
└── README.md
```

---

## 🚀 Setup & Installation

### Prerequisites
- **Node.js** v18+ installed
- **Python** 3.10+ installed
- **MongoDB** running locally (or MongoDB Atlas URI)
- **Google Gemini API Key** — [Get one here](https://aistudio.google.com/apikey)

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd AI-ML
```

### 2. Setup Server (Express Backend)
```bash
cd server
npm install
```

Create a `.env` file in the `server/` directory:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/fitness-planner
JWT_SECRET=your_secret_key_here
GEMINI_API_KEY=your_gemini_api_key_here
```

Start the server:
```bash
npm run dev
```

### 3. Setup Python ML Service
```bash
cd ml
pip install -r requirements.txt
```

Train the ML models (run once):
```bash
python train_models.py
```

Start the ML API server:
```bash
python app.py
```

### 4. Setup Client (React Frontend)
```bash
cd client
npm install
```

Create a `.env` file in the `client/` directory:
```env
VITE_API_URL=http://localhost:5000/api
```

Start the client:
```bash
npm run dev
```

### 5. Open the App
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000/api/health`
- ML API: `http://localhost:5001/health`

---

## 🔄 How It Works

```mermaid
graph LR
    A[User Profile] --> B[ML Models - Python]
    A --> C[AI Prompt Builder]
    B --> D[BMI / Calories / Exercise Predictions]
    C --> E[Google Gemini API]
    D --> F[Dashboard Display]
    E --> G[JSON Response]
    G --> H[MongoDB Storage]
    H --> F
```

1. User provides body metrics, fitness goals, dietary preferences, and budget during profile setup
2. **ML Models** (Python/scikit-learn) predict BMI category, estimate daily calorie needs, and recommend exercises
3. **Google Gemini AI** generates structured workout and meal plans using the user's profile data
4. Plans are stored in MongoDB and displayed in a clean, interactive UI
5. Users can save, view, and manage multiple plans

---

## 🧠 ML/AI Components

### Python ML Models (`ml/`)

| Model | Algorithm | Purpose | Accuracy |
|-------|-----------|---------|----------|
| **BMI Classifier** | Random Forest (100 trees) | Classifies BMI category from body metrics | ~99% |
| **Calorie Estimator** | Gradient Boosting Regressor | Predicts daily calorie needs | R² = 0.989 |
| **Exercise Recommender** | Cosine Similarity (Content-based) | Recommends exercises matching user profile | Top-5 ranking |

**Training details:**
- BMI model uses synthetic data (5000 samples) based on standard BMI formula with realistic noise
- Calorie model uses Mifflin-St Jeor equation with activity multipliers for ground truth
- Exercise recommender uses a curated database of 32+ exercises with feature vectors

### Google Gemini AI Integration

- **Structured JSON output** via `responseMimeType: 'application/json'`
- **Contextual prompting** — user profile data is embedded in the prompt for personalization
- **Retry with exponential backoff** — handles API rate limits gracefully
- **Prompt engineering** — carefully crafted prompts for exercise and meal planning

---

## 📡 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Get current user |

### Profile
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/profile` | Get user profile |
| PUT | `/api/profile` | Update user profile |

### AI Generation
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/generate/workout` | Generate AI workout plan |
| POST | `/api/generate/meal` | Generate AI meal plan |

### ML Predictions
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/ml/health` | Check ML service status |
| POST | `/api/ml/bmi` | Predict BMI category |
| POST | `/api/ml/calories` | Estimate daily calories |
| POST | `/api/ml/exercises` | Get exercise recommendations |

### Plans
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/plans/workouts` | Get saved workout plans |
| GET | `/api/plans/meals` | Get saved meal plans |
| DELETE | `/api/plans/workout/:id` | Delete a workout plan |
| DELETE | `/api/plans/meal/:id` | Delete a meal plan |

---

## 📸 Screenshots

> Add screenshots of your app here for the internship submission

---

## 👤 Author

**Your Name** — AI/ML Internship Project

---

## 📄 License

This project is for educational purposes as part of an internship submission.
