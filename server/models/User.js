const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6 },

  // Body metrics
  age: { type: Number, default: null },
  gender: { type: String, enum: ['male', 'female', 'other'], default: null },
  height: { type: Number, default: null }, // in cm
  weight: { type: Number, default: null }, // in kg

  // Fitness
  fitnessLevel: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
  fitnessGoal: { type: String, enum: ['weight-loss', 'muscle-gain', 'endurance', 'flexibility', 'general-fitness'], default: 'general-fitness' },
  equipment: [{ type: String }], // e.g., ['dumbbells', 'resistance-bands', 'pull-up-bar', 'none']

  // Diet
  dietaryPreference: { type: String, enum: ['vegetarian', 'non-vegetarian', 'vegan', 'eggetarian'], default: 'non-vegetarian' },
  allergies: [{ type: String }],
  cuisine: { type: String, enum: ['indian', 'western', 'mediterranean', 'asian', 'mixed'], default: 'indian' },
  budget: { type: String, enum: ['low', 'medium', 'high'], default: 'low' },

  profileCompleted: { type: Boolean, default: false }
}, { timestamps: true });

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
