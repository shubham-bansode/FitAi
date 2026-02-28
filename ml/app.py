"""
Flask ML API Server
====================
REST API serving the trained ML models for BMI classification,
calorie estimation, and exercise recommendations.

Endpoints:
  GET  /health                  - Health check
  POST /predict/bmi             - Predict BMI category
  POST /predict/calories        - Estimate daily calorie needs
  POST /recommend/exercises     - Get exercise recommendations

Runs on port 5001 (to avoid conflict with Express on 5000).
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import os
import sys

# Add models to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from models.bmi_model import predict_bmi
from models.calorie_model import predict_calories
from models.exercise_recommender import recommend_exercises

app = Flask(__name__)
CORS(app)

# Load models at startup
MODEL_DIR = os.path.join(os.path.dirname(__file__), 'saved_models')
models = {}


def load_models():
    """Load all trained models into memory."""
    global models
    try:
        models['bmi_model'] = joblib.load(os.path.join(MODEL_DIR, 'bmi_classifier.pkl'))
        models['bmi_encoder'] = joblib.load(os.path.join(MODEL_DIR, 'bmi_label_encoder.pkl'))
        models['calorie_model'] = joblib.load(os.path.join(MODEL_DIR, 'calorie_estimator.pkl'))
        models['calorie_mappings'] = joblib.load(os.path.join(MODEL_DIR, 'calorie_mappings.pkl'))
        models['recommender'] = joblib.load(os.path.join(MODEL_DIR, 'exercise_recommender.pkl'))
        print("✅ All ML models loaded successfully")
    except FileNotFoundError as e:
        print(f"⚠️  Model files not found: {e}")
        print("   Run 'python train_models.py' first to train the models.")
        sys.exit(1)


# ─── Health Check ────────────────────────────────────────────

@app.route('/health', methods=['GET'])
def health():
    return jsonify({
        'status': 'OK',
        'service': 'FitAI ML Microservice',
        'models_loaded': list(models.keys()),
        'endpoints': ['/predict/bmi', '/predict/calories', '/recommend/exercises']
    })


# ─── BMI Prediction ─────────────────────────────────────────

@app.route('/predict/bmi', methods=['POST'])
def bmi_prediction():
    try:
        data = request.get_json()

        # Validate required fields
        required = ['height', 'weight', 'age', 'gender']
        missing = [f for f in required if f not in data]
        if missing:
            return jsonify({'error': f'Missing fields: {", ".join(missing)}'}), 400

        result = predict_bmi(
            height=float(data['height']),
            weight=float(data['weight']),
            age=int(data['age']),
            gender=data['gender'],
            model=models.get('bmi_model'),
            label_encoder=models.get('bmi_encoder')
        )

        return jsonify({
            'success': True,
            'prediction': result
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ─── Calorie Estimation ─────────────────────────────────────

@app.route('/predict/calories', methods=['POST'])
def calorie_estimation():
    try:
        data = request.get_json()

        required = ['height', 'weight', 'age', 'gender', 'activity_level', 'goal']
        missing = [f for f in required if f not in data]
        if missing:
            return jsonify({'error': f'Missing fields: {", ".join(missing)}'}), 400

        result = predict_calories(
            height=float(data['height']),
            weight=float(data['weight']),
            age=int(data['age']),
            gender=data['gender'],
            activity_level=data['activity_level'],
            goal=data['goal'],
            model=models.get('calorie_model'),
            mappings=models.get('calorie_mappings')
        )

        return jsonify({
            'success': True,
            'prediction': result
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ─── Exercise Recommendations ───────────────────────────────

@app.route('/recommend/exercises', methods=['POST'])
def exercise_recommendation():
    try:
        data = request.get_json()

        required = ['fitness_level', 'goal', 'equipment']
        missing = [f for f in required if f not in data]
        if missing:
            return jsonify({'error': f'Missing fields: {", ".join(missing)}'}), 400

        result = recommend_exercises(
            fitness_level=data['fitness_level'],
            goal=data['goal'],
            equipment=data['equipment'] if isinstance(data['equipment'], list) else [data['equipment']],
            target_muscle=data.get('target_muscle', 'full-body'),
            top_n=data.get('top_n', 5),
            recommender_data=models.get('recommender')
        )

        return jsonify({
            'success': True,
            'result': result
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ─── Start Server ────────────────────────────────────────────

if __name__ == '__main__':
    load_models()
    print("🚀 ML API Server starting on port 5001...")
    app.run(host='0.0.0.0', port=5001, debug=True)
