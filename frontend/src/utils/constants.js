export const API_BASE = import.meta.env.VITE_API_URL || '/api';

export const DIFFICULTIES = ['Beginner', 'Intermediate', 'Advanced'];

export const CATEGORY_FILTERS = [
  'HTML', 'CSS', 'JavaScript', 'React', 'Python', 'Node.js',
  'SQL', 'Git', 'DevOps', 'Java', 'TypeScript', 'MongoDB', 'Docker', 'Linux', 'Data Structures',
];

export const SHOP_ITEMS = [
  { id: 'spinWheel',        name: 'Spin The Wheel',    cost: 20,  description: 'Random rewards: coins, hints, freeze, streak protector.', icon: '🎡' },
  { id: 'streakProtector',  name: 'Streak Protector',  cost: 50,  description: 'Save your streak if you miss a day.', icon: '🛡️' },
  { id: 'hints',            name: 'Hint for Question', cost: 15,  description: 'Eliminate one wrong option during a quiz.', icon: '💡' },
  { id: 'freezeTimer',      name: 'Freeze Timer',      cost: 25,  description: 'Pause the timer for 15 seconds.', icon: '⏸️' },
  { id: 'hintPack',         name: 'Hint Pack',         cost: 60,  description: 'Get 5 hints at once — great value bundle for tough quizzes.', icon: '📦' },
  { id: 'coinMultiplier',   name: 'Coin Multiplier',   cost: 150, description: 'Earn 2× coins on every quiz for the next 24 hours.', icon: '✖️', comingSoon: true },
  { id: 'extraLife',        name: 'Extra Life',        cost: 40,  description: 'Skip one question without it counting as wrong.', icon: '❤️', comingSoon: true },
  { id: 'xpBooster',        name: 'Streak Booster',    cost: 80,  description: 'Count double streak days for the next 3 quiz sessions.', icon: '⚡', comingSoon: true },
];

export const BADGES = [
  'Beginner Master', 'Quiz Champion', 'Top Scorer', '10 Day Streak',
  'First Quiz', 'Perfect Score', 'Speed Demon', 'Category Expert',
];
