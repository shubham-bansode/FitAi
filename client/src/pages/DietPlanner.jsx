import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import './Generator.css';

export default function DietPlanner() {
  const { user, authFetch } = useAuth();
  const [form, setForm] = useState({
    customGoal: '',
    calorieTarget: ''
  });
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState(null);
  const [error, setError] = useState('');

  const generate = async () => {
    setLoading(true);
    setError('');
    setPlan(null);
    try {
      const res = await authFetch('/generate/meal', {
        method: 'POST',
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (res.ok) {
        setPlan(data.plan);
      } else {
        setError(data.message || 'Failed to generate');
      }
    } catch {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="container">
        <div className="page-header fade-in">
          <h1>🥗 AI Diet Planner</h1>
          <p>Generate culturally-aware, budget-friendly meal plans</p>
        </div>

        {!plan && !loading && (
          <div className="gen-form glass-card slide-up">
            <h2>Customize Your Meal Plan</h2>
            <div className="gen-profile-summary">
              <span className="badge badge-green">Diet: {user?.dietaryPreference}</span>
              <span className="badge badge-orange">Cuisine: {user?.cuisine}</span>
              <span className="badge badge-cyan">Budget: {user?.budget}</span>
              {user?.allergies?.length > 0 && <span className="badge badge-pink">Allergies: {user.allergies.join(', ')}</span>}
            </div>

            <div className="form-group">
              <label>Custom Goal (optional)</label>
              <input type="text" className="form-control" placeholder="e.g. High protein for muscle gain" value={form.customGoal} onChange={e => setForm({ ...form, customGoal: e.target.value })} id="diet-custom-goal" />
            </div>

            <div className="form-group">
              <label>Daily Calorie Target (optional)</label>
              <input type="number" className="form-control" placeholder="e.g. 2000" value={form.calorieTarget} onChange={e => setForm({ ...form, calorieTarget: e.target.value })} id="diet-calories" />
            </div>

            <button className="btn btn-primary btn-lg" onClick={generate} id="generate-diet-btn">
              ✨ Generate Meal Plan
            </button>
          </div>
        )}

        {loading && (
          <div className="loader">
            <div className="spinner"></div>
            <p>AI is preparing your personalized meal plan...</p>
          </div>
        )}

        {error && <div className="alert alert-error">{error}</div>}

        {plan && (
          <div className="plan-result slide-up">
            <div className="plan-header glass-card">
              <div className="plan-title-section">
                <h2>{plan.title}</h2>
                <div className="plan-meta">
                  <span className="badge badge-green">{plan.dietType}</span>
                  <span className="badge badge-orange">{plan.cuisine}</span>
                  <span className="badge badge-cyan">{plan.budget} budget</span>
                  {plan.estimatedWeeklyCost && <span className="badge badge-pink">~{plan.estimatedWeeklyCost}/week</span>}
                </div>
              </div>
              <button className="btn btn-secondary" onClick={() => setPlan(null)}>
                ← Generate Another
              </button>
            </div>

            <div className="plan-days">
              {plan.dailyPlan?.map((day, i) => (
                <div key={i} className="day-card glass-card" style={{ animationDelay: `${i * 0.1}s` }}>
                  <div className="day-header">
                    <h3>{day.day}</h3>
                    {day.dailyCalories && <span className="badge badge-orange">{day.dailyCalories} kcal</span>}
                  </div>
                  <div className="meals-list">
                    {day.meals?.map((meal, j) => (
                      <div key={j} className="meal-block">
                        <div className="meal-type-header">
                          <span className="meal-type-icon">
                            {meal.mealType === 'Breakfast' ? '🌅' : meal.mealType === 'Lunch' ? '☀️' : meal.mealType === 'Snack' ? '🍎' : '🌙'}
                          </span>
                          <span className="meal-type-name">{meal.mealType}</span>
                          {meal.totalCalories && <span className="meal-cals">{meal.totalCalories} kcal</span>}
                        </div>
                        <div className="meal-items">
                          {meal.items?.map((item, k) => (
                            <div key={k} className="meal-item">
                              <span className="item-name">{item.name}</span>
                              <div className="item-details">
                                {item.portion && <span>{item.portion}</span>}
                                {item.calories && <span>{item.calories} cal</span>}
                                {item.protein && <span>{item.protein} protein</span>}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {plan.tips?.length > 0 && (
              <div className="tips-section glass-card">
                <h3>💡 Nutrition Tips</h3>
                <ul>
                  {plan.tips.map((tip, i) => <li key={i}>{tip}</li>)}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
