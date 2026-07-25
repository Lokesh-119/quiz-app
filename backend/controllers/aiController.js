import Question from '../models/Question.js';
import { callGeminiAPI } from '../utils/gemini.js';
import crypto from 'crypto';

/**
 * Creates an MD5 content hash for duplicate question detection.
 */
function createQuestionHash(questionText, options) {
  const normQ = questionText.toLowerCase().replace(/[^\w\s]/g, '').trim();
  const normOpts = options
    .map(o => o.toLowerCase().replace(/[^\w\s]/g, '').trim())
    .sort()
    .join('|');
  return crypto.createHash('md5').update(`${normQ}::${normOpts}`).digest('hex');
}

/**
 * Endpoint to generate a batch of 10 adaptive questions via Gemini.
 * Saves unique generated questions to the database for reuse and grading.
 */
export const generateAIQuestions = async (req, res) => {
  const { category, difficulty } = req.params;
  const email = req.query.email || 'guest@quizmaster.com';

  console.log(`🤖 Request to generate AI questions for Category: ${category}, Difficulty: ${difficulty}`);

  try {
    const prompt = `You are an expert ${category} quiz creator. Your mission: Generate exactly 10 completely UNIQUE and DIFFERENT multiple-choice questions for difficulty level "${difficulty}".

📋 STRICT REQUIREMENTS:
1. Focus on standard concepts, best practices, and real-world scenarios.
2. All 4 options must be plausible and test real understanding.
3. The "correctAnswer" MUST be EXACTLY one of the options (an exact string match).
4. Each option should be 3-15 words long.
5. Provide a brief "explanation" for why the correct answer is right.
6. The "topic" field should describe the specific concept tested (e.g., "flexbox", "selectors", "async/await").

⚡ OUTPUT FORMAT (ONLY return a valid JSON array, no markdown, no backticks, no wrap text):
[
  {
    "question": "A clear, specific question?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswer": "Option A",
    "topic": "Topic Name",
    "explanation": "Brief explanation..."
  }
]
`;

    const rawResponse = await callGeminiAPI(prompt, { temperature: 1.1 });

    // Clean up markdown blocks if any
    let cleanedText = rawResponse.trim()
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```\s*$/i, '')
      .trim();

    const jsonMatch = cleanedText.match(/\[\s*\{[\s\S]*\}\s*\]/);
    if (jsonMatch) {
      cleanedText = jsonMatch[0];
    }

    const questionArray = JSON.parse(cleanedText);
    if (!Array.isArray(questionArray) || questionArray.length === 0) {
      throw new Error('Gemini API response did not yield a valid questions array');
    }

    const savedQuestions = [];

    for (const qData of questionArray) {
      if (!qData.question || !Array.isArray(qData.options) || qData.options.length !== 4 || !qData.correctAnswer) {
        continue;
      }

      const options = qData.options.map(opt => String(opt).trim());
      const correctAnswer = String(qData.correctAnswer).trim();

      // Fix if correctAnswer is not in the options array
      if (!options.includes(correctAnswer)) {
        options[0] = correctAnswer;
      }

      const qHash = createQuestionHash(qData.question, options);

      // Avoid duplication by finding if the question already exists
      const existing = await Question.findOne({ questionHash: qHash });
      if (existing) {
        savedQuestions.push(existing);
        continue;
      }

      const newQuestion = new Question({
        category,
        difficulty,
        topic: qData.topic || 'General',
        question: qData.question,
        options,
        correctAnswer,
        explanation: qData.explanation || '',
        isAiGenerated: true,
        generatedFor: email,
        questionHash: qHash
      });

      await newQuestion.save();
      savedQuestions.push(newQuestion);
    }

    // Safeguard check
    if (savedQuestions.length < 3) {
      throw new Error('Too few valid questions were successfully parsed');
    }

    res.json(savedQuestions);

  } catch (error) {
    console.error('❌ Error in generateAIQuestions (will fall back to seed questions):', error.message);
    
    // Database Fallback
    try {
      const backupQuestions = await Question.find({ category, difficulty })
        .limit(10)
        .lean();
      
      if (backupQuestions.length > 0) {
        console.log('📚 Fallback: Loading questions from static DB pool');
        return res.json(backupQuestions.sort(() => Math.random() - 0.5));
      }

      // Broad Fallback
      const genericBackup = await Question.find({ category })
        .limit(10)
        .lean();

      if (genericBackup.length > 0) {
        console.log('📚 Fallback: Loading category questions regardless of difficulty');
        return res.json(genericBackup.sort(() => Math.random() - 0.5));
      }

      res.status(500).json({ message: 'AI quiz generation failed, and no backup questions exist.' });
    } catch (fallbackError) {
      res.status(500).json({ message: 'Fallback database lookup failed.', error: fallbackError.message });
    }
  }
};
