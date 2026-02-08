console.log("🚀 app.js started");

const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const bcrypt = require('bcryptjs');
const { exec } = require('child_process');
const fetch = require('node-fetch');
const app = express();
const port = process.env.PORT || 3001;
require('dotenv').config();

// Global error handlers to surface silent crashes
process.on('uncaughtException', (err) => {
  console.error('❌ Uncaught Exception:', err && err.stack ? err.stack : err);
  process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  console.error('❌ Unhandled Promise Rejection:', reason);
  process.exit(1);
});

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

mongoose.connect('mongodb://127.0.0.1:27017/quizDB')
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// ═══════════════════════════════════════════════════════════════
// GEMINI API CONFIGURATION - FIXED & IMPROVED
// ═══════════════════════════════════════════════════════════════

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1/models/gemini-2.0-flash-exp:generateContent';

// Validate API Key on startup
let isGeminiAvailable = false;

function validateGeminiApiKey() {
  console.log('\n🔧 Validating Gemini API Configuration...');
  
  if (!GEMINI_API_KEY) {
    console.error('❌ GEMINI_API_KEY not found in environment variables');
    console.error('   Please add GEMINI_API_KEY=your_key_here to your .env file');
    console.error('   Get a key from: https://aistudio.google.com/app/apikey');
    return false;
  }
  
  if (!GEMINI_API_KEY.startsWith('AIza')) {
    console.error('❌ Invalid GEMINI_API_KEY format');
    console.error('   API key should start with "AIza"');
    console.error('   Current key starts with:', GEMINI_API_KEY.substring(0, 6));
    return false;
  }
  
  console.log('✅ Gemini API Key validated successfully');
  console.log('   Key prefix:', GEMINI_API_KEY.substring(0, 6) + '...');
  console.log('   Model: gemini-2.0-flash-exp');
  return true;
}

isGeminiAvailable = validateGeminiApiKey();

// Enhanced Gemini API call function with better error handling
async function callGeminiAPI(prompt, config = {}) {
  try {
    if (!isGeminiAvailable) {
      throw new Error('Gemini API not available - check API key configuration');
    }

    console.log('🔄 Calling Gemini API...');
    
    const requestBody = {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: Math.min(config.temperature || 1.5, 2.0),  // FIXED: Never exceed 2.0
        topP: config.topP || 0.95,
        topK: config.topK || 60,
        maxOutputTokens: config.maxOutputTokens || 800,
        candidateCount: 1
      }
    };

    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody)
    });

    console.log(`📡 Gemini response status: ${response.status}`);

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`❌ Gemini HTTP error: ${response.status}`, errorText);
      
      // Specific error handling
      if (response.status === 403) {
        console.error('🔑 API Key Error - Please check your GEMINI_API_KEY');
        console.error('   Get a valid key from: https://aistudio.google.com/app/apikey');
      } else if (response.status === 429) {
        console.error('⏱️ Rate limit exceeded - please wait before retrying');
      } else if (response.status === 400) {
        console.error('⚠️ Bad Request - check generationConfig parameters (temperature ≤ 2.0)');
      }
      
      throw new Error(`Gemini API error: ${response.status} - ${errorText}`);
    }

    const result = await response.json();
    
    // Extract text from response
    const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      console.error('❌ No text in Gemini response:', JSON.stringify(result));
      throw new Error('No text returned from Gemini');
    }

    console.log('✅ Gemini API call successful');
    return text;

  } catch (error) {
    console.error(`❌ Gemini API error:`, error.message);
    throw error;
  }
}

// ═══════════════════════════════════════════════════════════════
// SCHEMAS - ADDED difficulty field to Result + inventory to User
// ═══════════════════════════════════════════════════════════════

const resultSchema = new mongoose.Schema({
  username: String,
  email: String,
  category: String,
  score: Number,
  total: Number,
  submittedAt: { type: Date, default: Date.now },
  quizType: { type: String, enum: ['standard', 'ai-powered'], default: 'standard' },
  aiGenerated: { type: Boolean, default: false },
  generationSource: { type: String, enum: ['COHERE_API', 'PYTHON_COHERE', 'INTELLIGENT_FALLBACK', 'MANUAL', 'GEMINI_API'], default: 'MANUAL' },
  questionIds: [String],
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' }
});

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  engagement: {
    streak: {
      current: { type: Number, default: 0 },
      longest: { type: Number, default: 0 },
      lastActiveDate: { type: Date, default: null }
    },
    coins: {
      balance: { type: Number, default: 0 },
      lifetimeEarned: { type: Number, default: 0 },
      lifetimeSpent: { type: Number, default: 0 },
      history: [{
        action: { type: String, required: true },
        amount: { type: Number, required: true },
        createdAt: { type: Date, default: Date.now },
        meta: mongoose.Schema.Types.Mixed
      }]
    }
  },
  inventory: [{
    itemId: Number,
    itemName: String,
    purchasedAt: { type: Date, default: Date.now },
    category: String
  }]
});

const UserPerformanceSchema = new mongoose.Schema({
  email: { type: String, required: true },
  category: { type: String, required: true },
  overallLevel: { type: String, enum: ['beginner', 'intermediate', 'advanced', 'expert'], default: 'beginner' },
  skillMetrics: {
    accuracy: { type: Number, default: 0 },
    speed: { type: Number, default: 0 },
    consistency: { type: Number, default: 0 },
    improvement: { type: Number, default: 0 },
    conceptualUnderstanding: { type: Number, default: 0 }
  },
  detailedProfile: {
    learningStyle: { type: String, enum: ['visual', 'practical', 'theoretical'], default: 'practical' },
    preferredDifficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
    attentionSpan: { type: Number, default: 60 },
    commonMistakes: [String],
    masteredConcepts: [String]
  },
  weakAreas: [String],
  strongAreas: [String],
  questionHistory: [{
    questionId: String,
    topic: String,
    difficulty: String,
    wasCorrect: Boolean,
    timeSpent: Number,
    attempts: Number,
    generatedAt: Date
  }],
  lastAssessment: { type: Date, default: Date.now },
  quizzesTaken: { type: Number, default: 0 },
  totalQuestions: { type: Number, default: 0 },
  correctAnswers: { type: Number, default: 0 }
});

const GeneratedQuestionSchema = new mongoose.Schema({
  category: { type: String, required: true },
  question: { type: String, required: true },
  options: [String],
  correctAnswer: { type: String, required: true },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
  topic: String,
  explanation: String,
  questionHash: { type: String, index: true },
  hasBeenUsed: { type: Boolean, default: false },
  userResponse: {
    wasCorrect: Boolean,
    timeSpent: Number,
    submittedAt: Date
  },
  generatedFor: { type: String },
  createdAt: { type: Date, default: Date.now }
});

const Result = mongoose.model('Result', resultSchema);
const User = mongoose.model('User', userSchema);
const UserPerformance = mongoose.model('UserPerformance', UserPerformanceSchema);
const GeneratedQuestion = mongoose.model('GeneratedQuestion', GeneratedQuestionSchema);

// ═══════════════════════════════════════════════════════════════
// DUPLICATE PREVENTION UTILITIES
// ═══════════════════════════════════════════════════════════════

// Create a content-based hash for duplicate detection
function createQuestionHash(question, options) {
  const questionText = question.toLowerCase().replace(/[^\w\s]/g, '').trim();
  const optionsText = options.map(o => 
    o.toLowerCase().replace(/[^\w\s]/g, '').trim()
  ).sort().join('|');
  
  return `${questionText}::${optionsText}`.substring(0, 200);
}

// Check if question is unique
async function isQuestionUnique(questionText, options, email, askedQuestions) {
  const hash = createQuestionHash(questionText, options);
  
  // Check against previously asked questions in this session
  const normalizedText = questionText.toLowerCase().trim().substring(0, 120);
  const sessionDuplicate = askedQuestions.some(q => 
    q.question.toLowerCase().trim().substring(0, 120) === normalizedText
  );
  
  if (sessionDuplicate) {
    console.warn('⚠️ Duplicate detected: already asked in this session');
    return false;
  }
  
  // Check against database
  const dbDuplicate = await GeneratedQuestion.findOne({
    questionHash: hash,
    generatedFor: email,
    createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } // Last 7 days
  });
  
  if (dbDuplicate) {
    console.warn('⚠️ Duplicate detected: found in database');
    return false;
  }
  
  return true;
}

// ═══════════════════════════════════════════════════════════════
// ROUTES
// ═══════════════════════════════════════════════════════════════

// Serve HTML FIRST
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

// THEN static files
app.use(express.static('public'));

// AI Status endpoint - FIXED
app.get('/api/ai-status', async (req, res) => {
  try {
    res.json({
      success: true,
      geminiAvailable: isGeminiAvailable,
      primaryAI: isGeminiAvailable ? 'Gemini' : 'Fallback',
      status: isGeminiAvailable ? 'operational' : 'fallback',
      apiVersion: 'gemini-2.0-flash-exp',
      hasApiKey: !!GEMINI_API_KEY,
      apiKeyValid: isGeminiAvailable
    });
  } catch (error) {
    console.error('❌ AI status check error:', error);
    res.json({
      success: false,
      geminiAvailable: false,
      primaryAI: 'Fallback',
      status: 'fallback'
    });
  }
});

// ═══════════════════════════════════════════════════════════════
// GENERATE AI QUESTION - COMPLETELY FIXED & ENHANCED
// ═══════════════════════════════════════════════════════════════

app.post('/api/generate-ai-question', async (req, res) => {
  // Validate request body exists
  if (!req.body) {
    console.error('❌ No request body received');
    return res.status(400).json({
      success: false,
      error: 'Request body is required'
    });
  }

  try {
    const {
      category = 'HTML',
      email,
      previousAnswers = [],
      askedQuestions = [],
      questionNumber = 1,
      totalQuestions = 10,
      userProfile = {},
      attemptNumber = 1
    } = req.body;

    console.log(`\n🤖 Generating AI question ${questionNumber}/${totalQuestions} for ${category}`);
    console.log(`   User: ${email} | Attempt: ${attemptNumber}`);
    console.log(`   Previously asked: ${askedQuestions.length} questions`);

    // Check if Gemini is available
    if (!isGeminiAvailable) {
      console.log('⚠️ Gemini unavailable, using fallback');
      return res.json({
        success: true,
        question: generateFallbackQuestion(category, askedQuestions, questionNumber),
        source: 'FALLBACK'
      });
    }

    // ──────────────────────────────────────────────────────────
    // Build comprehensive anti-duplicate prompt
    // ──────────────────────────────────────────────────────────
    
    const askedQuestionsText = askedQuestions.length > 0
      ? askedQuestions.map((q, i) => {
          const preview = q.question.substring(0, 80);
          return `${i + 1}. ${preview}${preview.length < q.question.length ? '...' : ''}`;
        }).join('\n')
      : 'None yet - this is the first question';

    const userLevel = userProfile.currentLevel || 'intermediate';
    const weakAreas = userProfile.weakAreas?.join(', ') || 'none identified';
    const strongAreas = userProfile.strongAreas?.join(', ') || 'none identified';
    
    // Generate unique seed for each request
    const diversitySeed = `${Date.now()}-${Math.random().toString(36).substring(2, 12)}-${attemptNumber}`;

    // HTML topic variety pool
    const topicPool = [
      'HTML semantic elements', 'form elements and attributes', 'table structure',
      'image optimization', 'links and anchors', 'meta tags', 'DOCTYPE declarations',
      'HTML5 APIs', 'accessibility attributes', 'input types', 'data attributes',
      'character encoding', 'document structure', 'multimedia elements',
      'iframe usage', 'HTML entities', 'block vs inline elements'
    ];
    
    const suggestedTopic = topicPool[Math.floor(Math.random() * topicPool.length)];

    const prompt = `You are an expert HTML quiz creator. Your mission: Generate ONE completely UNIQUE and DIFFERENT question.

🚫 CRITICAL - AVOID THESE PREVIOUSLY ASKED QUESTIONS:
${askedQuestionsText}

📋 STRICT REQUIREMENTS:
1. The question MUST be 100% DIFFERENT from all previous questions
2. Use completely different wording, examples, code snippets, and concepts
3. Focus on a fresh topic - consider: ${suggestedTopic}
4. All 4 options must be plausible and test real understanding
5. Include common misconceptions as wrong answers
6. Make it practical and test real-world knowledge

📊 Context:
- Question ${questionNumber} of ${totalQuestions}
- User level: ${userLevel}
- Weak areas: ${weakAreas}
- Strong areas: ${strongAreas}
- Diversity seed: ${diversitySeed}

🎯 Difficulty Guidelines:
- Questions 1-3: Beginner (basic syntax, common tags)
- Questions 4-7: Intermediate (attributes, forms, semantics)
- Questions 8-10: Advanced (best practices, accessibility, HTML5)

⚡ OUTPUT FORMAT (ONLY valid JSON, no markdown, no extra text):
{
  "question": "Clear, specific question about HTML",
  "options": ["Option A", "Option B", "Option C", "Option D"],
  "correctAnswer": "Option A",
  "difficulty": "easy|medium|hard",
  "topic": "Specific HTML topic area",
  "explanation": "Brief explanation why the answer is correct"
}

IMPORTANT:
- correctAnswer MUST be EXACTLY one of the options (exact string match)
- Each option should be 3-15 words long
- Make options similar in length and style
- Question should be clear and unambiguous

Generate now:`;

    console.log('📤 Sending request to Gemini...');
    console.log(`   Prompt length: ${prompt.length} chars | Seed: ${diversitySeed.substring(0, 20)}`);

    // ──────────────────────────────────────────────────────────
    // Call Gemini API with high temperature for variety
    // ──────────────────────────────────────────────────────────
    
    let attempts = 0;
    let questionData = null;
    const maxAttempts = 3;

    while (attempts < maxAttempts && !questionData) {
      attempts++;
      
      try {
        console.log(`   🔄 Generation attempt ${attempts}/${maxAttempts}...`);
        
        const text = await callGeminiAPI(prompt, {
          temperature: 1.5 + (attempts * 0.2), // Increase randomness with each attempt
          topP: 0.95,
          topK: 60,
          maxOutputTokens: 800
        });

        console.log('✅ Received response from Gemini');
        console.log(`   Response length: ${text.length} chars`);

        // Clean up the response
        let cleanedText = text.trim()
          .replace(/^```json\s*/i, '')
          .replace(/^```\s*/i, '')
          .replace(/```\s*$/i, '')
          .trim();

        // Extract JSON if wrapped in extra text
        const jsonMatch = cleanedText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          cleanedText = jsonMatch[0];
        }

        console.log('   Parsing JSON response...');
        
        try {
          questionData = JSON.parse(cleanedText);
        } catch (parseError) {
          console.error('❌ JSON parse error:', parseError.message);
          console.error('   First 200 chars:', cleanedText.substring(0, 200));
          
          if (attempts < maxAttempts) {
            console.log('   🔄 Retrying with new request...');
            await new Promise(resolve => setTimeout(resolve, 1000));
            continue;
          }
          throw new Error('Failed to parse Gemini response as JSON');
        }

        // ──────────────────────────────────────────────────────
        // Validate question structure
        // ──────────────────────────────────────────────────────
        
        if (!questionData.question || typeof questionData.question !== 'string') {
          throw new Error('Invalid question text');
        }

        if (!Array.isArray(questionData.options) || questionData.options.length !== 4) {
          throw new Error('Invalid options array - must have exactly 4 options');
        }

        // Clean and normalize options
        questionData.options = questionData.options.map(opt => 
          String(opt).trim()
        );

        if (!questionData.correctAnswer) {
          throw new Error('Missing correct answer');
        }

        questionData.correctAnswer = String(questionData.correctAnswer).trim();

        // Ensure correct answer is in options
        if (!questionData.options.includes(questionData.correctAnswer)) {
          console.warn('⚠️ Correct answer not in options, fixing...');
          console.warn('   Correct:', questionData.correctAnswer);
          console.warn('   Options:', questionData.options);
          
          // Replace first option with correct answer
          questionData.options[0] = questionData.correctAnswer;
        }

        // ──────────────────────────────────────────────────────
        // Check for duplicates
        // ──────────────────────────────────────────────────────
        
        const isUnique = await isQuestionUnique(
          questionData.question,
          questionData.options,
          email,
          askedQuestions
        );

        if (!isUnique) {
          console.warn(`⚠️ Duplicate detected on attempt ${attempts}`);
          if (attempts < maxAttempts) {
            console.log('   🔄 Generating new question...');
            questionData = null;
            await new Promise(resolve => setTimeout(resolve, 1500));
            continue;
          } else {
            console.warn('   ⚠️ Max attempts reached, accepting question');
          }
        }

        console.log('✅ Question validated successfully');
        
      } catch (attemptError) {
        console.error(`❌ Attempt ${attempts} failed:`, attemptError.message);
        
        if (attempts < maxAttempts) {
          console.log('   🔄 Retrying...');
          await new Promise(resolve => setTimeout(resolve, 2000));
          continue;
        } else {
          throw attemptError;
        }
      }
    }

    if (!questionData) {
      throw new Error('Failed to generate valid question after multiple attempts');
    }

    // ──────────────────────────────────────────────────────────
    // Save to database
    // ──────────────────────────────────────────────────────────
    
    const questionHash = createQuestionHash(questionData.question, questionData.options);
    
    const generatedQuestion = new GeneratedQuestion({
      category,
      question: questionData.question,
      options: questionData.options,
      correctAnswer: questionData.correctAnswer,
      difficulty: questionData.difficulty || userLevel,
      topic: questionData.topic,
      explanation: questionData.explanation,
      questionHash: questionHash,
      generatedFor: email,
      hasBeenUsed: false
    });

    await generatedQuestion.save();

    console.log(`✅ Question ${questionNumber} generated and saved to database`);
    console.log(`   Question: ${questionData.question.substring(0, 60)}...`);
    console.log(`   Topic: ${questionData.topic}`);
    console.log(`   Difficulty: ${questionData.difficulty}`);

    // ──────────────────────────────────────────────────────────
    // Return response
    // ──────────────────────────────────────────────────────────
    
    res.json({
      success: true,
      question: {
        id: generatedQuestion._id.toString(),
        question: questionData.question,
        options: questionData.options,
        correctAnswer: questionData.correctAnswer,
        difficulty: questionData.difficulty,
        topic: questionData.topic,
        explanation: questionData.explanation
      },
      source: 'GEMINI_API',
      questionNumber,
      metadata: {
        attemptsTaken: attempts,
        generatedAt: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('❌ Error in generate-ai-question:', error);
    console.error('   Error details:', error.message);
    
    // Extract variables from request body (in case of error before destructuring)
    const {
      category = 'HTML',
      askedQuestions = [],
      questionNumber = 1
    } = req.body || {};
    
    // Check for specific API errors
    if (error.message.includes('403')) {
      console.error('\n🔑 API KEY ERROR - Action Required:');
      console.error('   1. Get a valid API key from: https://aistudio.google.com/app/apikey');
      console.error('   2. Add to .env file: GEMINI_API_KEY=your_key_here');
      console.error('   3. Restart the server\n');
    }
    
    // Return fallback question on error
    console.log('⚠️ Falling back to backup question system');
    
    res.json({
      success: true,
      question: generateFallbackQuestion(category, askedQuestions, questionNumber),
      source: 'FALLBACK',
      error: error.message
    });
  }
});

// ═══════════════════════════════════════════════════════════════
// FALLBACK QUESTION GENERATOR
// ═══════════════════════════════════════════════════════════════

function generateFallbackQuestion(category, askedQuestions, questionNumber) {
  const normalizedCategory = category.toUpperCase().trim();

  // Question banks for different categories
  const questionBanks = {
    HTML: [
      {
        question: "What does HTML stand for?",
        options: ["Hyper Text Markup Language", "High Tech Modern Language", "Home Tool Markup Language", "Hyperlinks and Text Markup Language"],
        correctAnswer: "Hyper Text Markup Language",
        explanation: "HTML stands for Hyper Text Markup Language, the standard markup language for creating web pages.",
        topic: "HTML Basics",
        difficulty: "easy"
      },
      {
        question: "Which HTML tag is used to create a hyperlink?",
        options: ["<a>", "<link>", "<href>", "<url>"],
        correctAnswer: "<a>",
        explanation: "The <a> (anchor) tag is used to create hyperlinks in HTML.",
        topic: "HTML Elements",
        difficulty: "easy"
      },
      {
        question: "What is the correct HTML element for the largest heading?",
        options: ["<h1>", "<heading>", "<h6>", "<head>"],
        correctAnswer: "<h1>",
        explanation: "The <h1> tag defines the most important/largest heading.",
        topic: "HTML Elements",
        difficulty: "easy"
      },
      {
        question: "Which HTML attribute specifies an alternate text for an image?",
        options: ["alt", "title", "src", "longdesc"],
        correctAnswer: "alt",
        explanation: "The alt attribute provides alternate text for an image if it cannot be displayed.",
        topic: "HTML Attributes",
        difficulty: "easy"
      },
      {
        question: "Which tag is used to create an unordered list?",
        options: ["<ul>", "<ol>", "<list>", "<li>"],
        correctAnswer: "<ul>",
        explanation: "The <ul> tag defines an unordered (bulleted) list.",
        topic: "HTML Elements",
        difficulty: "medium"
      },
      {
        question: "What is the correct HTML for creating a text input field?",
        options: ['<input type="text">', '<textinput>', '<input type="textfield">', '<textfield>'],
        correctAnswer: '<input type="text">',
        explanation: "The <input type=\"text\"> element is used to create a single-line text input field.",
        topic: "HTML Forms",
        difficulty: "easy"
      },
      {
        question: "Which HTML tag is used to define a table?",
        options: ["<table>", "<tab>", "<tbl>", "<tbody>"],
        correctAnswer: "<table>",
        explanation: "The <table> tag is used to create an HTML table.",
        topic: "HTML Tables",
        difficulty: "easy"
      },
      {
        question: "What is the correct HTML for making a checkbox?",
        options: ['<input type="checkbox">', '<checkbox>', '<input type="check">', '<check>'],
        correctAnswer: '<input type="checkbox">',
        explanation: "The <input type=\"checkbox\"> element creates a checkbox.",
        topic: "HTML Forms",
        difficulty: "easy"
      },
      {
        question: "Which HTML element defines the title of a document?",
        options: ["<title>", "<head>", "<meta>", "<header>"],
        correctAnswer: "<title>",
        explanation: "The <title> element defines the title shown in the browser's title bar.",
        topic: "HTML Basics",
        difficulty: "easy"
      },
      {
        question: "What is the correct HTML element for inserting a line break?",
        options: ["<br>", "<lb>", "<break>", "<newline>"],
        correctAnswer: "<br>",
        explanation: "The <br> tag inserts a single line break.",
        topic: "HTML Elements",
        difficulty: "easy"
      },
      {
        question: "Which attribute specifies that an input field must be filled out?",
        options: ["required", "validate", "mandatory", "placeholder"],
        correctAnswer: "required",
        explanation: "The required attribute specifies that an input field must be filled before submission.",
        topic: "HTML Attributes",
        difficulty: "medium"
      },
      {
        question: "What is the purpose of the <meta> tag?",
        options: ["To provide metadata about the HTML document", "To create metadata lists", "To define meta navigation", "To format meta text"],
        correctAnswer: "To provide metadata about the HTML document",
        explanation: "The <meta> tag provides metadata like character set, description, and viewport settings.",
        topic: "HTML Basics",
        difficulty: "medium"
      },
      {
        question: "Which HTML tag defines an internal style sheet?",
        options: ["<style>", "<css>", "<script>", "<styles>"],
        correctAnswer: "<style>",
        explanation: "The <style> tag defines internal CSS styles within an HTML document.",
        topic: "HTML Elements",
        difficulty: "medium"
      },
      {
        question: "What is the correct HTML for creating a dropdown list?",
        options: ["<select>", "<dropdown>", "<list>", "<input type='dropdown'>"],
        correctAnswer: "<select>",
        explanation: "The <select> element creates a dropdown list in HTML.",
        topic: "HTML Forms",
        difficulty: "medium"
      },
      {
        question: "Which HTML5 element specifies a footer for a document or section?",
        options: ["<footer>", "<bottom>", "<section>", "<end>"],
        correctAnswer: "<footer>",
        explanation: "The <footer> element defines a footer containing copyright info, links, or contact details.",
        topic: "HTML5 Semantic Elements",
        difficulty: "medium"
      },
      {
        question: "What is the correct HTML for embedding an image?",
        options: ["<img src='image.jpg'>", "<image src='image.jpg'>", "<pic src='image.jpg'>", "<src='image.jpg'>"],
        correctAnswer: "<img src='image.jpg'>",
        explanation: "The <img> tag is used to embed images in HTML.",
        topic: "HTML Elements",
        difficulty: "easy"
      },
      {
        question: "Which tag is used to define a navigation menu?",
        options: ["<nav>", "<menu>", "<navigation>", "<links>"],
        correctAnswer: "<nav>",
        explanation: "The <nav> tag defines a set of navigation links.",
        topic: "HTML5 Semantic Elements",
        difficulty: "medium"
      },
      {
        question: "What does the <article> tag represent?",
        options: ["Independent, self-contained content", "A section heading", "A sidebar", "Footer information"],
        correctAnswer: "Independent, self-contained content",
        explanation: "The <article> tag specifies independent, self-contained content like a blog post.",
        topic: "HTML5 Semantic Elements",
        difficulty: "medium"
      },
      {
        question: "Which attribute is used to specify a unique id for an element?",
        options: ["id", "class", "name", "unique"],
        correctAnswer: "id",
        explanation: "The id attribute specifies a unique id for an HTML element.",
        topic: "HTML Attributes",
        difficulty: "easy"
      },
      {
        question: "What is the correct HTML for creating a radio button?",
        options: ['<input type="radio">', '<radio>', '<input type="button">', '<option>'],
        correctAnswer: '<input type="radio">',
        explanation: "The <input type=\"radio\"> element creates a radio button.",
        topic: "HTML Forms",
        difficulty: "easy"
      }
    ],
    CSS: [
      {
        question: "What does CSS stand for?",
        options: ["Cascading Style Sheets", "Computer Style Sheets", "Creative Style Sheets", "Colorful Style Sheets"],
        correctAnswer: "Cascading Style Sheets",
        explanation: "CSS stands for Cascading Style Sheets, which describes how HTML elements are displayed.",
        topic: "CSS Basics",
        difficulty: "easy"
      },
      {
        question: "Which property is used to change the background color?",
        options: ["background-color", "color", "bgcolor", "background"],
        correctAnswer: "background-color",
        explanation: "The background-color property sets the background color of an element.",
        topic: "CSS Colors",
        difficulty: "easy"
      },
      {
        question: "How do you select an element with id 'demo'?",
        options: ["#demo", ".demo", "demo", "*demo"],
        correctAnswer: "#demo",
        explanation: "The # selector is used to select elements with a specific id.",
        topic: "CSS Selectors",
        difficulty: "easy"
      },
      {
        question: "Which property controls the text size?",
        options: ["font-size", "text-size", "font-style", "text-style"],
        correctAnswer: "font-size",
        explanation: "The font-size property sets the size of the text.",
        topic: "CSS Typography",
        difficulty: "easy"
      },
      {
        question: "How do you make text bold?",
        options: ["font-weight: bold;", "font-style: bold;", "text-weight: bold;", "style: bold;"],
        correctAnswer: "font-weight: bold;",
        explanation: "The font-weight property is used to make text bold.",
        topic: "CSS Typography",
        difficulty: "easy"
      },
      {
        question: "Which property adds space around an element?",
        options: ["margin", "padding", "border", "spacing"],
        correctAnswer: "margin",
        explanation: "The margin property adds space outside the border of an element.",
        topic: "CSS Box Model",
        difficulty: "medium"
      },
      {
        question: "How do you center an element horizontally?",
        options: ["margin: auto;", "text-align: center;", "align: center;", "position: center;"],
        correctAnswer: "margin: auto;",
        explanation: "Setting margin to auto centers block elements horizontally.",
        topic: "CSS Layout",
        difficulty: "medium"
      },
      {
        question: "What is the default value of the position property?",
        options: ["static", "relative", "absolute", "fixed"],
        correctAnswer: "static",
        explanation: "The default position value is static, meaning elements are positioned according to the normal flow.",
        topic: "CSS Positioning",
        difficulty: "medium"
      },
      {
        question: "Which property is used to change the font family?",
        options: ["font-family", "font-style", "font-type", "text-font"],
        correctAnswer: "font-family",
        explanation: "The font-family property specifies the font for an element.",
        topic: "CSS Typography",
        difficulty: "easy"
      },
      {
        question: "How do you select all <p> elements inside a <div>?",
        options: ["div p", "div.p", "div > p", "p div"],
        correctAnswer: "div p",
        explanation: "The descendant selector 'div p' selects all <p> elements inside <div> elements.",
        topic: "CSS Selectors",
        difficulty: "medium"
      },
      {
        question: "What does the 'z-index' property do?",
        options: ["Controls the stacking order of elements", "Sets the zoom level", "Defines the index of elements", "Controls vertical alignment"],
        correctAnswer: "Controls the stacking order of elements",
        explanation: "The z-index property specifies the stack order of an element.",
        topic: "CSS Positioning",
        difficulty: "medium"
      },
      {
        question: "Which CSS property is used to create rounded corners?",
        options: ["border-radius", "corner-radius", "border-curve", "round-border"],
        correctAnswer: "border-radius",
        explanation: "The border-radius property is used to create rounded borders.",
        topic: "CSS Borders",
        difficulty: "medium"
      },
      {
        question: "How do you add a shadow to an element?",
        options: ["box-shadow", "shadow", "element-shadow", "text-shadow"],
        correctAnswer: "box-shadow",
        explanation: "The box-shadow property adds shadow effects around an element's frame.",
        topic: "CSS Effects",
        difficulty: "medium"
      },
      {
        question: "What is the purpose of the 'float' property?",
        options: ["To specify how an element should float", "To align text", "To position elements absolutely", "To create flex containers"],
        correctAnswer: "To specify how an element should float",
        explanation: "The float property is used for positioning and formatting content.",
        topic: "CSS Layout",
        difficulty: "medium"
      },
      {
        question: "Which property is used to change the text color?",
        options: ["color", "text-color", "font-color", "foreground-color"],
        correctAnswer: "color",
        explanation: "The color property sets the color of the text.",
        topic: "CSS Colors",
        difficulty: "easy"
      },
      {
        question: "How do you select elements with class 'intro'?",
        options: [".intro", "#intro", "intro", "*intro"],
        correctAnswer: ".intro",
        explanation: "The . selector is used to select elements with a specific class.",
        topic: "CSS Selectors",
        difficulty: "easy"
      },
      {
        question: "What does the 'display: none;' do?",
        options: ["Hides the element", "Makes the element transparent", "Removes the element from the DOM", "Sets display to block"],
        correctAnswer: "Hides the element",
        explanation: "display: none; hides the element and removes it from the layout.",
        topic: "CSS Display",
        difficulty: "medium"
      },
      {
        question: "Which property is used to set the width of an element?",
        options: ["width", "element-width", "size-width", "max-width"],
        correctAnswer: "width",
        explanation: "The width property sets the width of an element.",
        topic: "CSS Dimensions",
        difficulty: "easy"
      },
      {
        question: "What is the default value of the overflow property?",
        options: ["visible", "hidden", "scroll", "auto"],
        correctAnswer: "visible",
        explanation: "The default overflow value is visible, meaning content is not clipped.",
        topic: "CSS Overflow",
        difficulty: "medium"
      },
      {
        question: "How do you make a list horizontal in CSS?",
        options: ["display: inline;", "float: left;", "position: absolute;", "display: block;"],
        correctAnswer: "display: inline;",
        explanation: "Setting list items to display: inline; makes the list horizontal.",
        topic: "CSS Lists",
        difficulty: "medium"
      }
    ],
    JAVASCRIPT: [
      {
        question: "What is JavaScript primarily used for?",
        options: ["To add interactivity to web pages", "To style web pages", "To structure web pages", "To store data"],
        correctAnswer: "To add interactivity to web pages",
        explanation: "JavaScript is a scripting language that enables interactive web pages.",
        topic: "JavaScript Basics",
        difficulty: "easy"
      },
      {
        question: "Which company developed JavaScript?",
        options: ["Netscape", "Microsoft", "Google", "Oracle"],
        correctAnswer: "Netscape",
        explanation: "JavaScript was developed by Netscape in 1995.",
        topic: "JavaScript History",
        difficulty: "easy"
      },
      {
        question: "How do you declare a variable in JavaScript?",
        options: ["var x;", "variable x;", "let x;", "const x;"],
        correctAnswer: "var x;",
        explanation: "Variables can be declared using var, let, or const.",
        topic: "Variables",
        difficulty: "easy"
      },
      {
        question: "What is the difference between == and ===?",
        options: ["=== checks type and value", "== checks type and value", "No difference", "=== is for assignment"],
        correctAnswer: "=== checks type and value",
        explanation: "=== is strict equality, checking both value and type.",
        topic: "Operators",
        difficulty: "medium"
      },
      {
        question: "How do you create a function in JavaScript?",
        options: ["function myFunc() {}", "def myFunc() {}", "func myFunc() {}", "create myFunc() {}"],
        correctAnswer: "function myFunc() {}",
        explanation: "Functions are defined with the function keyword.",
        topic: "Functions",
        difficulty: "easy"
      },
      {
        question: "What is an array in JavaScript?",
        options: ["A special variable that holds multiple values", "A function", "A loop", "An object"],
        correctAnswer: "A special variable that holds multiple values",
        explanation: "Arrays are used to store multiple values in a single variable.",
        topic: "Arrays",
        difficulty: "easy"
      },
      {
        question: "How do you add an element to the end of an array?",
        options: ["array.push()", "array.add()", "array.append()", "array.insert()"],
        correctAnswer: "array.push()",
        explanation: "The push() method adds new items to the end of an array.",
        topic: "Arrays",
        difficulty: "medium"
      },
      {
        question: "What does DOM stand for?",
        options: ["Document Object Model", "Data Object Model", "Document Oriented Model", "Display Object Model"],
        correctAnswer: "Document Object Model",
        explanation: "DOM is a programming interface for web documents.",
        topic: "DOM",
        difficulty: "easy"
      },
      {
        question: "How do you select an element by id in JavaScript?",
        options: ["document.getElementById()", "document.querySelector()", "document.selectId()", "document.findById()"],
        correctAnswer: "document.getElementById()",
        explanation: "getElementById() returns the element with the specified id.",
        topic: "DOM Manipulation",
        difficulty: "easy"
      },
      {
        question: "What is a closure in JavaScript?",
        options: ["A function that has access to its own scope, the outer function's scope, and the global scope", "A loop", "An array method", "A variable"],
        correctAnswer: "A function that has access to its own scope, the outer function's scope, and the global scope",
        explanation: "Closures are functions that remember the environment in which they were created.",
        topic: "Closures",
        difficulty: "hard"
      },
      {
        question: "What does 'this' refer to in JavaScript?",
        options: ["The current object", "The global object", "The function", "The variable"],
        correctAnswer: "The current object",
        explanation: "'this' refers to the object that is executing the current function.",
        topic: "This Keyword",
        difficulty: "medium"
      },
      {
        question: "How do you create an object in JavaScript?",
        options: ["let obj = {};", "object obj = {};", "new Object obj;", "create obj = {};"],
        correctAnswer: "let obj = {};",
        explanation: "Objects can be created using object literals.",
        topic: "Objects",
        difficulty: "easy"
      },
      {
        question: "What is the purpose of 'addEventListener'?",
        options: ["To attach an event handler to an element", "To add a new element", "To listen for variables", "To add styles"],
        correctAnswer: "To attach an event handler to an element",
        explanation: "addEventListener() attaches an event handler without overwriting existing ones.",
        topic: "Events",
        difficulty: "medium"
      },
      {
        question: "What is hoisting in JavaScript?",
        options: ["The default behavior of moving declarations to the top", "A type of error", "A loop", "A function call"],
        correctAnswer: "The default behavior of moving declarations to the top",
        explanation: "Hoisting is JavaScript's default behavior of moving declarations to the top of the current scope.",
        topic: "Hoisting",
        difficulty: "hard"
      },
      {
        question: "How do you check the length of an array?",
        options: ["array.length", "array.size()", "array.count()", "array.len()"],
        correctAnswer: "array.length",
        explanation: "The length property returns the number of elements in an array.",
        topic: "Arrays",
        difficulty: "easy"
      },
      {
        question: "What is the difference between let and var?",
        options: ["let has block scope, var has function scope", "var has block scope, let has function scope", "No difference", "let is for constants"],
        correctAnswer: "let has block scope, var has function scope",
        explanation: "let declarations are block-scoped, while var is function-scoped.",
        topic: "Variables",
        difficulty: "medium"
      },
      {
        question: "What does JSON stand for?",
        options: ["JavaScript Object Notation", "Java Standard Object Notation", "JavaScript Oriented Notation", "JSON Object Notation"],
        correctAnswer: "JavaScript Object Notation",
        explanation: "JSON is a syntax for storing and exchanging data.",
        topic: "JSON",
        difficulty: "easy"
      },
      {
        question: "How do you parse a JSON string?",
        options: ["JSON.parse()", "JSON.stringify()", "parseJSON()", "stringifyJSON()"],
        correctAnswer: "JSON.parse()",
        explanation: "JSON.parse() parses a JSON string and returns a JavaScript object.",
        topic: "JSON",
        difficulty: "medium"
      },
      {
        question: "What is an IIFE?",
        options: ["Immediately Invoked Function Expression", "Inline Invoked Function Expression", "Immediate Inline Function Execution", "Invoked Inline Function Expression"],
        correctAnswer: "Immediately Invoked Function Expression",
        explanation: "An IIFE is a function that is executed immediately after it is created.",
        topic: "Functions",
        difficulty: "hard"
      },
      {
        question: "How do you remove the last element from an array?",
        options: ["array.pop()", "array.shift()", "array.push()", "array.splice()"],
        correctAnswer: "array.pop()",
        explanation: "The pop() method removes the last element from an array.",
        topic: "Arrays",
        difficulty: "medium"
      }
    ]
  };

  // Select the appropriate question bank or fallback to HTML
  const selectedBank = questionBanks[normalizedCategory] || questionBanks.HTML;
  if (!questionBanks[normalizedCategory]) {
    console.warn(`⚠️ No specific fallback questions for ${category}, using HTML questions.`);
  }

  // Filter out already asked questions
  const askedTexts = new Set(
    askedQuestions.map(q => q.question.toLowerCase().trim().substring(0, 80))
  );

  const availableQuestions = selectedBank.filter(q => 
    !askedTexts.has(q.question.toLowerCase().trim().substring(0, 80))
  );

  console.log(`📚 Fallback: ${availableQuestions.length} unused questions available for ${normalizedCategory}`);

  // Select question based on question number for variety
  if (availableQuestions.length > 0) {
    const index = (questionNumber * 7 + Math.floor(Math.random() * 3)) % availableQuestions.length;
    const question = { ...availableQuestions[index] };
    question.id = `fallback_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    
    console.log(`✅ Fallback question selected: ${question.question.substring(0, 50)}...`);
    return question;
  }

  // If all used, pick random
  const randomIndex = Math.floor(Math.random() * selectedBank.length);
  const question = { ...selectedBank[randomIndex] };
  question.id = `fallback_${Date.now()}_${Math.random().toString(36).substring(7)}`;
  
  console.log(`⚠️ All fallback questions used, returning random`);
  return question;
}

// ═══════════════════════════════════════════════════════════════
// SUBMIT QUIZ ENDPOINT - MODIFIED TO SUPPORT BOTH STANDARD & AI QUIZZES
// ═══════════════════════════════════════════════════════════════

app.post('/submit-quiz', async (req, res) => {
  try {
    const { 
      username, 
      email, 
      category, 
      score, 
      total, 
      answers, 
      timeSpent, 
      questionIds,
      quizType,          // ← NEW: expected from frontend
      difficulty         // ← optional: can come from frontend
    } = req.body;

    console.log('📝 Submitting quiz results:', { 
      username, 
      email, 
      category, 
      score, 
      total,
      sentQuizType: quizType || '(not provided)'
    });

    // Determine final quiz type with validation + fallback
    let finalQuizType = 'standard';
    if (quizType) {
      const normalized = quizType.toLowerCase().trim();
      if (normalized === 'ai-powered' || normalized === 'ai') {
        finalQuizType = 'ai-powered';
      }
    }

    // NEW: Calculate quiz difficulty (backend fallback if not sent)
    let quizDifficulty = difficulty || 'medium';

    if (answers && Array.isArray(answers) && answers.length > 0) {
      const difficulties = answers
        .map(a => a.difficulty ? a.difficulty.toLowerCase() : null)
        .filter(d => d && ['easy', 'medium', 'hard', 'beginner', 'intermediate', 'advanced'].includes(d));

      if (difficulties.length > 0) {
        const counts = { easy: 0, medium: 0, hard: 0, beginner: 0, intermediate: 0, advanced: 0 };
        difficulties.forEach(d => counts[d]++);
        const maxCount = Math.max(...Object.values(counts));
        quizDifficulty = Object.keys(counts).find(key => counts[key] === maxCount) || 'medium';
      } else {
        // Fallback: based on score percentage
        const percentage = total > 0 ? (score / total) * 100 : 0;
        if (percentage >= 80) quizDifficulty = 'hard';
        else if (percentage >= 50) quizDifficulty = 'medium';
        else quizDifficulty = 'easy';
      }
    }

    // Save result - NOW uses dynamic quizType
    const result = new Result({
      username,
      email,
      category,
      score,
      total,
      submittedAt: new Date(),
      quizType: finalQuizType,                    // ← FIXED: no longer hardcoded
      aiGenerated: finalQuizType === 'ai-powered',
      generationSource: finalQuizType === 'ai-powered' ? 'GEMINI_API' : 'MANUAL',
      questionIds: questionIds || [],
      difficulty: quizDifficulty
    });

    await result.save();

    // Update user performance
    let performance = await UserPerformance.findOne({ email, category });
    
    if (!performance) {
      performance = new UserPerformance({
        email,
        category,
        overallLevel: 'beginner',
        quizzesTaken: 0,
        totalQuestions: 0,
        correctAnswers: 0
      });
    }

    performance.quizzesTaken += 1;
    performance.totalQuestions += total;
    performance.correctAnswers += score;
    performance.lastAssessment = new Date();

    // Calculate accuracy
    performance.skillMetrics.accuracy = (performance.correctAnswers / performance.totalQuestions) * 100;

    await performance.save();

    // Award coins for quiz completion
    const user = await User.findOne({ email });
    if (user) {
      const coinsEarned = score * 10; // 10 coins per correct answer
      user.engagement.coins.balance += coinsEarned;
      user.engagement.coins.lifetimeEarned += coinsEarned;
      user.engagement.coins.history.push({
        action: `${category} Quiz Completed`,
        amount: coinsEarned,
        createdAt: new Date(),
        meta: { score, total, category }
      });
      await user.save();
    }

    console.log('✅ Quiz results saved successfully with difficulty:', quizDifficulty);
    console.log('   Quiz type saved as:', finalQuizType);

    res.json({
      success: true,
      message: 'Quiz submitted successfully',
      coinsEarned: score * 10
    });

  } catch (error) {
    console.error('❌ Error submitting quiz:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// ═══════════════════════════════════════════════════════════════
// ENGAGEMENT & USER ROUTES + SHOP ROUTES
// ═══════════════════════════════════════════════════════════════

// Engagement summary endpoint
app.get('/api/engagement/summary', async (req, res) => {
  try {
    const { email } = req.query;

    if (!email) {
      return res.status(400).json({ success: false, message: 'Email required' });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.json({
      success: true,
      streak: user.engagement?.streak || { current: 0, longest: 0 },
      coins: user.engagement?.coins || { balance: 0, lifetimeEarned: 0 }
    });

  } catch (error) {
    console.error('❌ Error fetching engagement:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// SIGNUP ROUTE
app.post('/signup', async (req, res) => {
  try {
    const { username, email, password, terms } = req.body;

    console.log('Signup attempt:', { username, email, hasPassword: !!password, terms });

    // Validate required fields
    if (!username || !email || !password) {
      console.log('Missing required fields');
      return res.status(400).json({ 
        success: false, 
        message: 'Username, email, and password are required.' 
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      console.log('Invalid email format');
      return res.status(400).json({ 
        success: false, 
        message: 'Please provide a valid email address.' 
      });
    }

    // Validate password strength (at least 8 characters)
    if (password.length < 8) {
      console.log('Password too short');
      return res.status(400).json({ 
        success: false, 
        message: 'Password must be at least 8 characters long.' 
      });
    }

    // Validate terms acceptance
    if (!terms || terms === 'false' || terms === false) {
      console.log('Terms not accepted');
      return res.status(400).json({ 
        success: false, 
        message: 'You must agree to the Terms of Service and Privacy Policy.' 
      });
    }

    // Check if user already exists (email)
    const existingEmail = await User.findOne({ email });
    if (existingEmail) {
      console.log('Email already registered');
      return res.status(400).json({ 
        success: false, 
        message: 'This email is already registered. Please use a different email or log in.' 
      });
    }

    // Check if username already exists
    const existingUsername = await User.findOne({ username });
    if (existingUsername) {
      console.log('Username already taken');
      return res.status(400).json({ 
        success: false, 
        message: 'This username is already taken. Please choose a different username.' 
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user with engagement structure
    const newUser = new User({
      username,
      email,
      password: hashedPassword,
      engagement: {
        streak: {
          current: 0,
          longest: 0,
          lastActiveDate: null
        },
        coins: {
          balance: 100, // Welcome bonus
          lifetimeEarned: 100,
          lifetimeSpent: 0,
          history: [{
            action: 'Welcome Bonus',
            amount: 100,
            createdAt: new Date(),
            meta: { type: 'signup_bonus' }
          }]
        }
      }
    });

    await newUser.save();
    console.log('✅ User created successfully:', username);

    res.status(201).json({ 
      success: true, 
      message: 'Account created successfully! You can now log in.' 
    });

  } catch (err) {
    console.error('❌ Signup error:', err);
    
    // Handle duplicate key errors
    if (err.code === 11000) {
      const field = Object.keys(err.keyPattern)[0];
      return res.status(400).json({ 
        success: false, 
        message: `This ${field} is already registered. Please use a different ${field}.` 
      });
    }

    res.status(500).json({ 
      success: false, 
      message: 'An error occurred during signup. Please try again.' 
    });
  }
});

// Login route
app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const engagementUpdate = await updateDailyStreakOnLogin(email);

    return res.json({
      success: true,
      message: 'Login successful',
      user: {
        username: user.username,
        email: user.email
      },
      engagement: engagementUpdate
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Helper function to update daily streak
async function updateDailyStreakOnLogin(email) {
  const user = await User.findOne({ email });
  if (!user) return { success: false, error: 'User not found' };

  const today = new Date();
  const lastActiveDate = user.engagement?.streak?.lastActiveDate;

  if (!user.engagement) {
    user.engagement = {
      streak: { current: 0, longest: 0, lastActiveDate: null },
      coins: { balance: 0, lifetimeEarned: 0, lifetimeSpent: 0, history: [] }
    };
  }

  if (lastActiveDate && lastActiveDate.toDateString() === today.toDateString()) {
    return {
      success: true,
      alreadyUpdated: true,
      streak: user.engagement.streak,
      coins: user.engagement.coins
    };
  }

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (lastActiveDate && lastActiveDate.toDateString() === yesterday.toDateString()) {
    user.engagement.streak.current += 1;
  } else {
    user.engagement.streak.current = 1;
  }

  if (user.engagement.streak.current > user.engagement.streak.longest) {
    user.engagement.streak.longest = user.engagement.streak.current;
  }

  user.engagement.streak.lastActiveDate = new Date();

  const dailyLoginCoins = 50;
  user.engagement.coins.balance += dailyLoginCoins;
  user.engagement.coins.lifetimeEarned += dailyLoginCoins;
  user.engagement.coins.history.push({
    action: 'Daily Login',
    amount: dailyLoginCoins,
    createdAt: new Date()
  });

  await user.save();

  return {
    success: true,
    streak: user.engagement.streak,
    coins: user.engagement.coins
  };
}

// 1. Get all categories (used in dropdown)
app.get('/api/categories', async (req, res) => {
  try {
    // You can fetch distinct categories from MongoDB
    const categories = await Result.distinct('category');
    // Or hardcode if preferred
    // const categories = ['HTML', 'CSS', 'JavaScript', 'DevOps', 'SQL', 'Python', 'General Knowledge'];
    res.json(categories.filter(c => c)); // remove null/empty
  } catch (err) {
    res.status(500).json([]);
  }
});

// 2. Leaderboard endpoint with all filters
app.get('/api/leaderboard', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const query = {};

    if (req.query.category && req.query.category !== 'all') {
      query.category = req.query.category;
    }
    if (req.query.difficulty && req.query.difficulty !== 'all') {
      query.difficulty = { $regex: new RegExp(`^${req.query.difficulty}$`, 'i') };
    }
    if (req.query.quizType && req.query.quizType !== 'all') {
      query.quizType = req.query.quizType;
    }
    if (req.query.days) {
      const days = parseInt(req.query.days);
      if (!isNaN(days)) {
        const from = new Date();
        from.setDate(from.getDate() - days);
        query.submittedAt = { $gte: from };
      }
    }

    const total = await Result.countDocuments(query);
    const results = await Result.find(query)
      .sort({ score: -1, submittedAt: -1 })
      .skip(skip)
      .limit(limit)
      .select('username category difficulty score total quizType submittedAt')
      .lean();

    res.json({
      results,
      page,
      totalPages: Math.ceil(total / limit) || 1,
      total
    });
  } catch (err) {
    console.error('Leaderboard error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ═══════════════════════════════════════════════════════════════
// SHOP ENDPOINTS - SPIN WHEEL + PURCHASE
// ═══════════════════════════════════════════════════════════════

app.post('/api/shop/spin-wheel', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ success: false, error: "Email required" });

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ success: false, error: "User not found" });

    const cost = 50;
    if (user.engagement.coins.balance < cost) {
      return res.status(400).json({ success: false, error: "Not enough coins" });
    }

    // Deduct cost
    user.engagement.coins.balance -= cost;
    user.engagement.coins.lifetimeSpent += cost;

    // Random reward (matching your frontend segments)
    const prizes = [25, 75, 150, 300, 500];
    const reward = prizes[Math.floor(Math.random() * prizes.length)];

    user.engagement.coins.balance += reward;
    user.engagement.coins.lifetimeEarned += reward;

    await user.save();

    const prizeNames = ["Small Reward", "Medium Reward", "Big Reward", "Jackpot", "Super Jackpot"];
    const index = prizes.indexOf(reward);

    res.json({
      success: true,
      message: "Spin successful!",
      prize: prizeNames[index],
      reward: reward
    });

  } catch (err) {
    console.error('Spin wheel error:', err);
    res.status(500).json({ success: false, error: "Server error" });
  }
});

app.post('/api/shop/purchase', async (req, res) => {
  try {
    const { email, itemId, itemName, price } = req.body;

    if (!email || itemId === undefined || !itemName || !price) {
      return res.status(400).json({ success: false, error: "Missing required fields" });
    }

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ success: false, error: "User not found" });

    const itemPrice = Number(price);
    if (isNaN(itemPrice) || itemPrice <= 0) {
      return res.status(400).json({ success: false, error: "Invalid price" });
    }

    if (user.engagement.coins.balance < itemPrice) {
      return res.status(400).json({ 
        success: false, 
        error: `Not enough coins (need ${itemPrice}, have ${user.engagement.coins.balance})` 
      });
    }

    // Deduct coins
    user.engagement.coins.balance -= itemPrice;
    user.engagement.coins.lifetimeSpent += itemPrice;

    // Add to inventory (optional - you can expand later)
    if (!user.inventory) user.inventory = [];
    user.inventory.push({
      itemId: Number(itemId),
      itemName,
      purchasedAt: new Date()
    });

    await user.save();

    res.json({
      success: true,
      message: `Purchased ${itemName} successfully!`
    });

  } catch (err) {
    console.error('Purchase error:', err);
    res.status(500).json({ success: false, error: "Server error" });
  }
});

// ═══════════════════════════════════════════════════════════════
// START SERVER
// ═══════════════════════════════════════════════════════════════

const server = app.listen(port, () => {
  console.log('\n═══════════════════════════════════════════════════════════');
  console.log('🚀 Quiz App Server Started Successfully');
  console.log('═══════════════════════════════════════════════════════════');
  console.log(`   📍 Server running at: http://localhost:${port}`);
  console.log(`   🗄️  Database: MongoDB (quizDB)`);
  console.log('');
  console.log('🤖 AI System Status:');
  console.log(`   Gemini API: ${isGeminiAvailable ? '✅ ACTIVE & READY' : '❌ UNAVAILABLE'}`);
  console.log(`   Mode: ${isGeminiAvailable ? '🧠 AI-Powered Questions' : '📚 Fallback Questions'}`);
  console.log(`   Model: gemini-2.0-flash-exp`);
  
  if (!isGeminiAvailable) {
    console.log('');
    console.log('⚠️  Gemini API Not Configured');
    console.log('   To enable AI-powered questions:');
    console.log('   1. Get API key: https://aistudio.google.com/app/apikey');
    console.log('   2. Add to .env: GEMINI_API_KEY=your_key_here');
    console.log('   3. Restart server');
  }
  
  console.log('═══════════════════════════════════════════════════════════\n');
});

// Graceful error logging for common server startup issues
server.on('error', (err) => {
  if (err && err.code === 'EADDRINUSE') {
    console.error(`❌ Port ${port} is already in use.\n   Try one of:\n   - Stop the running process on ${port}\n   - Set a different port: $env:PORT=3002; npm start\n   - Update .env PORT and restart`);
  } else {
    console.error('❌ Server failed to start:', err?.message || err);
  }
  process.exit(1);
});

module.exports = app;