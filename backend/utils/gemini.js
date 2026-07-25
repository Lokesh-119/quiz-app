import 'dotenv/config';

/**
 * Enhanced Gemini API call function with error handling.
 * Uses native fetch (available in Node.js v18+).
 */
export async function callGeminiAPI(prompt, config = {}) {
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is missing from environment variables');
  }

  const url = `https://generativelanguage.googleapis.com/v1/models/gemini-2.0-flash:generateContent?key=${apiKey}`;
  
  const requestBody = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: Math.min(config.temperature || 1.2, 2.0),
      topP: config.topP || 0.95,
      topK: config.topK || 60,
      maxOutputTokens: config.maxOutputTokens || 2000,
      candidateCount: 1
    }
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(requestBody)
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Gemini API HTTP Error ${response.status}: ${errorText}`);
  }

  const result = await response.json();
  const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!text) {
    throw new Error('Invalid or empty response from Gemini API');
  }

  return text;
}
