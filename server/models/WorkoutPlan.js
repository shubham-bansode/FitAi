const mongoose = require('mongoose');

const exerciseSchema = new mongoose.Schema({
  name: { type: String, required: true },
  sets: { type: Number },
  reps: { type: String }, // e.g., "12" or "30 seconds"
  rest: { type: String },
  notes: { type: String }
}, { _id: false });

const dayPlanSchema = new mongoose.Schema({
  day: { type: String, required: true }, // e.g., "Monday"
  focus: { type: String }, // e.g., "Upper Body", "Cardio", "Rest"
  exercises: [exerciseSchema]
}, { _id: false });

const workoutPlanSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  goal: { type: String },
  level: { type: String },
  duration: { type: String }, // e.g., "4 weeks"
  weeklyPlan: [dayPlanSchema],
  tips: [{ type: String }]
}, { timestamps: true });

module.exports = mongoose.model('WorkoutPlan', workoutPlanSchema);
