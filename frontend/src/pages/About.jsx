import { Link } from 'react-router-dom';

export default function About() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 sm:py-16">
      <h1 className="text-4xl font-bold text-gray-900 mb-6">About Quiz Master</h1>
      <p className="text-gray-600 mb-6 leading-relaxed">
        Quiz Master is a production-ready, scalable quiz platform designed for learners and developers who want to test their knowledge in programming and web technologies. We offer a wide range of categories from HTML and CSS to React, Node.js, SQL, and DevOps.
      </p>
      <p className="text-gray-600 mb-6 leading-relaxed">
        Our platform combines learning with gamification: earn coins, maintain streaks, unlock badges, and climb the leaderboard. Use the shop to get hints, freeze the timer, or protect your streak. Whether you're a beginner or advanced, there's a quiz for you.
      </p>
      <p className="text-gray-600 mb-8 leading-relaxed">
        Quiz Master is built with a modern tech stack, mobile-responsive design, and is ready for global deployment. We're committed to providing a clean, fast, and secure experience for everyone.
      </p>
      <Link to="/categories" className="btn-primary">Explore Categories</Link>
    </div>
  );
}
