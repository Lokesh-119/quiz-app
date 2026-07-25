import express from 'express';
import { getCategories, getQuestionsByCategoryAndDifficulty, submitQuiz } from '../controllers/quizController.js';

const router = express.Router();
router.get('/categories', getCategories);
router.get('/questions/:category/:difficulty', getQuestionsByCategoryAndDifficulty);
router.post('/submit', submitQuiz);
export default router;
