import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' });

export const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ message: 'Email already registered' });
    }
    const user = await User.create({ name: name.trim(), email: email.toLowerCase(), password });
    const token = generateToken(user._id);
    const today = new Date().toDateString();
    await User.findByIdAndUpdate(user._id, {
      lastLoginDate: new Date(),
      streak: 1,
    });
    res.status(201).json({
      message: 'User created',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        coins: user.coins,
        streak: 1,
        badges: user.badges,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Signup failed' });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    const match = await user.comparePassword(password);
    if (!match) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    const today = new Date().toDateString();
    const lastLogin = user.lastLoginDate ? new Date(user.lastLoginDate).toDateString() : null;
    let newStreak = user.streak || 0;
    if (!lastLogin) {
      newStreak = 1;
    } else if (lastLogin === today) {
      newStreak = user.streak;
    } else {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      if (lastLogin === yesterday.toDateString()) {
        newStreak = (user.streak || 0) + 1;
      } else {
        newStreak = 1;
      }
    }
    await User.findByIdAndUpdate(user._id, {
      lastLoginDate: new Date(),
      streak: newStreak,
    });
    const token = generateToken(user._id);
    const updatedUser = await User.findById(user._id).select('-password');
    res.json({
      message: 'Login successful',
      token,
      user: {
        id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        coins: updatedUser.coins,
        streak: newStreak,
        badges: updatedUser.badges,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Login failed' });
  }
};

export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
