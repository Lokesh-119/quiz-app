import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 mt-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="font-semibold text-white mb-4">Quiz Master</h3>
            <p className="text-gray-400 leading-relaxed">
              The premier platform for educational quizzes and knowledge challenges.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-white mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li><Link to="/" className="hover:text-white transition">Home</Link></li>
              <li><Link to="/categories" className="hover:text-white transition">Categories</Link></li>
              <li><Link to="/leaderboard" className="hover:text-white transition">Leaderboard</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-white mb-4">Contact Us</h3>
            <p className="flex items-center gap-2">
              <i className="fas fa-envelope"></i>
              support.quizmaster@gmail.com
            </p>
            <p className="flex items-center gap-2 mt-2">
              <i className="fas fa-phone"></i>
              +91 9025720030
            </p>
            <p className="flex items-center gap-2 mt-2">
              <i className="fas fa-map-marker-alt"></i>
              Tamil Nadu – 638052, India
            </p>
          </div>
        </div>
        <div className="border-t border-gray-700 mt-8 pt-8 text-center text-sm">
          © {new Date().getFullYear()} Quiz Master. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
