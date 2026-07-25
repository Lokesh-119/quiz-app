import mongoose from 'mongoose';

const quizSchema = new mongoose.Schema({
  category: {
    type: String,
    required: true,
  },
  difficulty: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    required: true,
  },
  questions: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Question',
  }],
  timeLimit: {
    type: Number,
    default: 10,
  },
}, {
  timestamps: true,
});

export default mongoose.model('Quiz', quizSchema);
