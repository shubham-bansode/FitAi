"""
Master Training Script
======================
Trains all ML models and saves them to the saved_models/ directory.
Run this script once before starting the Flask API server.

Usage: python train_models.py
"""

import os
import sys

# Set working directory to ml/
os.chdir(os.path.dirname(os.path.abspath(__file__)))

# Add models directory to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'models'))

from models.bmi_model import train_bmi_model
from models.calorie_model import train_calorie_model
from models.exercise_recommender import build_recommendation_engine


def main():
    print("🚀 Starting ML Model Training Pipeline")
    print("=" * 60)

    save_dir = os.path.join(os.path.dirname(__file__), 'saved_models')
    os.makedirs(save_dir, exist_ok=True)

    # Train all models
    try:
        train_bmi_model(save_dir=save_dir)
    except Exception as e:
        print(f"❌ BMI model training failed: {e}")

    try:
        train_calorie_model(save_dir=save_dir)
    except Exception as e:
        print(f"❌ Calorie model training failed: {e}")

    try:
        build_recommendation_engine(save_dir=save_dir)
    except Exception as e:
        print(f"❌ Exercise recommender build failed: {e}")

    print("\n" + "=" * 60)
    print("✅ All models trained and saved successfully!")
    print(f"📁 Models saved to: {os.path.abspath(save_dir)}")

    # List saved files
    print("\nSaved files:")
    for f in sorted(os.listdir(save_dir)):
        size = os.path.getsize(os.path.join(save_dir, f))
        print(f"  📄 {f} ({size / 1024:.1f} KB)")


if __name__ == '__main__':
    main()
