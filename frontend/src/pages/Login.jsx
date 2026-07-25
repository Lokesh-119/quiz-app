import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { login } from '../services/authService';
import { useAuth } from '../hooks/useAuth';

const FEATURES = [
  { icon: 'fas fa-brain',      text: '1000+ curated coding questions' },
  { icon: 'fas fa-trophy',     text: 'Compete on the global leaderboard' },
  { icon: 'fas fa-coins',      text: 'Earn coins and unlock power-ups' },
  { icon: 'fas fa-fire',       text: 'Build daily streaks and earn badges' },
];

const TESTIMONIALS = [
  { name: 'Kalanithi M',     org: 'Kongu Engineering College',   text: 'Quiz Master made learning fun. The variety of categories and difficulty levels is impressive.' },
  { name: 'Harish Kannan N', org: 'Kongu Engineering College',   text: 'Best quiz platform for coding practice. The leaderboard keeps me motivated every single day!' },
  { name: 'Aakash',          org: 'KPR Institute of Technology', text: 'Clean UI and smooth experience. I use it daily for quick revision before exams.' },
];

export default function Login() {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw]     = useState(false);
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  const navigate   = useNavigate();
  const location   = useLocation();
  const { updateUser } = useAuth();
  const from = location.state?.from?.pathname || '/';

  const [activeTestimonial, setActiveTestimonial] = useState(0);

  // Auto-rotate testimonials every 3.5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveTestimonial((i) => (i + 1) % TESTIMONIALS.length);
    }, 3500);
    return () => clearInterval(timer);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await login(email, password);
      localStorage.setItem('token', res.token);
      updateUser(res.user);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex" style={{ minHeight: 'calc(100vh - 64px)' }}>

      {/* Left panel — branding */}
      <div
        className="hidden lg:flex flex-col justify-between flex-1 relative overflow-hidden p-12"
        style={{ background: 'linear-gradient(135deg, #4361ee 0%, #3a0ca3 100%)' }}
      >
        {/* Decorative circles */}
        <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-white opacity-[0.06] pointer-events-none" />
        <div className="absolute -bottom-24 -left-16 w-96 h-96 rounded-full bg-white opacity-[0.06] pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-white opacity-[0.03] pointer-events-none" />

        {/* Logo */}
        <div className="relative z-10">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <i className="fas fa-brain text-white text-lg" />
            </div>
            <span className="text-white font-extrabold text-2xl tracking-tight">Quiz Master</span>
          </Link>
        </div>

        {/* Center content */}
        <div className="relative z-10">
          <h2 className="text-4xl font-extrabold text-white leading-tight mb-4">
            Welcome back,<br />
            <span style={{
              background: 'linear-gradient(90deg, #a5b4fc, #f0abfc)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>
              Quiz Master!
            </span>
          </h2>
          <p className="text-white/60 text-base leading-relaxed mb-10 max-w-sm">
            Sign in to continue your learning journey, track your progress, and compete with others.
          </p>

          {/* Feature list */}
          <ul className="space-y-4">
            {FEATURES.map((f, i) => (
              <li key={i} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center flex-shrink-0">
                  <i className={`${f.icon} text-white/80 text-sm`} />
                </div>
                <span className="text-white/70 text-sm">{f.text}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Testimonial carousel */}
        <div className="relative z-10">
          {/* Card */}
          <div className="bg-white/10 border border-white/15 rounded-2xl px-5 py-4 min-h-[110px]">
            {TESTIMONIALS.map((t, i) => {
              const initials = t.name.split(' ').map((n) => n[0]).join('').slice(0, 2);
              return (
                <div
                  key={i}
                  className="transition-all duration-500"
                  style={{ display: activeTestimonial === i ? 'block' : 'none' }}
                >
                  <p className="text-white/75 text-sm italic leading-relaxed mb-3">
                    "{t.text}"
                  </p>
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-white/25 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                      {initials}
                    </div>
                    <div>
                      <p className="text-white text-xs font-semibold">{t.name}</p>
                      <p className="text-white/50 text-xs">{t.org}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Dot indicators removed */}
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12" style={{ background: 'linear-gradient(135deg, #eef2ff 0%, #f5f3ff 100%)' }}>
        <div className="w-full max-w-md">

          {/* Mobile logo */}
          <div className="flex lg:hidden items-center gap-2 mb-8">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg,#4361ee,#3a0ca3)' }}>
              <i className="fas fa-brain text-white text-sm" />
            </div>
            <span className="font-extrabold text-xl text-gray-900 tracking-tight">Quiz Master</span>
          </div>

          {/* Heading */}
          <div className="mb-8">
            <h1 className="text-3xl font-extrabold text-gray-900 mb-2">Sign in</h1>
            <p className="text-gray-500 text-base">
              Don't have an account?{' '}
              <Link to="/signup" className="text-primary-600 font-semibold hover:text-primary-700 transition-colors">
                Create one free
              </Link>
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-center gap-3 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm mb-6 animate-fade-in">
              <i className="fas fa-circle-exclamation flex-shrink-0" />
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Email */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Email address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-3.5 flex items-center pointer-events-none">
                  <i className="fas fa-envelope text-gray-400 text-sm" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-white text-gray-900 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 transition-all"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-semibold text-gray-700">Password</label>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-3.5 flex items-center pointer-events-none">
                  <i className="fas fa-lock text-gray-400 text-sm" />
                </div>
                <input
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full pl-10 pr-11 py-3 rounded-xl border border-gray-200 bg-white text-gray-900 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  className="absolute inset-y-0 right-3.5 flex items-center text-gray-400 hover:text-gray-600 transition-colors"
                  tabIndex={-1}
                >
                  <i className={`fas ${showPw ? 'fa-eye-slash' : 'fa-eye'} text-sm`} />
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl font-bold text-white text-base transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg mt-2"
              style={{ background: 'linear-gradient(135deg, #4361ee 0%, #3a0ca3 100%)' }}
            >
              {loading ? (
                <><i className="fas fa-spinner fa-spin text-sm" /> Signing in…</>
              ) : (
                <><i className="fas fa-arrow-right-to-bracket text-sm" /> Sign In</>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-gray-400 text-xs font-medium">New to Quiz Master?</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          {/* Sign up CTA */}
          <Link
            to="/signup"
            className="w-full py-3.5 rounded-xl font-bold text-gray-700 text-base border-2 border-gray-200 hover:border-gray-300 hover:bg-gray-50 transition-all flex items-center justify-center gap-2"
          >
            <i className="fas fa-user-plus text-sm text-gray-400" /> Create Free Account
          </Link>

          <p className="text-center text-gray-400 text-xs mt-6">
            By signing in, you agree to our{' '}
            <span className="text-gray-500 font-medium">Terms of Service</span> and{' '}
            <span className="text-gray-500 font-medium">Privacy Policy</span>.
          </p>
        </div>
      </div>
    </div>
  );
}
