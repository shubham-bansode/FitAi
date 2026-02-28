"""
Exercise Recommendation Engine
===============================
Content-based exercise recommendation system using cosine similarity.
Recommends exercises based on fitness level, goal, available equipment,
and target muscle group. Uses a curated exercise database with feature
vectors for similarity matching.
"""

import numpy as np
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.preprocessing import MultiLabelBinarizer
import joblib
import os

# Comprehensive exercise database
EXERCISE_DATABASE = [
    # Chest exercises
    {'name': 'Push-ups', 'muscle': 'chest', 'level': 'beginner', 'equipment': ['none'],
     'goals': ['muscle-gain', 'endurance', 'general-fitness'], 'calories_per_min': 7,
     'sets': '3', 'reps': '12-15', 'description': 'Classic bodyweight chest exercise'},
    {'name': 'Dumbbell Bench Press', 'muscle': 'chest', 'level': 'intermediate', 'equipment': ['dumbbells', 'bench'],
     'goals': ['muscle-gain'], 'calories_per_min': 8,
     'sets': '4', 'reps': '8-12', 'description': 'Primary chest builder with dumbbells'},
    {'name': 'Incline Push-ups', 'muscle': 'chest', 'level': 'beginner', 'equipment': ['none'],
     'goals': ['general-fitness', 'endurance'], 'calories_per_min': 5,
     'sets': '3', 'reps': '10-15', 'description': 'Beginner-friendly chest variation'},
    {'name': 'Dumbbell Flyes', 'muscle': 'chest', 'level': 'intermediate', 'equipment': ['dumbbells', 'bench'],
     'goals': ['muscle-gain', 'flexibility'], 'calories_per_min': 6,
     'sets': '3', 'reps': '10-12', 'description': 'Isolation exercise for chest stretch'},
    {'name': 'Diamond Push-ups', 'muscle': 'chest', 'level': 'advanced', 'equipment': ['none'],
     'goals': ['muscle-gain', 'endurance'], 'calories_per_min': 8,
     'sets': '3', 'reps': '10-15', 'description': 'Advanced push-up targeting inner chest and triceps'},

    # Back exercises
    {'name': 'Pull-ups', 'muscle': 'back', 'level': 'intermediate', 'equipment': ['pull-up-bar'],
     'goals': ['muscle-gain', 'general-fitness'], 'calories_per_min': 8,
     'sets': '3', 'reps': '6-10', 'description': 'Compound back exercise using bodyweight'},
    {'name': 'Dumbbell Rows', 'muscle': 'back', 'level': 'beginner', 'equipment': ['dumbbells'],
     'goals': ['muscle-gain', 'general-fitness'], 'calories_per_min': 7,
     'sets': '3', 'reps': '10-12', 'description': 'Unilateral back exercise for muscle balance'},
    {'name': 'Superman Hold', 'muscle': 'back', 'level': 'beginner', 'equipment': ['none'],
     'goals': ['general-fitness', 'flexibility'], 'calories_per_min': 4,
     'sets': '3', 'reps': '15-20s hold', 'description': 'Lower back strengthening exercise'},
    {'name': 'Resistance Band Pull-apart', 'muscle': 'back', 'level': 'beginner',
     'equipment': ['resistance-bands'], 'goals': ['general-fitness', 'endurance'], 'calories_per_min': 5,
     'sets': '3', 'reps': '15-20', 'description': 'Upper back and rear delt activator'},
    {'name': 'Chin-ups', 'muscle': 'back', 'level': 'advanced', 'equipment': ['pull-up-bar'],
     'goals': ['muscle-gain'], 'calories_per_min': 9,
     'sets': '4', 'reps': '8-12', 'description': 'Compound exercise targeting back and biceps'},

    # Legs exercises
    {'name': 'Bodyweight Squats', 'muscle': 'legs', 'level': 'beginner', 'equipment': ['none'],
     'goals': ['weight-loss', 'endurance', 'general-fitness'], 'calories_per_min': 8,
     'sets': '3', 'reps': '15-20', 'description': 'Fundamental lower body movement'},
    {'name': 'Dumbbell Lunges', 'muscle': 'legs', 'level': 'intermediate', 'equipment': ['dumbbells'],
     'goals': ['muscle-gain', 'weight-loss'], 'calories_per_min': 9,
     'sets': '3', 'reps': '12 each leg', 'description': 'Unilateral leg exercise for strength and balance'},
    {'name': 'Jump Squats', 'muscle': 'legs', 'level': 'intermediate', 'equipment': ['none'],
     'goals': ['weight-loss', 'endurance'], 'calories_per_min': 12,
     'sets': '3', 'reps': '12-15', 'description': 'Plyometric exercise for explosive leg power'},
    {'name': 'Wall Sits', 'muscle': 'legs', 'level': 'beginner', 'equipment': ['none'],
     'goals': ['endurance', 'general-fitness'], 'calories_per_min': 5,
     'sets': '3', 'reps': '30-45s hold', 'description': 'Isometric leg endurance exercise'},
    {'name': 'Goblet Squats', 'muscle': 'legs', 'level': 'intermediate', 'equipment': ['dumbbells'],
     'goals': ['muscle-gain', 'general-fitness'], 'calories_per_min': 9,
     'sets': '4', 'reps': '10-12', 'description': 'Weighted squat variation with dumbbell'},

    # Shoulders exercises
    {'name': 'Dumbbell Shoulder Press', 'muscle': 'shoulders', 'level': 'intermediate',
     'equipment': ['dumbbells'], 'goals': ['muscle-gain'], 'calories_per_min': 7,
     'sets': '4', 'reps': '8-12', 'description': 'Primary shoulder mass builder'},
    {'name': 'Lateral Raises', 'muscle': 'shoulders', 'level': 'beginner', 'equipment': ['dumbbells'],
     'goals': ['muscle-gain', 'general-fitness'], 'calories_per_min': 5,
     'sets': '3', 'reps': '12-15', 'description': 'Isolation exercise for side deltoids'},
    {'name': 'Pike Push-ups', 'muscle': 'shoulders', 'level': 'intermediate', 'equipment': ['none'],
     'goals': ['muscle-gain', 'endurance'], 'calories_per_min': 7,
     'sets': '3', 'reps': '8-12', 'description': 'Bodyweight shoulder press alternative'},
    {'name': 'Band Front Raises', 'muscle': 'shoulders', 'level': 'beginner',
     'equipment': ['resistance-bands'], 'goals': ['general-fitness', 'endurance'], 'calories_per_min': 4,
     'sets': '3', 'reps': '12-15', 'description': 'Front deltoid isolation with bands'},

    # Arms exercises
    {'name': 'Dumbbell Bicep Curls', 'muscle': 'arms', 'level': 'beginner', 'equipment': ['dumbbells'],
     'goals': ['muscle-gain', 'general-fitness'], 'calories_per_min': 5,
     'sets': '3', 'reps': '10-12', 'description': 'Classic bicep isolation exercise'},
    {'name': 'Tricep Dips', 'muscle': 'arms', 'level': 'intermediate', 'equipment': ['none'],
     'goals': ['muscle-gain', 'endurance'], 'calories_per_min': 6,
     'sets': '3', 'reps': '10-15', 'description': 'Bodyweight tricep builder using a chair or bench'},
    {'name': 'Hammer Curls', 'muscle': 'arms', 'level': 'intermediate', 'equipment': ['dumbbells'],
     'goals': ['muscle-gain'], 'calories_per_min': 5,
     'sets': '3', 'reps': '10-12', 'description': 'Targets brachialis and forearms'},
    {'name': 'Band Curls', 'muscle': 'arms', 'level': 'beginner', 'equipment': ['resistance-bands'],
     'goals': ['general-fitness', 'endurance'], 'calories_per_min': 4,
     'sets': '3', 'reps': '15-20', 'description': 'Resistance band bicep exercise'},

    # Core exercises
    {'name': 'Plank', 'muscle': 'core', 'level': 'beginner', 'equipment': ['none'],
     'goals': ['general-fitness', 'endurance', 'weight-loss'], 'calories_per_min': 5,
     'sets': '3', 'reps': '30-60s hold', 'description': 'Isometric core stabilization exercise'},
    {'name': 'Bicycle Crunches', 'muscle': 'core', 'level': 'intermediate', 'equipment': ['none'],
     'goals': ['weight-loss', 'general-fitness'], 'calories_per_min': 8,
     'sets': '3', 'reps': '20 each side', 'description': 'Dynamic ab exercise targeting obliques'},
    {'name': 'Mountain Climbers', 'muscle': 'core', 'level': 'intermediate', 'equipment': ['none'],
     'goals': ['weight-loss', 'endurance'], 'calories_per_min': 11,
     'sets': '3', 'reps': '20 each side', 'description': 'Full body cardio and core exercise'},
    {'name': 'Dead Bug', 'muscle': 'core', 'level': 'beginner', 'equipment': ['none'],
     'goals': ['general-fitness', 'flexibility'], 'calories_per_min': 4,
     'sets': '3', 'reps': '10 each side', 'description': 'Anti-extension core exercise for stability'},
    {'name': 'Russian Twists', 'muscle': 'core', 'level': 'intermediate', 'equipment': ['dumbbells'],
     'goals': ['muscle-gain', 'general-fitness'], 'calories_per_min': 7,
     'sets': '3', 'reps': '15 each side', 'description': 'Rotational core exercise with weight'},

    # Cardio exercises
    {'name': 'Burpees', 'muscle': 'full-body', 'level': 'intermediate', 'equipment': ['none'],
     'goals': ['weight-loss', 'endurance'], 'calories_per_min': 14,
     'sets': '3', 'reps': '10-15', 'description': 'High-intensity full body cardio exercise'},
    {'name': 'Jumping Jacks', 'muscle': 'full-body', 'level': 'beginner', 'equipment': ['none'],
     'goals': ['weight-loss', 'endurance', 'general-fitness'], 'calories_per_min': 10,
     'sets': '3', 'reps': '30-45s', 'description': 'Classic cardio warm-up exercise'},
    {'name': 'High Knees', 'muscle': 'full-body', 'level': 'beginner', 'equipment': ['none'],
     'goals': ['weight-loss', 'endurance'], 'calories_per_min': 11,
     'sets': '3', 'reps': '30s', 'description': 'In-place running with high knee drive'},
    {'name': 'Jump Rope', 'muscle': 'full-body', 'level': 'intermediate', 'equipment': ['none'],
     'goals': ['weight-loss', 'endurance'], 'calories_per_min': 13,
     'sets': '3', 'reps': '1-2 minutes', 'description': 'Effective cardio for coordination and stamina'},
]

# All possible equipment and muscles for encoding
ALL_EQUIPMENT = ['none', 'dumbbells', 'bench', 'pull-up-bar', 'resistance-bands']
ALL_MUSCLES = ['chest', 'back', 'legs', 'shoulders', 'arms', 'core', 'full-body']
ALL_LEVELS = ['beginner', 'intermediate', 'advanced']
ALL_GOALS = ['weight-loss', 'muscle-gain', 'endurance', 'flexibility', 'general-fitness']


def _encode_exercise(exercise):
    """Convert exercise dict to a feature vector."""
    features = []

    # Level encoding (one-hot)
    level_vec = [1 if exercise['level'] == l else 0 for l in ALL_LEVELS]
    features.extend(level_vec)

    # Muscle group encoding (one-hot)
    muscle_vec = [1 if exercise['muscle'] == m else 0 for m in ALL_MUSCLES]
    features.extend(muscle_vec)

    # Equipment encoding (multi-hot)
    equip_vec = [1 if e in exercise['equipment'] else 0 for e in ALL_EQUIPMENT]
    features.extend(equip_vec)

    # Goal encoding (multi-hot)
    goal_vec = [1 if g in exercise['goals'] else 0 for g in ALL_GOALS]
    features.extend(goal_vec)

    # Calories (normalized)
    features.append(exercise['calories_per_min'] / 15.0)

    return np.array(features)


def _encode_user_preferences(fitness_level, goal, equipment, target_muscle):
    """Convert user preferences to a feature vector matching exercise encoding."""
    features = []

    # Level (one-hot)
    level_vec = [1 if fitness_level == l else 0 for l in ALL_LEVELS]
    features.extend(level_vec)

    # Target muscle (one-hot)
    muscle_vec = [1 if target_muscle == m else 0 for m in ALL_MUSCLES]
    features.extend(muscle_vec)

    # Equipment (multi-hot)
    equip_vec = [1 if e in equipment else 0 for e in ALL_EQUIPMENT]
    features.extend(equip_vec)

    # Goal (one-hot)
    goal_vec = [1 if goal == g else 0 for g in ALL_GOALS]
    features.extend(goal_vec)

    # Calorie preference (neutral)
    features.append(0.5)

    return np.array(features)


def build_recommendation_engine(save_dir='../saved_models'):
    """Build and save the exercise recommendation engine."""
    print("\n" + "=" * 50)
    print("Building Exercise Recommendation Engine")
    print("=" * 50)

    # Encode all exercises
    exercise_matrix = np.array([_encode_exercise(ex) for ex in EXERCISE_DATABASE])

    print(f"\nExercise database: {len(EXERCISE_DATABASE)} exercises")
    print(f"Feature vector size: {exercise_matrix.shape[1]}")
    print(f"Muscle groups: {len(ALL_MUSCLES)}")
    print(f"Equipment types: {len(ALL_EQUIPMENT)}")

    # Save
    os.makedirs(save_dir, exist_ok=True)
    joblib.dump({
        'exercise_db': EXERCISE_DATABASE,
        'exercise_matrix': exercise_matrix
    }, os.path.join(save_dir, 'exercise_recommender.pkl'))

    print(f"\n✅ Recommender saved to {save_dir}/exercise_recommender.pkl")
    return exercise_matrix


def recommend_exercises(fitness_level, goal, equipment, target_muscle='full-body',
                        top_n=5, recommender_data=None):
    """Recommend exercises based on user preferences using cosine similarity."""
    if recommender_data is None:
        model_dir = os.path.join(os.path.dirname(__file__), '..', 'saved_models')
        recommender_data = joblib.load(
            os.path.join(model_dir, 'exercise_recommender.pkl')
        )

    exercise_db = recommender_data['exercise_db']
    exercise_matrix = recommender_data['exercise_matrix']

    # Encode user preferences
    user_vec = _encode_user_preferences(
        fitness_level, goal, equipment, target_muscle
    ).reshape(1, -1)

    # Calculate cosine similarity
    similarities = cosine_similarity(user_vec, exercise_matrix)[0]

    # Apply equipment compatibility filter (boost score if user has the equipment)
    for i, ex in enumerate(exercise_db):
        has_equipment = all(
            e in equipment or e == 'none' for e in ex['equipment']
        )
        if not has_equipment:
            similarities[i] *= 0.3  # Heavily penalize inaccessible exercises

        # Boost exact muscle match
        if ex['muscle'] == target_muscle or target_muscle == 'full-body':
            similarities[i] *= 1.5

    # Get top N recommendations
    top_indices = np.argsort(similarities)[::-1][:top_n]

    recommendations = []
    for idx in top_indices:
        ex = exercise_db[idx]
        recommendations.append({
            'name': ex['name'],
            'muscle_group': ex['muscle'],
            'level': ex['level'],
            'equipment': ex['equipment'],
            'sets': ex['sets'],
            'reps': ex['reps'],
            'calories_per_min': ex['calories_per_min'],
            'description': ex['description'],
            'match_score': round(float(similarities[idx]) * 100, 1)
        })

    return {
        'recommendations': recommendations,
        'total_exercises_analyzed': len(exercise_db),
        'filters_applied': {
            'fitness_level': fitness_level,
            'goal': goal,
            'equipment': equipment,
            'target_muscle': target_muscle
        }
    }


if __name__ == '__main__':
    build_recommendation_engine()

    # Test recommendation
    print("\n--- Test Recommendation ---")
    result = recommend_exercises(
        fitness_level='beginner',
        goal='muscle-gain',
        equipment=['dumbbells', 'none'],
        target_muscle='chest',
        top_n=5
    )
    for rec in result['recommendations']:
        print(f"  {rec['match_score']}% - {rec['name']} ({rec['muscle_group']}) - {rec['equipment']}")
