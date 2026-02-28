const express = require('express');
const WorkoutPlan = require('../models/WorkoutPlan');
const MealPlan = require('../models/MealPlan');
const auth = require('../middleware/auth');

const router = express.Router();

// Get all saved workout plans
router.get('/workouts', auth, async (req, res) => {
  try {
    const plans = await WorkoutPlan.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.json(plans);
  } catch (err) {
    console.error('Get workouts error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all saved meal plans
router.get('/meals', auth, async (req, res) => {
  try {
    const plans = await MealPlan.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.json(plans);
  } catch (err) {
    console.error('Get meals error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete a workout plan
router.delete('/workout/:id', auth, async (req, res) => {
  try {
    const plan = await WorkoutPlan.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!plan) return res.status(404).json({ message: 'Plan not found' });
    res.json({ message: 'Workout plan deleted' });
  } catch (err) {
    console.error('Delete workout error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete a meal plan
router.delete('/meal/:id', auth, async (req, res) => {
  try {
    const plan = await MealPlan.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!plan) return res.status(404).json({ message: 'Plan not found' });
    res.json({ message: 'Meal plan deleted' });
  } catch (err) {
    console.error('Delete meal error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
