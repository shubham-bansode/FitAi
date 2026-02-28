import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './ProfileSetup.css';

const EQUIPMENT_OPTIONS = [
  'Dumbbells', 'Barbell', 'Resistance Bands', 'Pull-up Bar',
  'Yoga Mat', 'Jump Rope', 'Kettlebell', 'None (Bodyweight)'
];

export default function ProfileSetup() {
  const { user, authFetch, updateUser } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    age: user?.age || '',
    gender: user?.gender || '',
    height: user?.height || '',
    weight: user?.weight || '',
    fitnessLevel: user?.fitnessLevel || 'beginner',
    fitnessGoal: user?.fitnessGoal || 'general-fitness',
    equipment: user?.equipment || [],
    dietaryPreference: user?.dietaryPreference || 'non-vegetarian',
    allergies: user?.allergies?.join(', ') || '',
    cuisine: user?.cuisine || 'indian',
    budget: user?.budget || 'low'
  });

  const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const validateStep = (currentStep) => {
    if (currentStep === 1) {
      if (!form.age || !form.gender || !form.height || !form.weight) {
        setError('Please fill in all body metrics before proceeding');
        return false;
      }
      const age = Number(form.age);
      const height = Number(form.height);
      const weight = Number(form.weight);
      if (age < 13 || age > 100) { setError('Age must be between 13 and 100'); return false; }
      if (height < 50 || height > 300) { setError('Height must be between 50 and 300 cm'); return false; }
      if (weight < 20 || weight > 500) { setError('Weight must be between 20 and 500 kg'); return false; }
    }
    if (currentStep === 2) {
      if (!form.fitnessLevel || !form.fitnessGoal) {
        setError('Please select your fitness level and goal');
        return false;
      }
    }
    setError('');
    return true;
  };

  const goNext = () => {
    if (validateStep(step)) {
      setStep(s => s + 1);
    }
  };

  const toggleEquipment = (item) => {
    setForm(prev => ({
      ...prev,
      equipment: prev.equipment.includes(item)
        ? prev.equipment.filter(e => e !== item)
        : [...prev.equipment, item]
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    try {
      const payload = {
        ...form,
        age: Number(form.age),
        height: Number(form.height),
        weight: Number(form.weight),
        allergies: form.allergies ? form.allergies.split(',').map(a => a.trim()).filter(Boolean) : []
      };
      const res = await authFetch('/profile', {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const data = await res.json();
        updateUser(data);
        navigate('/');
      } else {
        const data = await res.json();
        setError(data.message || 'Failed to save profile');
      }
    } catch {
      setError('Network error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="profile-setup page">
      <div className="container">
        <div className="setup-header fade-in">
          <h1>Complete Your Profile</h1>
          <p>Help us personalize your fitness and nutrition plans</p>
          <div className="step-indicators">
            {[1, 2, 3, 4].map(s => (
              <div key={s} className={`step-dot ${s <= step ? 'active' : ''} ${s === step ? 'current' : ''}`}>
                {s}
              </div>
            ))}
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="setup-card glass-card slide-up">
          {step === 1 && (
            <div className="setup-step">
              <h2>📏 Body Metrics</h2>
              <p className="step-desc">Tell us about yourself</p>
              <div className="form-row">
                <div className="form-group">
                  <label>Age</label>
                  <input type="number" className="form-control" placeholder="e.g. 20" value={form.age} onChange={e => update('age', e.target.value)} id="profile-age" />
                </div>
                <div className="form-group">
                  <label>Gender</label>
                  <select className="form-control" value={form.gender} onChange={e => update('gender', e.target.value)} id="profile-gender">
                    <option value="">Select</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Height (cm)</label>
                  <input type="number" className="form-control" placeholder="e.g. 170" value={form.height} onChange={e => update('height', e.target.value)} id="profile-height" />
                </div>
                <div className="form-group">
                  <label>Weight (kg)</label>
                  <input type="number" className="form-control" placeholder="e.g. 65" value={form.weight} onChange={e => update('weight', e.target.value)} id="profile-weight" />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="setup-step">
              <h2>🎯 Fitness Goals</h2>
              <p className="step-desc">What do you want to achieve?</p>
              <div className="form-group">
                <label>Fitness Level</label>
                <select className="form-control" value={form.fitnessLevel} onChange={e => update('fitnessLevel', e.target.value)} id="profile-level">
                  <option value="beginner">🌱 Beginner</option>
                  <option value="intermediate">💪 Intermediate</option>
                  <option value="advanced">🔥 Advanced</option>
                </select>
              </div>
              <div className="form-group">
                <label>Primary Goal</label>
                <select className="form-control" value={form.fitnessGoal} onChange={e => update('fitnessGoal', e.target.value)} id="profile-goal">
                  <option value="weight-loss">⚖️ Weight Loss</option>
                  <option value="muscle-gain">💪 Muscle Gain</option>
                  <option value="endurance">🏃 Endurance</option>
                  <option value="flexibility">🧘 Flexibility</option>
                  <option value="general-fitness">⭐ General Fitness</option>
                </select>
              </div>
              <div className="form-group">
                <label>Available Equipment</label>
                <div className="chip-group">
                  {EQUIPMENT_OPTIONS.map(eq => (
                    <span key={eq} className={`chip ${form.equipment.includes(eq) ? 'active' : ''}`} onClick={() => toggleEquipment(eq)}>
                      {eq}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="setup-step">
              <h2>🥗 Dietary Preferences</h2>
              <p className="step-desc">Help us plan meals you'll enjoy</p>
              <div className="form-group">
                <label>Dietary Preference</label>
                <select className="form-control" value={form.dietaryPreference} onChange={e => update('dietaryPreference', e.target.value)} id="profile-diet">
                  <option value="vegetarian">🥬 Vegetarian</option>
                  <option value="non-vegetarian">🍗 Non-Vegetarian</option>
                  <option value="vegan">🌿 Vegan</option>
                  <option value="eggetarian">🥚 Eggetarian</option>
                </select>
              </div>
              <div className="form-group">
                <label>Preferred Cuisine</label>
                <select className="form-control" value={form.cuisine} onChange={e => update('cuisine', e.target.value)} id="profile-cuisine">
                  <option value="indian">🇮🇳 Indian</option>
                  <option value="western">🍔 Western</option>
                  <option value="mediterranean">🫒 Mediterranean</option>
                  <option value="asian">🍜 Asian</option>
                  <option value="mixed">🌍 Mixed</option>
                </select>
              </div>
              <div className="form-group">
                <label>Allergies (comma-separated)</label>
                <input type="text" className="form-control" placeholder="e.g. peanuts, dairy" value={form.allergies} onChange={e => update('allergies', e.target.value)} id="profile-allergies" />
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="setup-step">
              <h2>💰 Budget</h2>
              <p className="step-desc">Student-friendly options</p>
              <div className="form-group">
                <label>Monthly Food Budget</label>
                <select className="form-control" value={form.budget} onChange={e => update('budget', e.target.value)} id="profile-budget">
                  <option value="low">💚 Low Budget (Student-friendly)</option>
                  <option value="medium">💛 Medium Budget</option>
                  <option value="high">🧡 High Budget</option>
                </select>
              </div>
              <div className="summary-preview glass-card">
                <h3>Profile Summary</h3>
                <div className="summary-grid">
                  <div><span>Age:</span> {form.age || '—'}</div>
                  <div><span>Gender:</span> {form.gender || '—'}</div>
                  <div><span>Height:</span> {form.height ? `${form.height} cm` : '—'}</div>
                  <div><span>Weight:</span> {form.weight ? `${form.weight} kg` : '—'}</div>
                  <div><span>Level:</span> {form.fitnessLevel}</div>
                  <div><span>Goal:</span> {form.fitnessGoal}</div>
                  <div><span>Diet:</span> {form.dietaryPreference}</div>
                  <div><span>Cuisine:</span> {form.cuisine}</div>
                </div>
              </div>
            </div>
          )}

          <div className="setup-actions">
            {step > 1 && (
              <button className="btn btn-secondary" onClick={() => setStep(s => s - 1)}>← Back</button>
            )}
            <div style={{ flex: 1 }} />
            {step < 4 ? (
              <button className="btn btn-primary" onClick={goNext} id="profile-next">Next →</button>
            ) : (
              <button className="btn btn-primary btn-lg" onClick={handleSave} disabled={saving} id="profile-save">
                {saving ? 'Saving...' : '✨ Save & Get Started'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
