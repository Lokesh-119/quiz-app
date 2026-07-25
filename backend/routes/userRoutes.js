import express from 'express';
import { protect } from '../middlewares/auth.js';
import {
  getDashboard,
  recordQuizResult,
  purchaseItem,
  useShopItem,
  spinWheel,
  updateFeaturedBadges,
  updateProfile,
} from '../controllers/userController.js';

const router = express.Router();
router.use(protect);
router.get('/dashboard', getDashboard);
router.post('/quiz-result', recordQuizResult);
router.post('/shop/purchase', purchaseItem);
router.post('/shop/use', useShopItem);
router.post('/shop/spin', spinWheel);
router.post('/featured-badges', updateFeaturedBadges);
router.post('/profile', updateProfile);
export default router;
