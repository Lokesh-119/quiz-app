import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const NAV_LINKS = [
  { to: '/',            label: 'Home',        icon: 'fas fa-house' },
  { to: '/categories',  label: 'Categories',  icon: 'fas fa-grid-2' },
  { to: '/leaderboard', label: 'Leaderboard', icon: 'fas fa-trophy' },
];

const AUTH_LINKS = [
  { to: '/dashboard', label: 'Dashboard', icon: 'fas fa-chart-line' },
  { to: '/shop',      label: 'Shop',      icon: 'fas fa-bag-shopping' },
];

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setOpen(false);
  };

  const isActive = (path) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 flex-shrink-0">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #4361ee 0%, #3a0ca3 100%)' }}>
              <i className="fas fa-brain text-white text-sm" />
            </div>
            <span className="font-extrabold text-xl tracking-tight text-gradient">Quiz Master</span>
          </Link>

          {/* Desktop nav links */}
          <div className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all duration-150 ${
                  isActive(link.to)
                    ? 'bg-primary-50 text-primary-600'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <i className={`${link.icon} text-xs`} />
                {link.label}
              </Link>
            ))}
            {isAuthenticated && AUTH_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all duration-150 ${
                  isActive(link.to)
                    ? 'bg-primary-50 text-primary-600'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <i className={`${link.icon} text-xs`} />
                {link.label}
              </Link>
            ))}
          </div>

          {/* Desktop right side */}
          <div className="hidden lg:flex items-center gap-3">
            {isAuthenticated ? (
              <>
                {/* Coins */}
                <div className="flex items-center gap-1.5 bg-amber-50 border border-amber-100 px-3 py-1.5 rounded-xl">
                  <i className="fas fa-coins text-amber-500 text-xs" />
                  <span className="text-amber-700 font-bold text-sm">{user?.coins ?? 0}</span>
                </div>
                {/* Streak */}
                <div className="flex items-center gap-1.5 bg-orange-50 border border-orange-100 px-3 py-1.5 rounded-xl">
                  <i className="fas fa-fire text-orange-500 text-xs" />
                  <span className="text-orange-700 font-bold text-sm">{user?.streak ?? 0}</span>
                </div>
                {/* User + logout */}
                <div className="flex items-center gap-2 pl-1 border-l border-gray-100">
                  <Link to="/dashboard" className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0 hover:opacity-80 transition-opacity overflow-hidden"
                    style={{ background: 'linear-gradient(135deg,#4361ee,#3a0ca3)' }}>
                    {user?.avatar
                      ? <img src={user.avatar} alt="avatar" className="w-full h-full object-cover" />
                      : (user?.name || 'U').charAt(0).toUpperCase()
                    }
                  </Link>
                  <span className="text-sm text-gray-700 font-medium max-w-[100px] truncate">{user?.name}</span>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-semibold text-gray-500 hover:text-red-600 hover:bg-red-50 transition-all border border-gray-200 hover:border-red-200"
                  >
                    <i className="fas fa-sign-out-alt text-xs" /> Logout
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-all"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-white transition-all hover:opacity-90 active:scale-95 shadow-sm"
                  style={{ background: 'linear-gradient(135deg,#4361ee,#3a0ca3)' }}
                >
                  <i className="fas fa-user-plus text-xs" /> Sign Up Free
                </Link>
              </>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            type="button"
            className="lg:hidden p-2 rounded-xl text-gray-600 hover:bg-gray-100 transition-colors"
            onClick={() => setOpen((o) => !o)}
            aria-label="Toggle menu"
          >
            <i className={`fas ${open ? 'fa-xmark' : 'fa-bars'} text-lg`} />
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="lg:hidden border-t border-gray-100 bg-white animate-fade-in">
          <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  isActive(link.to)
                    ? 'bg-primary-50 text-primary-600'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <i className={`${link.icon} w-4 text-center`} />
                {link.label}
              </Link>
            ))}
            {isAuthenticated && AUTH_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  isActive(link.to)
                    ? 'bg-primary-50 text-primary-600'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <i className={`${link.icon} w-4 text-center`} />
                {link.label}
              </Link>
            ))}

            <div className="border-t border-gray-100 mt-2 pt-3">
              {isAuthenticated ? (
                <>
                  <div className="flex items-center gap-3 px-4 py-2 mb-2">
                    <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold"
                      style={{ background: 'linear-gradient(135deg,#4361ee,#3a0ca3)' }}>
                      {(user?.name || 'U').charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-900">{user?.name}</p>
                      <div className="flex items-center gap-3 mt-0.5">
                        <span className="text-xs text-amber-600 font-semibold flex items-center gap-1">
                          <i className="fas fa-coins text-[10px]" /> {user?.coins ?? 0} coins
                        </span>
                        <span className="text-xs text-orange-500 font-semibold flex items-center gap-1">
                          <i className="fas fa-fire text-[10px]" /> {user?.streak ?? 0} streak
                        </span>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50 transition-all"
                  >
                    <i className="fas fa-sign-out-alt w-4 text-center" /> Logout
                  </button>
                </>
              ) : (
                <div className="flex gap-2 px-2">
                  <Link
                    to="/login"
                    onClick={() => setOpen(false)}
                    className="flex-1 text-center py-2.5 rounded-xl text-sm font-semibold text-gray-700 border border-gray-200 hover:bg-gray-50 transition-all"
                  >
                    Login
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setOpen(false)}
                    className="flex-1 text-center py-2.5 rounded-xl text-sm font-bold text-white transition-all"
                    style={{ background: 'linear-gradient(135deg,#4361ee,#3a0ca3)' }}
                  >
                    Sign Up Free
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
