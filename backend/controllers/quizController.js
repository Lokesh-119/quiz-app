import Question from '../models/Question.js';
import Quiz from '../models/Quiz.js';

const CATEGORIES = [
  'HTML', 'CSS', 'JavaScript', 'React', 'Python', 'Node.js',
  'SQL', 'Git', 'DevOps', 'Java', 'TypeScript', 'MongoDB', 'Docker', 'Linux', 'Data Structures',
];

export const getCategories = async (req, res) => {
  try {
    const { search } = req.query;
    const counts = await Question.aggregate([
      { $match: { category: { $in: CATEGORIES } } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);
    let list = CATEGORIES.map((cat) => ({
      category: cat,
      count: counts.find((c) => c._id === cat)?.count || 0,
    }));
    if (search) {
      const s = search.toLowerCase();
      list = list.filter((c) => c.category.toLowerCase().includes(s));
    }
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getQuestionsByCategoryAndDifficulty = async (req, res) => {
  try {
    const { category, difficulty } = req.params;
    const limit = Math.min(parseInt(req.query.limit) || 10, 20);
    const questions = await Question.find({ category, difficulty })
      .limit(limit)
      .lean();
    const shuffled = questions.sort(() => Math.random() - 0.5);
    res.json(shuffled);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const submitQuiz = async (req, res) => {
  try {
    const { answers } = req.body;
    if (!Array.isArray(answers) || answers.length === 0) {
      return res.status(400).json({ message: 'Answers array required' });
    }
    const ids = answers.map((a) => a.questionId);
    const questions = await Question.find({ _id: { $in: ids } }).lean();
    const keyMap = Object.fromEntries(questions.map((q) => [q._id.toString(), q.correctAnswer]));
    let correct = 0;
    const results = answers.map((a) => {
      const right = keyMap[a.questionId] === a.selectedAnswer;
      if (right) correct++;
      return { questionId: a.questionId, correct: right };
    });
    res.json({ score: correct, total: answers.length, results });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
