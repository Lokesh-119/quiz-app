import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [50, 'Name cannot exceed 50 characters'],
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false,
  },
  coins: {
    type: Number,
    default: 100,
  },
  streak: {
    type: Number,
    default: 0,
  },
  lastLoginDate: {
    type: Date,
    default: null,
  },
  badges: [{
    type: String,
    enum: ['Beginner Master', 'Quiz Champion', 'Top Scorer', '10 Day Streak', 'First Quiz', 'Perfect Score', 'Speed Demon', 'Category Expert'],
  }],
  featuredBadges: [{
    type: String,
    enum: ['Beginner Master', 'Quiz Champion', 'Top Scorer', '10 Day Streak', 'First Quiz', 'Perfect Score', 'Speed Demon', 'Category Expert'],
  }],
  avatar: {
    type: String,
    default: null,
  },
  bio: {
    type: String,
    default: '',
    maxlength: [160, 'Bio cannot exceed 160 characters'],
  },
  quizHistory: [{
    quizId: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz' },
    category: String,
    score: Number,
    totalQuestions: Number,
    difficulty: String,
    quizType: { type: String, enum: ['standard', 'ai'], default: 'standard' },
    date: { type: Date, default: Date.now },
  }],
  shopItems: {
    streakProtector: { type: Number, default: 0 },
    hints: { type: Number, default: 0 },
    freezeTimer: { type: Number, default: 0 },
  },
}, {
  timestamps: true,
});

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

export default mongoose.model('User', userSchema);
