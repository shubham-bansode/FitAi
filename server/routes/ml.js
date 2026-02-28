const express = require('express');
const auth = require('../middleware/auth');
const User = require('../models/User');

const router = express.Router();

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:5001';

// Helper: call Python ML service
async function callMLService(endpoint, data) {
  const response = await fetch(`${ML_SERVICE_URL}${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'ML service error' }));
    throw new Error(error.error || `ML service returned ${response.status}`);
  }
  return response.json();
}

// GET /api/ml/health - Check ML service status
router.get('/health', async (req, res) => {
  try {
    const response = await fetch(`${ML_SERVICE_URL}/health`);
    const data = await response.json();
    res.json({ status: 'OK', ml_service: data });
  } catch (err) {
    res.status(503).json({
      status: 'unavailable',
      message: 'Python ML service is not running. Start it with: cd ml && python app.py'
    });
  }
});

// POST /api/ml/bmi - BMI prediction using ML model
router.post('/bmi', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Use user profile data or request body overrides
    const data = {
      height: req.body.height || user.height,
      weight: req.body.weight || user.weight,
      age: req.body.age || user.age,
      gender: req.body.gender || user.gender
    };

    if (!data.height || !data.weight || !data.age || !data.gender) {
      return res.status(400).json({ message: 'Please complete your profile first (height, weight, age, gender)' });
    }

    const result = await callMLService('/predict/bmi', data);
    res.json(result);
  } catch (err) {
    console.error('ML BMI error:', err.message);
    res.status(500).json({ message: err.message || 'Failed to get BMI prediction' });
  }
});

// POST /api/ml/calories - Calorie estimation using ML model
router.post('/calories', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const data = {
      height: req.body.height || user.height,
      weight: req.body.weight || user.weight,
      age: req.body.age || user.age,
      gender: req.body.gender || user.gender,
      activity_level: req.body.activity_level || 'moderate',
      goal: req.body.goal || user.fitnessGoal || 'general-fitness'
    };

    if (!data.height || !data.weight || !data.age || !data.gender) {
      return res.status(400).json({ message: 'Please complete your profile first' });
    }

    const result = await callMLService('/predict/calories', data);
    res.json(result);
  } catch (err) {
    console.error('ML Calories error:', err.message);
    res.status(500).json({ message: err.message || 'Failed to estimate calories' });
  }
});

// POST /api/ml/exercises - Exercise recommendations using ML model
router.post('/exercises', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const data = {
      fitness_level: req.body.fitness_level || user.fitnessLevel || 'beginner',
      goal: req.body.goal || user.fitnessGoal || 'general-fitness',
      equipment: req.body.equipment || user.equipment || ['none'],
      target_muscle: req.body.target_muscle || 'full-body',
      top_n: req.body.top_n || 5
    };

    const result = await callMLService('/recommend/exercises', data);
    res.json(result);
  } catch (err) {
    console.error('ML Exercises error:', err.message);
    res.status(500).json({ message: err.message || 'Failed to get exercise recommendations' });
  }
});

module.exports = router;
