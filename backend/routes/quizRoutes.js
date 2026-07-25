import express from 'express';
import { getCategories, getQuestionsByCategoryAndDifficulty, submitQuiz } from '../controllers/quizController.js';
import { generateAIQuestions } from '../controllers/aiController.js';

const router = express.Router();
router.get('/categories', getCategories);
router.get('/questions/:category/:difficulty', getQuestionsByCategoryAndDifficulty);
router.get('/questions/ai/:category/:difficulty', generateAIQuestions);
router.post('/submit', submitQuiz);
export default router;
