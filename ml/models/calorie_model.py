"""
Calorie Needs Estimation Model
================================
Trains a Gradient Boosting Regressor to predict daily calorie requirements
based on user profile data. Uses the Mifflin-St Jeor equation with
activity multipliers as the ground truth for training data generation.

Features: age, gender, height, weight, activity_level, fitness_goal
"""

import numpy as np
import pandas as pd
from sklearn.ensemble import GradientBoostingRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, r2_score
import joblib
import os


# Activity level multipliers (Harris-Benedict extension)
ACTIVITY_MULTIPLIERS = {
    'sedentary': 1.2,
    'light': 1.375,
    'moderate': 1.55,
    'active': 1.725,
    'very_active': 1.9
}

# Goal adjustments (calorie surplus/deficit)
GOAL_ADJUSTMENTS = {
    'weight-loss': -500,
    'muscle-gain': 300,
    'endurance': 200,
    'flexibility': 0,
    'general-fitness': 0
}


def mifflin_st_jeor(weight, height, age, gender):
    """Calculate BMR using Mifflin-St Jeor equation."""
    if gender == 1:  # Male
        return 10 * weight + 6.25 * height - 5 * age + 5
    else:  # Female
        return 10 * weight + 6.25 * height - 5 * age - 161


def generate_training_data(n_samples=5000):
    """Generate training data using Mifflin-St Jeor + activity factors."""
    np.random.seed(42)

    ages = np.random.randint(16, 60, n_samples)
    genders = np.random.choice([0, 1], n_samples)
    heights = np.where(
        genders == 1,
        np.random.normal(175, 8, n_samples),
        np.random.normal(162, 7, n_samples)
    )
    heights = np.clip(heights, 140, 210)

    weights = np.where(
        genders == 1,
        np.random.normal(75, 12, n_samples),
        np.random.normal(62, 10, n_samples)
    )
    weights = np.clip(weights, 40, 150)

    activity_levels = np.random.choice(
        list(ACTIVITY_MULTIPLIERS.keys()), n_samples
    )
    activity_nums = np.array([
        list(ACTIVITY_MULTIPLIERS.keys()).index(a) for a in activity_levels
    ])

    goals = np.random.choice(list(GOAL_ADJUSTMENTS.keys()), n_samples)
    goal_nums = np.array([
        list(GOAL_ADJUSTMENTS.keys()).index(g) for g in goals
    ])

    # Calculate target calories
    calories = []
    for i in range(n_samples):
        bmr = mifflin_st_jeor(weights[i], heights[i], ages[i], genders[i])
        tdee = bmr * ACTIVITY_MULTIPLIERS[activity_levels[i]]
        adjustment = GOAL_ADJUSTMENTS[goals[i]]
        # Add realistic noise (±100 cal)
        noise = np.random.normal(0, 50)
        daily_cal = max(1200, tdee + adjustment + noise)  # Minimum 1200 cal
        calories.append(round(daily_cal))

    return pd.DataFrame({
        'age': ages,
        'gender': genders,
        'height': np.round(heights, 1),
        'weight': np.round(weights, 1),
        'activity_level': activity_nums,
        'goal': goal_nums,
        'calories': calories,
        'activity_name': activity_levels,
        'goal_name': goals
    })


def train_calorie_model(save_dir='../saved_models'):
    """Train and save the calorie estimation model."""
    print("\n" + "=" * 50)
    print("Training Calorie Estimation Model")
    print("=" * 50)

    df = generate_training_data(5000)
    print(f"\nDataset size: {len(df)} samples")
    print(f"Calorie range: {df['calories'].min()} - {df['calories'].max()}")
    print(f"Mean calories: {df['calories'].mean():.0f}")

    # Features
    feature_cols = ['age', 'gender', 'height', 'weight', 'activity_level', 'goal']
    X = df[feature_cols].values
    y = df['calories'].values

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )

    # Train Gradient Boosting
    model = GradientBoostingRegressor(
        n_estimators=200,
        max_depth=5,
        learning_rate=0.1,
        random_state=42
    )
    model.fit(X_train, y_train)

    # Evaluate
    y_pred = model.predict(X_test)
    mae = mean_absolute_error(y_test, y_pred)
    r2 = r2_score(y_test, y_pred)
    print(f"\nModel Performance:")
    print(f"  MAE:  {mae:.1f} calories")
    print(f"  R²:   {r2:.4f}")

    # Feature importance
    feature_names = ['Age', 'Gender', 'Height', 'Weight', 'Activity Level', 'Goal']
    importances = model.feature_importances_
    print("\nFeature Importances:")
    for name, imp in sorted(zip(feature_names, importances), key=lambda x: -x[1]):
        print(f"  {name}: {imp:.4f}")

    # Save model
    os.makedirs(save_dir, exist_ok=True)
    joblib.dump(model, os.path.join(save_dir, 'calorie_estimator.pkl'))

    # Save mappings for inference
    mappings = {
        'activity_levels': list(ACTIVITY_MULTIPLIERS.keys()),
        'goals': list(GOAL_ADJUSTMENTS.keys())
    }
    joblib.dump(mappings, os.path.join(save_dir, 'calorie_mappings.pkl'))
    print(f"\n✅ Model saved to {save_dir}/calorie_estimator.pkl")

    return model


def predict_calories(height, weight, age, gender, activity_level, goal,
                     model=None, mappings=None):
    """Predict daily calorie needs."""
    if model is None:
        model_dir = os.path.join(os.path.dirname(__file__), '..', 'saved_models')
        model = joblib.load(os.path.join(model_dir, 'calorie_estimator.pkl'))
        mappings = joblib.load(os.path.join(model_dir, 'calorie_mappings.pkl'))

    gender_num = 1 if gender.lower() == 'male' else 0
    activity_num = mappings['activity_levels'].index(activity_level) \
        if activity_level in mappings['activity_levels'] else 2  # default: moderate
    goal_num = mappings['goals'].index(goal) \
        if goal in mappings['goals'] else 4  # default: general-fitness

    features = np.array([[age, gender_num, height, weight, activity_num, goal_num]])
    predicted = int(model.predict(features)[0])

    # Calculate macronutrient breakdown
    macros = _calculate_macros(predicted, goal)

    return {
        'daily_calories': predicted,
        'macronutrients': macros,
        'meal_distribution': {
            'breakfast': round(predicted * 0.25),
            'lunch': round(predicted * 0.35),
            'snack': round(predicted * 0.10),
            'dinner': round(predicted * 0.30)
        }
    }


def _calculate_macros(calories, goal):
    """Calculate macronutrient split based on goal."""
    if goal == 'muscle-gain':
        protein_pct, carb_pct, fat_pct = 0.30, 0.45, 0.25
    elif goal == 'weight-loss':
        protein_pct, carb_pct, fat_pct = 0.35, 0.35, 0.30
    elif goal == 'endurance':
        protein_pct, carb_pct, fat_pct = 0.20, 0.55, 0.25
    else:
        protein_pct, carb_pct, fat_pct = 0.25, 0.50, 0.25

    return {
        'protein': {'grams': round(calories * protein_pct / 4), 'percentage': int(protein_pct * 100)},
        'carbs': {'grams': round(calories * carb_pct / 4), 'percentage': int(carb_pct * 100)},
        'fat': {'grams': round(calories * fat_pct / 9), 'percentage': int(fat_pct * 100)}
    }


if __name__ == '__main__':
    train_calorie_model()
