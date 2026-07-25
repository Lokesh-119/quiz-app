import User from '../models/User.js';
import Leaderboard from '../models/Leaderboard.js';

const COINS_QUIZ = 10;
const COINS_PER_CORRECT = 2;
const COINS_DAILY_LOGIN = 5;
const COINS_HIGH_SCORE = 20;

export const getDashboard = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password').lean();
    const totalQuizzes = user.quizHistory?.length || 0;
    const bestScore = user.quizHistory?.length
      ? Math.max(...user.quizHistory.map((q) => (q.totalQuestions ? (q.score / q.totalQuestions) * 100 : 0)))
      : 0;
    const recentQuizzes = (user.quizHistory || []).slice(-10).reverse();
    const categoryPerformance = (user.quizHistory || []).reduce((acc, q) => {
      const key = q.category || 'Other';
      if (!acc[key]) acc[key] = { total: 0, correct: 0 };
      acc[key].total += q.totalQuestions || 0;
      acc[key].correct += q.score || 0;
      return acc;
    }, {});
    res.json({
      user: {
        name: user.name,
        coins: user.coins,
        streak: user.streak,
        badges: user.badges,
        featuredBadges: user.featuredBadges || [],
        shopItems: user.shopItems,
        avatar: user.avatar || null,
        bio: user.bio || '',
      },
      totalQuizzesAttempted: totalQuizzes,
      totalCoinsEarned: user.coins,
      currentStreak: user.streak,
      bestScore: Math.round(bestScore),
      badgesEarned: user.badges || [],
      recentQuizzes,
      categoryPerformance: Object.entries(categoryPerformance).map(([name, data]) => ({
        name,
        percentage: data.total ? Math.round((data.correct / data.total) * 100) : 0,
      })),
      quizPerformanceOverTime: (user.quizHistory || []).slice(-30).reverse().map((q) => ({
        date: q.date,
        score: q.totalQuestions ? Math.round((q.score / q.totalQuestions) * 100) : 0,
      })),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const recordQuizResult = async (req, res) => {
  try {
    const userId = req.user.id;
    const { category, score, totalQuestions, difficulty, quizType } = req.body;
    const user = await User.findById(userId);
    let coinsEarned = COINS_QUIZ + score * COINS_PER_CORRECT;
    if (totalQuestions && score === totalQuestions) coinsEarned += COINS_HIGH_SCORE;

    const newBadges = [...(user.badges || [])];
    const history = user.quizHistory || [];

    // Helper: add badge if not already earned
    const earn = (badge) => { if (!newBadges.includes(badge)) newBadges.push(badge); };

    // 1. First Quiz — complete any quiz
    earn('First Quiz');

    // 2. Perfect Score — 100% on any quiz (min 5 questions)
    if (score === totalQuestions && totalQuestions >= 5) earn('Perfect Score');

    // 3. 10 Day Streak
    if (user.streak >= 10) earn('10 Day Streak');

    // 4. Quiz Champion — 10 quizzes total (including this one)
    if (history.length + 1 >= 10) earn('Quiz Champion');

    // 5. Beginner Master — 5 Beginner quizzes (including this one)
    const beginnerCount = history.filter((q) => q.difficulty === 'Beginner').length + (difficulty === 'Beginner' ? 1 : 0);
    if (beginnerCount >= 5) earn('Beginner Master');

    // 6. Top Scorer — score ≥ 80% on 5 quizzes (including this one)
    const highScoreCount = history.filter((q) => q.totalQuestions && (q.score / q.totalQuestions) >= 0.8).length
      + (totalQuestions && (score / totalQuestions) >= 0.8 ? 1 : 0);
    if (highScoreCount >= 5) earn('Top Scorer');

    // 7. Speed Demon — perfect score on an Advanced quiz
    if (difficulty === 'Advanced' && score === totalQuestions && totalQuestions >= 5) earn('Speed Demon');

    // 8. Category Expert — quizzes in 5+ different categories (including this one)
    const allCategories = new Set([...history.map((q) => q.category).filter(Boolean), category]);
    if (allCategories.size >= 5) earn('Category Expert');

    await User.findByIdAndUpdate(userId, {
      $inc: { coins: coinsEarned },
      $push: {
        quizHistory: {
          $each: [{ category, score, totalQuestions, difficulty, quizType: quizType || 'standard' }],
          $position: 0,
        },
      },
      $set: { badges: newBadges },
    });

    await Leaderboard.create({
      userId,
      userName: user.name,
      category,
      score,
      totalQuestions,
      difficulty,
      quizType: quizType || 'standard',
    });

    res.json({ coinsEarned, newCoins: (user.coins || 0) + coinsEarned, badges: newBadges });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const purchaseItem = async (req, res) => {
  try {
    const { item, quantity = 1 } = req.body;
    const prices = {
      streakProtector: 50,
      hints: 15,
      freezeTimer: 25,
      spinWheel: 20,
    };
    const cost = (prices[item] || 0) * quantity;
    if (!cost) return res.status(400).json({ message: 'Invalid item' });
    const user = await User.findById(req.user.id);
    if (user.coins < cost) {
      return res.status(400).json({ message: 'Not enough coins' });
    }
    const update = { $inc: { coins: -cost } };
    if (item === 'streakProtector') update.$inc = { ...update.$inc, 'shopItems.streakProtector': quantity };
    else if (item === 'hints') update.$inc = { ...update.$inc, 'shopItems.hints': quantity };
    else if (item === 'freezeTimer') update.$inc = { ...update.$inc, 'shopItems.freezeTimer': quantity };
    await User.findByIdAndUpdate(req.user.id, update);
    const updated = await User.findById(req.user.id).select('coins shopItems');
    res.json({ message: 'Purchase successful', user: updated });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const useShopItem = async (req, res) => {
  try {
    const { item } = req.body;
    const user = await User.findById(req.user.id);
    const key = `shopItems.${item}`;
    const current = user.shopItems?.[item] || 0;
    if (current < 1) return res.status(400).json({ message: 'No items left' });
    await User.findByIdAndUpdate(req.user.id, { $inc: { [key]: -1 } });
    const updated = await User.findById(req.user.id).select('shopItems');
    res.json({ message: 'Item used', shopItems: updated.shopItems });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const { bio, avatar } = req.body;
    const update = {};
    if (bio !== undefined) {
      if (bio.length > 160) return res.status(400).json({ message: 'Bio cannot exceed 160 characters.' });
      update.bio = bio;
    }
    if (avatar !== undefined) {
      // Accept base64 data URL or null (to remove)
      if (avatar !== null && !avatar.startsWith('data:image/')) {
        return res.status(400).json({ message: 'Invalid image format.' });
      }
      update.avatar = avatar;
    }
    const updated = await User.findByIdAndUpdate(req.user.id, { $set: update }, { new: true }).select('name email coins streak badges featuredBadges shopItems avatar bio');
    res.json({ user: updated });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateFeaturedBadges = async (req, res) => {
  try {
    const { featuredBadges } = req.body;
    if (!Array.isArray(featuredBadges) || featuredBadges.length > 3) {
      return res.status(400).json({ message: 'You can feature up to 3 badges.' });
    }
    const user = await User.findById(req.user.id);
    // Only allow featuring badges the user has actually earned
    const valid = featuredBadges.filter((b) => user.badges.includes(b));
    await User.findByIdAndUpdate(req.user.id, { $set: { featuredBadges: valid } });
    res.json({ featuredBadges: valid });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const spinWheel = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const cost = 20;
    if (user.coins < cost) return res.status(400).json({ message: 'Not enough coins for spin' });
    const rewards = [
      { type: 'coins', value: 10 },
      { type: 'coins', value: 25 },
      { type: 'coins', value: 50 },
      { type: 'hint', value: 1 },
      { type: 'freeze', value: 1 },
      { type: 'streak', value: 1 },
    ];
    const win = rewards[Math.floor(Math.random() * rewards.length)];
    const update = { $inc: { coins: -cost } };
    if (win.type === 'coins') update.$inc.coins = (update.$inc.coins || 0) + win.value;
    else if (win.type === 'hint') update.$inc['shopItems.hints'] = 1;
    else if (win.type === 'freeze') update.$inc['shopItems.freezeTimer'] = 1;
    else if (win.type === 'streak') update.$inc['shopItems.streakProtector'] = 1;
    await User.findByIdAndUpdate(req.user.id, update);
    const updated = await User.findById(req.user.id).select('coins shopItems');
    res.json({ reward: win, user: updated });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
