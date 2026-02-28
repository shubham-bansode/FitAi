"""
BMI Classification Model
========================
Trains a Random Forest Classifier to predict BMI categories based on
height, weight, age, and gender. Uses synthetic training data generated
from the standard BMI formula with realistic noise.

Categories: Underweight (<18.5), Normal (18.5-24.9), Overweight (25-29.9), Obese (30+)
"""

import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, accuracy_score
from sklearn.preprocessing import LabelEncoder
import joblib
import os


def generate_training_data(n_samples=5000):
    """Generate synthetic BMI training data with realistic distributions."""
    np.random.seed(42)

    # Generate realistic body measurements
    ages = np.random.randint(15, 65, n_samples)
    genders = np.random.choice([0, 1], n_samples)  # 0=female, 1=male

    # Height in cm (gender-adjusted)
    heights = np.where(
        genders == 1,
        np.random.normal(175, 8, n_samples),   # Male avg
        np.random.normal(162, 7, n_samples)     # Female avg
    )
    heights = np.clip(heights, 140, 210)

    # Weight in kg (varies by height, gender, age)
    base_weight = heights * 0.4 + np.random.normal(0, 8, n_samples)
    age_factor = (ages - 25) * 0.15  # Weight tends to increase with age
    gender_factor = np.where(genders == 1, 5, -3)
    weights = base_weight + age_factor + gender_factor
    weights = np.clip(weights, 35, 180)

    # Calculate BMI and assign categories
    bmi = weights / ((heights / 100) ** 2)
    categories = np.select(
        [bmi < 18.5, bmi < 25, bmi < 30],
        ['Underweight', 'Normal', 'Overweight'],
        default='Obese'
    )

    return pd.DataFrame({
        'height': np.round(heights, 1),
        'weight': np.round(weights, 1),
        'age': ages,
        'gender': genders,
        'bmi': np.round(bmi, 1),
        'category': categories
    })


def train_bmi_model(save_dir='../saved_models'):
    """Train and save the BMI classification model."""
    print("=" * 50)
    print("Training BMI Classification Model")
    print("=" * 50)

    # Generate data
    df = generate_training_data(5000)
    print(f"\nDataset size: {len(df)} samples")
    print(f"Category distribution:\n{df['category'].value_counts()}\n")

    # Prepare features and labels
    X = df[['height', 'weight', 'age', 'gender']].values
    le = LabelEncoder()
    y = le.fit_transform(df['category'])

    # Split data
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    # Train Random Forest
    model = RandomForestClassifier(
        n_estimators=100,
        max_depth=10,
        random_state=42,
        class_weight='balanced'
    )
    model.fit(X_train, y_train)

    # Evaluate
    y_pred = model.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)
    print(f"Model Accuracy: {accuracy:.4f}")
    print(f"\nClassification Report:")
    print(classification_report(y_test, y_pred, target_names=le.classes_))

    # Feature importance
    feature_names = ['Height', 'Weight', 'Age', 'Gender']
    importances = model.feature_importances_
    print("Feature Importances:")
    for name, imp in sorted(zip(feature_names, importances), key=lambda x: -x[1]):
        print(f"  {name}: {imp:.4f}")

    # Save model and encoder
    os.makedirs(save_dir, exist_ok=True)
    joblib.dump(model, os.path.join(save_dir, 'bmi_classifier.pkl'))
    joblib.dump(le, os.path.join(save_dir, 'bmi_label_encoder.pkl'))
    print(f"\n✅ Model saved to {save_dir}/bmi_classifier.pkl")

    return model, le


def predict_bmi(height, weight, age, gender, model=None, label_encoder=None):
    """Predict BMI category for given measurements."""
    if model is None:
        model_dir = os.path.join(os.path.dirname(__file__), '..', 'saved_models')
        model = joblib.load(os.path.join(model_dir, 'bmi_classifier.pkl'))
        label_encoder = joblib.load(os.path.join(model_dir, 'bmi_label_encoder.pkl'))

    gender_num = 1 if gender.lower() == 'male' else 0
    features = np.array([[height, weight, age, gender_num]])
    prediction = model.predict(features)[0]
    probabilities = model.predict_proba(features)[0]

    bmi_value = round(weight / ((height / 100) ** 2), 1)
    category = label_encoder.inverse_transform([prediction])[0]

    # Get confidence for each class
    confidence = {
        label: round(float(prob) * 100, 1)
        for label, prob in zip(label_encoder.classes_, probabilities)
    }

    return {
        'bmi_value': bmi_value,
        'category': category,
        'confidence': confidence,
        'health_tip': _get_health_tip(category)
    }


def _get_health_tip(category):
    """Return health tips based on BMI category."""
    tips = {
        'Underweight': 'Consider increasing your caloric intake with nutrient-dense foods. Focus on protein-rich meals and strength training.',
        'Normal': 'Great job maintaining a healthy weight! Continue with balanced nutrition and regular exercise.',
        'Overweight': 'Consider a moderate calorie deficit with increased physical activity. Focus on whole foods and regular cardio.',
        'Obese': 'Consult a healthcare professional for a personalized plan. Start with low-impact exercises and gradual dietary changes.'
    }
    return tips.get(category, 'Maintain a balanced diet and exercise regularly.')


if __name__ == '__main__':
    train_bmi_model()
