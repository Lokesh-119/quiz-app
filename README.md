# Quiz Master Platform

A production-ready, mobile-responsive quiz platform with authentication, gamification, leaderboard, analytics, and a shop system.

## Tech Stack

- **Frontend:** React (Vite), TailwindCSS, Recharts, React Router, Axios
- **Backend:** Node.js, Express.js
- **Database:** MongoDB Atlas
- **Auth:** JWT, bcrypt

## Project Structure

```
QUIZ - MASTER/
├── backend/          # Express API
│   ├── config/       # DB, seed
│   ├── controllers/
│   ├── middlewares/
│   ├── models/
│   └── routes/
├── frontend/         # React (Vite) app
│   └── src/
│       ├── components/
│       ├── hooks/
│       ├── pages/
│       ├── services/
│       └── utils/
└── README.md
```

## Setup

### Backend

1. Navigate to `backend` and install dependencies:
   ```bash
   cd backend && npm install
   ```
2. Copy `.env.example` to `.env` and set:
   - `MONGODB_URI` – MongoDB Atlas connection string
   - `JWT_SECRET` – Secret for JWT signing
   - `FRONTEND_URL` – Frontend origin (e.g. http://localhost:5173)
3. Seed the database with sample questions:
   ```bash
   npm run seed
   ```
4. Start the server:
   ```bash
   npm run dev
   ```
   API runs at `http://localhost:5000`.

### Frontend

1. Navigate to `frontend` and install dependencies:
   ```bash
   cd frontend && npm install
   ```
2. Optional: copy `.env.example` to `.env` and set `VITE_API_URL` if the API is not at `http://localhost:5000` (Vite proxy is set for `/api`).
3. Start the dev server:
   ```bash
   npm run dev
   ```
   App runs at `http://localhost:5173`.

## Features

- **Auth:** Signup, Login, JWT, protected routes
- **Categories:** Search and filter quiz categories; Standard and AI quiz entry (AI is placeholder)
- **Quiz:** Difficulty selection, 10 questions, 10-minute timer, auto-submit, hints and freeze timer (shop items)
- **Result:** Score, correct/wrong pie chart, performance by topic, areas for improvement, recommended resources
- **Leaderboard:** Filters by category, quiz type, time period
- **Dashboard:** Quizzes attempted, coins, streak, best score, badges, performance over time, category performance, recent quizzes
- **Shop:** Spin the wheel, streak protector, hint, freeze timer (coins)
- **Gamification:** Coins, streaks, badges

## Deployment

- **Frontend:** Build with `npm run build` and deploy the `dist` folder to Vercel/Netlify. Set `VITE_API_URL` to your backend API URL.
- **Backend:** Deploy to Render/Railway. Set `MONGODB_URI`, `JWT_SECRET`, and `FRONTEND_URL` (and `NODE_ENV=production`).
- **Database:** Use MongoDB Atlas and set `MONGODB_URI` in the backend.

## License

MIT
