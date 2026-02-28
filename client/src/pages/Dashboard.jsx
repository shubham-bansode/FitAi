import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Dashboard.css';

export default function Dashboard() {
  const { user, authFetch } = useAuth();
  const [stats, setStats] = useState({ workouts: 0, meals: 0 });
  const [recentPlans, setRecentPlans] = useState([]);

  const loadStats = useCallback(async () => {
    try {
      const [wRes, mRes] = await Promise.all([
        authFetch('/plans/workouts'),
        authFetch('/plans/meals')
      ]);
      const workouts = wRes.ok ? await wRes.json() : [];
      const meals = mRes.ok ? await mRes.json() : [];
      setStats({ workouts: workouts.length, meals: meals.length });

      const all = [
        ...workouts.map(w => ({ ...w, type: 'workout' })),
        ...meals.map(m => ({ ...m, type: 'meal' }))
      ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 4);
      setRecentPlans(all);
    } catch (e) {
      console.error(e);
    }
  }, [authFetch]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const bmi = user?.height && user?.weight
    ? (user.weight / ((user.height / 100) ** 2)).toFixed(1)
    : null;

  const getBmiCategory = (bmi) => {
    if (bmi < 18.5) return { label: 'Underweight', color: 'badge-orange' };
    if (bmi < 25) return { label: 'Normal', color: 'badge-green' };
    if (bmi < 30) return { label: 'Overweight', color: 'badge-orange' };
    return { label: 'Obese', color: 'badge-pink' };
  };

  return (
    <div className="page">
      <div className="container">
        <div className="dash-welcome fade-in">
          <div className="welcome-text">
            <h1>Welcome back, {user?.name?.split(' ')[0]}! 👋</h1>
            <p>Ready to crush your fitness goals today?</p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="stats-grid fade-in">
          <div className="stat-card glass-card">
            <div className="stat-icon" style={{ background: 'rgba(108, 99, 255, 0.15)' }}>💪</div>
            <div className="stat-info">
              <span className="stat-value">{stats.workouts}</span>
              <span className="stat-label">Workout Plans</span>
            </div>
          </div>
          <div className="stat-card glass-card">
            <div className="stat-icon" style={{ background: 'rgba(16, 185, 129, 0.15)' }}>🥗</div>
            <div className="stat-info">
              <span className="stat-value">{stats.meals}</span>
              <span className="stat-label">Meal Plans</span>
            </div>
          </div>
          <div className="stat-card glass-card">
            <div className="stat-icon" style={{ background: 'rgba(236, 72, 153, 0.15)' }}>📊</div>
            <div className="stat-info">
              <span className="stat-value">{bmi || '—'}</span>
              <span className="stat-label">BMI {bmi && <span className={`badge ${getBmiCategory(parseFloat(bmi)).color}`}>{getBmiCategory(parseFloat(bmi)).label}</span>}</span>
            </div>
          </div>
          <div className="stat-card glass-card">
            <div className="stat-icon" style={{ background: 'rgba(6, 182, 212, 0.15)' }}>🎯</div>
            <div className="stat-info">
              <span className="stat-value" style={{ fontSize: '1.1rem', textTransform: 'capitalize' }}>{user?.fitnessGoal?.replace('-', ' ') || '—'}</span>
              <span className="stat-label">Goal</span>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="quick-actions fade-in" style={{ animationDelay: '0.2s' }}>
          <h2>Quick Actions</h2>
          <div className="actions-grid">
            <Link to="/workout" className="action-card glass-card" id="action-workout">
              <div className="action-emoji">🏋️</div>
              <h3>Generate Workout</h3>
              <p>AI-powered personalized workout routine</p>
              <span className="action-arrow">→</span>
            </Link>
            <Link to="/diet" className="action-card glass-card" id="action-diet">
              <div className="action-emoji">🍱</div>
              <h3>Generate Meal Plan</h3>
              <p>Budget-friendly, culturally-aware meals</p>
              <span className="action-arrow">→</span>
            </Link>
            <Link to="/plans" className="action-card glass-card" id="action-plans">
              <div className="action-emoji">📋</div>
              <h3>View Saved Plans</h3>
              <p>Access all your saved plans</p>
              <span className="action-arrow">→</span>
            </Link>
            <Link to="/profile" className="action-card glass-card" id="action-profile">
              <div className="action-emoji">⚙️</div>
              <h3>Update Profile</h3>
              <p>Modify your fitness preferences</p>
              <span className="action-arrow">→</span>
            </Link>
          </div>
        </div>

        {/* Recent Plans */}
        {recentPlans.length > 0 && (
          <div className="recent-section fade-in" style={{ animationDelay: '0.4s' }}>
            <h2>Recent Plans</h2>
            <div className="recent-grid">
              {recentPlans.map(plan => (
                <div key={plan._id} className="recent-card glass-card">
                  <div className="recent-top">
                    <span className={`badge ${plan.type === 'workout' ? 'badge-purple' : 'badge-green'}`}>
                      {plan.type === 'workout' ? '💪 Workout' : '🥗 Meal'}
                    </span>
                    <span className="recent-date">{new Date(plan.createdAt).toLocaleDateString()}</span>
                  </div>
                  <h4>{plan.title}</h4>
                  {plan.type === 'workout' && <p className="recent-meta">Level: {plan.level} · Goal: {plan.goal}</p>}
                  {plan.type === 'meal' && <p className="recent-meta">{plan.cuisine} · {plan.budget} budget</p>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
