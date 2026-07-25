import express from 'express';
import { signup, login, getMe } from '../controllers/authController.js';
import { protect } from '../middlewares/auth.js';
import { validateSignup, validateLogin } from '../middlewares/validate.js';

const router = express.Router();
router.post('/signup', validateSignup, signup);
router.post('/login', validateLogin, login);
router.get('/me', protect, getMe);
export default router;
