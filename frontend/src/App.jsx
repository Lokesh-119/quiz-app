import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Categories from './pages/Categories';
import QuizDifficulty from './pages/QuizDifficulty';
import QuizPlay from './pages/QuizPlay';
import AIPlay from './pages/AIPlay';
import QuizResult from './pages/QuizResult';
import Leaderboard from './pages/Leaderboard';
import Dashboard from './pages/Dashboard';
import Shop from './pages/Shop';
import About from './pages/About';
import Contact from './pages/Contact';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="login" element={<Login />} />
        <Route path="signup" element={<Signup />} />
        <Route path="categories" element={<Categories />} />
        <Route path="leaderboard" element={<Leaderboard />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />

        <Route path="quiz/:category/standard" element={<QuizDifficulty />} />
        <Route path="quiz/:category/ai" element={<QuizDifficulty />} />
        <Route path="quiz/:category/standard/play" element={<QuizPlay />} />
        <Route path="quiz/:category/ai/play" element={<AIPlay />} />

        <Route path="result" element={<QuizResult />} />

        <Route path="dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="shop" element={<ProtectedRoute><Shop /></ProtectedRoute>} />
      </Route>
    </Routes>
  );
}

export default App;
