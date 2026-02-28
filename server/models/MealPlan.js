const mongoose = require('mongoose');

const mealItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  portion: { type: String },
  calories: { type: Number },
  protein: { type: String },
  notes: { type: String }
}, { _id: false });

const mealSchema = new mongoose.Schema({
  mealType: { type: String, required: true }, // Breakfast, Lunch, Snack, Dinner
  items: [mealItemSchema],
  totalCalories: { type: Number }
}, { _id: false });

const dailyPlanSchema = new mongoose.Schema({
  day: { type: String, required: true },
  meals: [mealSchema],
  dailyCalories: { type: Number }
}, { _id: false });

const mealPlanSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  dietType: { type: String },
  cuisine: { type: String },
  budget: { type: String },
  dailyPlan: [dailyPlanSchema],
  tips: [{ type: String }],
  estimatedWeeklyCost: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('MealPlan', mealPlanSchema);
