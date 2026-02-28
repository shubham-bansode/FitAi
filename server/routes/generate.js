const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const User = require('../models/User');
const WorkoutPlan = require('../models/WorkoutPlan');
const MealPlan = require('../models/MealPlan');
const auth = require('../middleware/auth');

const router = express.Router();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Helper: call Gemini with retry and exponential backoff
async function callGemini(prompt, retries = 3) {
  let lastError = null;
  const model = genAI.getGenerativeModel({
    model: 'gemini-2.0-flash',
    generationConfig: {
      temperature: 0.7,
      responseMimeType: 'application/json',
    }
  });

  for (let i = 0; i < retries; i++) {
    try {
      console.log(`Gemini API call attempt ${i + 1}/${retries}`);
      const result = await model.generateContent(prompt);
      const responseText = result.response.text();
      console.log('AI response received, length:', responseText.length);
      return responseText;
    } catch (err) {
      lastError = err;
      console.error(`Attempt ${i + 1} failed:`, err.message?.substring(0, 150));

      // If rate limited, wait longer before retrying
      if (i < retries - 1) {
        const isRateLimit = err.message?.includes('Resource') || err.message?.includes('429') || err.message?.includes('quota');
        const delay = isRateLimit ? (i + 1) * 15000 : (i + 1) * 3000; // 15s, 30s, 45s for rate limits
        console.log(`Waiting ${delay / 1000}s before retry...`);
        await new Promise(r => setTimeout(r, delay));
      }
    }
  }
  throw lastError;
}

// Helper: parse JSON from AI response
function parseAIResponse(text) {
  let cleaned = text.trim();
  // Remove markdown code fences if present
  cleaned = cleaned.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
  // Extract the JSON object
  const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    return JSON.parse(jsonMatch[0]);
  }
  return JSON.parse(cleaned);
}

// Generate Workout Plan
router.post('/workout', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const { customGoal, daysPerWeek = 5, sessionDuration = '45 minutes' } = req.body;

    const prompt = `You are a certified personal fitness trainer. Create a personalized weekly workout plan.

USER PROFILE:
- Age: ${user.age || 'Not specified'}, Gender: ${user.gender || 'Not specified'}
- Height: ${user.height ? user.height + ' cm' : 'Not specified'}, Weight: ${user.weight ? user.weight + ' kg' : 'Not specified'}
- Fitness Level: ${user.fitnessLevel}
- Primary Goal: ${customGoal || user.fitnessGoal}
- Available Equipment: ${user.equipment?.length ? user.equipment.join(', ') : 'No equipment (bodyweight only)'}
- Preferred workout days per week: ${daysPerWeek}
- Session duration: ${sessionDuration}

REQUIREMENTS:
- This is for a STUDENT with limited time and possibly limited gym access
- Include warm-up and cool-down suggestions
- Make exercises practical and doable
- Include rest days
- Provide sets, reps/duration, and rest periods

Return JSON in this exact format:
{
  "title": "Plan title",
  "goal": "specific goal",
  "level": "beginner/intermediate/advanced",
  "duration": "4 weeks",
  "weeklyPlan": [
    {
      "day": "Monday",
      "focus": "Upper Body",
      "exercises": [
        { "name": "Exercise Name", "sets": 3, "reps": "12", "rest": "60s", "notes": "form tip" }
      ]
    }
  ],
  "tips": ["tip1", "tip2"]
}`;

    const responseText = await callGemini(prompt);
    let planData;
    try {
      planData = parseAIResponse(responseText);
    } catch (parseErr) {
      console.error('AI response parse error:', parseErr.message);
      console.error('Raw response (first 500 chars):', responseText.substring(0, 500));
      return res.status(500).json({ message: 'Failed to parse AI response. Please try again.' });
    }

    const workoutPlan = new WorkoutPlan({
      userId: user._id,
      title: planData.title || 'My Workout Plan',
      goal: planData.goal,
      level: planData.level,
      duration: planData.duration,
      weeklyPlan: planData.weeklyPlan || [],
      tips: planData.tips || []
    });
    await workoutPlan.save();

    res.json({ plan: planData, savedId: workoutPlan._id });
  } catch (err) {
    console.error('Generate workout error:', err.message?.substring(0, 200));
    const errorMsg = (err.message?.includes('Resource') || err.message?.includes('429') || err.message?.includes('quota'))
      ? 'API rate limit reached. Please wait 1-2 minutes and try again.'
      : err.message?.includes('API_KEY') || err.message?.includes('403')
        ? 'Invalid API key. Please check your Gemini API key in server/.env'
        : 'Failed to generate workout plan. Please try again.';
    res.status(500).json({ message: errorMsg });
  }
});

// Generate Meal Plan
router.post('/meal', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const { customGoal, calorieTarget } = req.body;

    const bmi = (user.height && user.weight)
      ? (user.weight / ((user.height / 100) ** 2)).toFixed(1)
      : 'Not calculated';

    const prompt = `You are a certified nutritionist. Create a personalized weekly meal plan.

USER PROFILE:
- Age: ${user.age || 'Not specified'}, Gender: ${user.gender || 'Not specified'}
- Height: ${user.height ? user.height + ' cm' : 'Not specified'}, Weight: ${user.weight ? user.weight + ' kg' : 'Not specified'}
- BMI: ${bmi}
- Fitness Goal: ${customGoal || user.fitnessGoal}
- Dietary Preference: ${user.dietaryPreference}
- Preferred Cuisine: ${user.cuisine}
- Allergies: ${user.allergies?.length ? user.allergies.join(', ') : 'None'}
- Budget: ${user.budget} (student budget)
${calorieTarget ? `- Target daily calories: ${calorieTarget}` : ''}

REQUIREMENTS:
- This is for a COLLEGE STUDENT — meals should be easy to prepare, affordable, and practical
- Respect the cultural food preferences and dietary restrictions
- Include breakfast, lunch, snack, and dinner for each day
- Provide approximate calories and protein for each item
- Keep it within the specified budget level
- Include estimated weekly grocery cost
- Use locally available ingredients for the cuisine preference

Return JSON in this exact format:
{
  "title": "Plan title",
  "dietType": "vegetarian/non-vegetarian/vegan",
  "cuisine": "indian/western/etc",
  "budget": "low/medium/high",
  "estimatedWeeklyCost": "₹1500-2000",
  "dailyPlan": [
    {
      "day": "Monday",
      "meals": [
        {
          "mealType": "Breakfast",
          "items": [
            { "name": "Food item", "portion": "1 cup", "calories": 250, "protein": "10g", "notes": "optional tip" }
          ],
          "totalCalories": 350
        }
      ],
      "dailyCalories": 2000
    }
  ],
  "tips": ["tip1", "tip2"]
}`;

    const responseText = await callGemini(prompt);
    let planData;
    try {
      planData = parseAIResponse(responseText);
    } catch (parseErr) {
      console.error('AI response parse error:', parseErr.message);
      console.error('Raw response (first 500 chars):', responseText.substring(0, 500));
      return res.status(500).json({ message: 'Failed to parse AI response. Please try again.' });
    }

    const mealPlan = new MealPlan({
      userId: user._id,
      title: planData.title || 'My Meal Plan',
      dietType: planData.dietType,
      cuisine: planData.cuisine,
      budget: planData.budget,
      dailyPlan: planData.dailyPlan || [],
      tips: planData.tips || [],
      estimatedWeeklyCost: planData.estimatedWeeklyCost
    });
    await mealPlan.save();

    res.json({ plan: planData, savedId: mealPlan._id });
  } catch (err) {
    console.error('Generate meal error:', err.message?.substring(0, 200));
    const errorMsg = (err.message?.includes('Resource') || err.message?.includes('429') || err.message?.includes('quota'))
      ? 'API rate limit reached. Please wait 1-2 minutes and try again.'
      : err.message?.includes('API_KEY') || err.message?.includes('403')
        ? 'Invalid API key. Please check your Gemini API key in server/.env'
        : 'Failed to generate meal plan. Please try again.';
    res.status(500).json({ message: errorMsg });
  }
});

module.exports = router;
