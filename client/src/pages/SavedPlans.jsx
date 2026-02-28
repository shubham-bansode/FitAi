import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import './SavedPlans.css';

export default function SavedPlans() {
  const { authFetch } = useAuth();
  const [tab, setTab] = useState('workouts');
  const [workouts, setWorkouts] = useState([]);
  const [meals, setMeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);

  const loadPlans = useCallback(async () => {
    setLoading(true);
    try {
      const [wRes, mRes] = await Promise.all([
        authFetch('/plans/workouts'),
        authFetch('/plans/meals')
      ]);
      if (wRes.ok) setWorkouts(await wRes.json());
      if (mRes.ok) setMeals(await mRes.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    loadPlans();
  }, [loadPlans]);

  const deleteWorkout = async (id) => {
    if (!confirm('Delete this workout plan?')) return;
    await authFetch(`/plans/workout/${id}`, { method: 'DELETE' });
    setWorkouts(prev => prev.filter(p => p._id !== id));
  };

  const deleteMeal = async (id) => {
    if (!confirm('Delete this meal plan?')) return;
    await authFetch(`/plans/meal/${id}`, { method: 'DELETE' });
    setMeals(prev => prev.filter(p => p._id !== id));
  };

  const toggle = (id) => setExpandedId(prev => prev === id ? null : id);

  return (
    <div className="page">
      <div className="container">
        <div className="page-header fade-in">
          <h1>📋 My Saved Plans</h1>
          <p>All your AI-generated workout and meal plans</p>
        </div>

        <div className="tabs">
          <button className={`tab ${tab === 'workouts' ? 'active' : ''}`} onClick={() => setTab('workouts')} id="tab-workouts">
            💪 Workouts ({workouts.length})
          </button>
          <button className={`tab ${tab === 'meals' ? 'active' : ''}`} onClick={() => setTab('meals')} id="tab-meals">
            🥗 Meals ({meals.length})
          </button>
        </div>

        {loading && (
          <div className="loader"><div className="spinner"></div><p>Loading plans...</p></div>
        )}

        {!loading && tab === 'workouts' && (
          <div className="plans-list">
            {workouts.length === 0 ? (
              <div className="empty-state glass-card">
                <span className="empty-icon">🏋️</span>
                <h3>No Workout Plans Yet</h3>
                <p>Generate your first AI workout plan!</p>
              </div>
            ) : (
              workouts.map(plan => (
                <div key={plan._id} className={`plan-card glass-card ${expandedId === plan._id ? 'expanded' : ''}`}>
                  <div className="plan-card-header" onClick={() => toggle(plan._id)}>
                    <div>
                      <h3>{plan.title}</h3>
                      <div className="plan-card-meta">
                        <span className="badge badge-purple">{plan.level}</span>
                        <span className="badge badge-green">{plan.goal}</span>
                        <span className="badge badge-cyan">{plan.duration}</span>
                        <span className="plan-date">{new Date(plan.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="plan-card-actions">
                      <button className="btn btn-danger btn-sm" onClick={(e) => { e.stopPropagation(); deleteWorkout(plan._id); }}>Delete</button>
                      <span className="expand-icon">{expandedId === plan._id ? '▲' : '▼'}</span>
                    </div>
                  </div>
                  {expandedId === plan._id && (
                    <div className="plan-card-body">
                      {plan.weeklyPlan?.map((day, i) => (
                        <div key={i} className="inline-day">
                          <h4>{day.day} — <span>{day.focus}</span></h4>
                          {day.exercises?.length > 0 ? (
                            <div className="inline-exercises">
                              {day.exercises.map((ex, j) => (
                                <div key={j} className="inline-ex">
                                  <span className="inline-ex-name">{ex.name}</span>
                                  <span className="inline-ex-detail">{ex.sets}×{ex.reps} | Rest: {ex.rest}</span>
                                </div>
                              ))}
                            </div>
                          ) : <p className="inline-rest">Rest Day 🧘</p>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {!loading && tab === 'meals' && (
          <div className="plans-list">
            {meals.length === 0 ? (
              <div className="empty-state glass-card">
                <span className="empty-icon">🍱</span>
                <h3>No Meal Plans Yet</h3>
                <p>Generate your first AI meal plan!</p>
              </div>
            ) : (
              meals.map(plan => (
                <div key={plan._id} className={`plan-card glass-card ${expandedId === plan._id ? 'expanded' : ''}`}>
                  <div className="plan-card-header" onClick={() => toggle(plan._id)}>
                    <div>
                      <h3>{plan.title}</h3>
                      <div className="plan-card-meta">
                        <span className="badge badge-green">{plan.dietType}</span>
                        <span className="badge badge-orange">{plan.cuisine}</span>
                        <span className="badge badge-cyan">{plan.budget}</span>
                        {plan.estimatedWeeklyCost && <span className="badge badge-pink">~{plan.estimatedWeeklyCost}</span>}
                        <span className="plan-date">{new Date(plan.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="plan-card-actions">
                      <button className="btn btn-danger btn-sm" onClick={(e) => { e.stopPropagation(); deleteMeal(plan._id); }}>Delete</button>
                      <span className="expand-icon">{expandedId === plan._id ? '▲' : '▼'}</span>
                    </div>
                  </div>
                  {expandedId === plan._id && (
                    <div className="plan-card-body">
                      {plan.dailyPlan?.map((day, i) => (
                        <div key={i} className="inline-day">
                          <h4>{day.day} {day.dailyCalories && <span>({day.dailyCalories} kcal)</span>}</h4>
                          {day.meals?.map((meal, j) => (
                            <div key={j} className="inline-meal">
                              <span className="inline-meal-type">{meal.mealType}</span>
                              <div className="inline-meal-items">
                                {meal.items?.map((item, k) => (
                                  <span key={k} className="inline-item">{item.name} {item.portion && `(${item.portion})`}</span>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
