import Leaderboard from '../models/Leaderboard.js';

export const getLeaderboard = async (req, res) => {
  try {
    const { category, quizType, timePeriod } = req.query;
    let filter = {};
    if (category && category !== 'All Categories') filter.category = category;
    if (quizType && quizType !== 'All Types') filter.quizType = quizType;
    if (timePeriod && timePeriod !== 'All Time') {
      const days = parseInt(timePeriod, 10);
      if (!isNaN(days)) {
        const start = new Date();
        start.setDate(start.getDate() - days);
        filter.date = { $gte: start };
      }
    }
    const entries = await Leaderboard.find(filter)
      .populate('userId', 'name')
      .sort({ score: -1, date: -1 })
      .limit(100)
      .lean();
    const withRank = entries.map((e, i) => ({
      rank: i + 1,
      user: e.userName || e.userId?.name,
      userId: e.userId?._id || e.userId,
      category: e.category,
      score: e.score,
      totalQuestions: e.totalQuestions,
      quizType: e.quizType,
      difficulty: e.difficulty,
      date: e.date,
    }));
    res.json(withRank);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
