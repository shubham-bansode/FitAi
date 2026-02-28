import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import './Generator.css';

export default function WorkoutGenerator() {
  const { user, authFetch } = useAuth();
  const [form, setForm] = useState({
    customGoal: '',
    daysPerWeek: 5,
    sessionDuration: '45 minutes'
  });
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState(null);
  const [error, setError] = useState('');

  const generate = async () => {
    setLoading(true);
    setError('');
    setPlan(null);
    try {
      const res = await authFetch('/generate/workout', {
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
          <h1>🏋️ AI Workout Generator</h1>
          <p>Generate a personalized workout plan based on your profile</p>
        </div>

        {!plan && !loading && (
          <div className="gen-form glass-card slide-up">
            <h2>Customize Your Plan</h2>
            <div className="gen-profile-summary">
              <span className="badge badge-purple">Level: {user?.fitnessLevel}</span>
              <span className="badge badge-green">Goal: {user?.fitnessGoal?.replace('-', ' ')}</span>
              <span className="badge badge-cyan">Equipment: {user?.equipment?.length ? user.equipment.join(', ') : 'Bodyweight'}</span>
            </div>

            <div className="form-group">
              <label>Custom Goal (optional, overrides default)</label>
              <input type="text" className="form-control" placeholder="e.g. Train for a 5K run" value={form.customGoal} onChange={e => setForm({ ...form, customGoal: e.target.value })} id="workout-custom-goal" />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Days per Week</label>
                <select className="form-control" value={form.daysPerWeek} onChange={e => setForm({ ...form, daysPerWeek: Number(e.target.value) })} id="workout-days">
                  {[3, 4, 5, 6].map(d => <option key={d} value={d}>{d} days</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Session Duration</label>
                <select className="form-control" value={form.sessionDuration} onChange={e => setForm({ ...form, sessionDuration: e.target.value })} id="workout-duration">
                  <option value="30 minutes">30 minutes</option>
                  <option value="45 minutes">45 minutes</option>
                  <option value="60 minutes">60 minutes</option>
                  <option value="90 minutes">90 minutes</option>
                </select>
              </div>
            </div>

            <button className="btn btn-primary btn-lg" onClick={generate} id="generate-workout-btn">
              ✨ Generate Workout Plan
            </button>
          </div>
        )}

        {loading && (
          <div className="loader">
            <div className="spinner"></div>
            <p>AI is crafting your personalized workout plan...</p>
          </div>
        )}

        {error && <div className="alert alert-error">{error}</div>}

        {plan && (
          <div className="plan-result slide-up">
            <div className="plan-header glass-card">
              <div className="plan-title-section">
                <h2>{plan.title}</h2>
                <div className="plan-meta">
                  <span className="badge badge-purple">{plan.level}</span>
                  <span className="badge badge-green">{plan.goal}</span>
                  <span className="badge badge-cyan">{plan.duration}</span>
                </div>
              </div>
              <button className="btn btn-secondary" onClick={() => setPlan(null)}>
                ← Generate Another
              </button>
            </div>

            <div className="plan-days">
              {plan.weeklyPlan?.map((day, i) => (
                <div key={i} className="day-card glass-card" style={{ animationDelay: `${i * 0.1}s` }}>
                  <div className="day-header">
                    <h3>{day.day}</h3>
                    <span className="badge badge-orange">{day.focus}</span>
                  </div>
                  {day.exercises?.length > 0 ? (
                    <div className="exercises-list">
                      {day.exercises.map((ex, j) => (
                        <div key={j} className="exercise-item">
                          <div className="exercise-name">{ex.name}</div>
                          <div className="exercise-details">
                            {ex.sets && <span>{ex.sets} sets</span>}
                            {ex.reps && <span>× {ex.reps}</span>}
                            {ex.rest && <span>Rest: {ex.rest}</span>}
                          </div>
                          {ex.notes && <div className="exercise-notes">{ex.notes}</div>}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="rest-day">🧘 Rest & Recovery Day</p>
                  )}
                </div>
              ))}
            </div>

            {plan.tips?.length > 0 && (
              <div className="tips-section glass-card">
                <h3>💡 Pro Tips</h3>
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
