const express = require('express');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Get profile
router.get('/', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (err) {
    console.error('Get profile error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update profile
router.put('/', auth, async (req, res) => {
  try {
    const {
      age, gender, height, weight,
      fitnessLevel, fitnessGoal, equipment,
      dietaryPreference, allergies, cuisine, budget
    } = req.body;

    // Input validation
    if (age !== undefined && (age < 13 || age > 100)) {
      return res.status(400).json({ message: 'Age must be between 13 and 100' });
    }
    if (height !== undefined && (height < 50 || height > 300)) {
      return res.status(400).json({ message: 'Height must be between 50 and 300 cm' });
    }
    if (weight !== undefined && (weight < 20 || weight > 500)) {
      return res.status(400).json({ message: 'Weight must be between 20 and 500 kg' });
    }

    const updateData = {};
    if (age !== undefined) updateData.age = age;
    if (gender !== undefined) updateData.gender = gender;
    if (height !== undefined) updateData.height = height;
    if (weight !== undefined) updateData.weight = weight;
    if (fitnessLevel !== undefined) updateData.fitnessLevel = fitnessLevel;
    if (fitnessGoal !== undefined) updateData.fitnessGoal = fitnessGoal;
    if (equipment !== undefined) updateData.equipment = equipment;
    if (dietaryPreference !== undefined) updateData.dietaryPreference = dietaryPreference;
    if (allergies !== undefined) updateData.allergies = allergies;
    if (cuisine !== undefined) updateData.cuisine = cuisine;
    if (budget !== undefined) updateData.budget = budget;
    updateData.profileCompleted = true;

    const user = await User.findByIdAndUpdate(
      req.userId,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select('-password');

    res.json(user);
  } catch (err) {
    console.error('Update profile error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
