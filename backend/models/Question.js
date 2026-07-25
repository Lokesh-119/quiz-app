import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema({
  question: {
    type: String,
    required: true,
  },
  options: [{
    type: String,
    required: true,
  }],
  correctAnswer: {
    type: String,
    required: true,
  },
  topic: {
    type: String,
    required: true,
  },
  category: {
    type: String,
    required: true,
  },
  difficulty: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    required: true,
  },
  isAiGenerated: {
    type: Boolean,
    default: false,
  },
  generatedFor: {
    type: String,
  },
  questionHash: {
    type: String,
    index: true,
  },
  explanation: {
    type: String,
  },
});

export default mongoose.model('Question', questionSchema);
