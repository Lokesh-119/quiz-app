import mongoose from 'mongoose';

const leaderboardSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  userName: {
    type: String,
    required: true,
  },
  category: {
    type: String,
    required: true,
  },
  score: {
    type: Number,
    required: true,
  },
  totalQuestions: {
    type: Number,
    required: true,
  },
  quizType: {
    type: String,
    enum: ['standard', 'ai'],
    default: 'standard',
  },
  difficulty: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    required: true,
  },
  date: {
    type: Date,
    default: Date.now,
  },
});

leaderboardSchema.index({ category: 1, score: -1, date: -1 });
leaderboardSchema.index({ userId: 1, date: -1 });

export default mongoose.model('Leaderboard', leaderboardSchema);
