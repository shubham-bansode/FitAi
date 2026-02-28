const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const g = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function test() {
  console.log('Testing gemini-2.0-flash with JSON mode...');
  try {
    const m = g.getGenerativeModel({
      model: 'gemini-2.0-flash',
      generationConfig: {
        temperature: 0.7,
        responseMimeType: 'application/json',
      }
    });
    const r = await m.generateContent('Return a JSON object with key "greeting" and value "hello world"');
    console.log('SUCCESS:', r.response.text());
  } catch (e) {
    console.log('ERROR:', e.message);
    console.log('\nFull error status:', e.status);
    console.log('Error details:', JSON.stringify(e.errorDetails, null, 2));
  }
}

test();
