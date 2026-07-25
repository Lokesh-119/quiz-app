import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getDashboard, updateFeaturedBadges, updateProfile } from '../services/userService';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, CartesianGrid,
} from 'recharts';

const PIE_COLORS = ['#4361ee', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#0ea5e9', '#f97316'];

const BADGE_ICONS = {
  'First Quiz':       { icon: 'fas fa-play-circle',    color: 'text-blue-500',   bg: 'bg-blue-50' },
  'Perfect Score':    { icon: 'fas fa-star',            color: 'text-amber-500',  bg: 'bg-amber-50' },
  'Quiz Champion':    { icon: 'fas fa-trophy',          color: 'text-yellow-500', bg: 'bg-yellow-50' },
  'Top Scorer':       { icon: 'fas fa-crown',           color: 'text-orange-500', bg: 'bg-orange-50' },
  '10 Day Streak':    { icon: 'fas fa-fire',            color: 'text-red-500',    bg: 'bg-red-50' },
  'Speed Demon':      { icon: 'fas fa-bolt',            color: 'text-purple-500', bg: 'bg-purple-50' },
  'Beginner Master':  { icon: 'fas fa-seedling',        color: 'text-emerald-500',bg: 'bg-emerald-50' },
  'Category Expert':  { icon: 'fas fa-graduation-cap', color: 'text-indigo-500', bg: 'bg-indigo-50' },
};

const ALL_BADGES = [
  { name: 'First Quiz',      icon: 'fas fa-play-circle',    color: 'text-blue-500',    iconBg: 'bg-blue-100',    bg: 'bg-blue-50',    border: 'border-blue-200',    criteria: 'Complete your first quiz' },
  { name: 'Perfect Score',   icon: 'fas fa-star',           color: 'text-amber-500',   iconBg: 'bg-amber-100',   bg: 'bg-amber-50',   border: 'border-amber-200',   criteria: 'Score 100% on any quiz' },
  { name: 'Quiz Champion',   icon: 'fas fa-trophy',         color: 'text-yellow-600',  iconBg: 'bg-yellow-100',  bg: 'bg-yellow-50',  border: 'border-yellow-200',  criteria: 'Complete 10 quizzes' },
  { name: 'Top Scorer',      icon: 'fas fa-crown',          color: 'text-orange-500',  iconBg: 'bg-orange-100',  bg: 'bg-orange-50',  border: 'border-orange-200',  criteria: 'Score ≥80% on 5 quizzes' },
  { name: '10 Day Streak',   icon: 'fas fa-fire',           color: 'text-red-500',     iconBg: 'bg-red-100',     bg: 'bg-red-50',     border: 'border-red-200',     criteria: 'Maintain a 10-day streak' },
  { name: 'Speed Demon',     icon: 'fas fa-bolt',           color: 'text-purple-500',  iconBg: 'bg-purple-100',  bg: 'bg-purple-50',  border: 'border-purple-200',  criteria: 'Perfect score on Advanced' },
  { name: 'Beginner Master', icon: 'fas fa-seedling',       color: 'text-emerald-500', iconBg: 'bg-emerald-100', bg: 'bg-emerald-50', border: 'border-emerald-200', criteria: 'Complete 5 Beginner quizzes' },
  { name: 'Category Expert', icon: 'fas fa-graduation-cap', color: 'text-indigo-500',  iconBg: 'bg-indigo-100',  bg: 'bg-indigo-50',  border: 'border-indigo-200',  criteria: 'Quiz in 5 different categories' },
];

const DIFFICULTY_CONFIG = {
  Beginner:     { bg: 'bg-emerald-100', text: 'text-emerald-700', dot: 'bg-emerald-400' },
  Intermediate: { bg: 'bg-blue-100',    text: 'text-blue-700',    dot: 'bg-blue-400' },
  Advanced:     { bg: 'bg-orange-100',  text: 'text-orange-700',  dot: 'bg-orange-400' },
};

function StatCard({ icon, label, value, sub, iconBg, iconColor, gradient }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-5 flex items-center gap-4 hover:shadow-card-hover transition-all duration-200">
      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 ${iconBg}`}>
        <i className={`${icon} text-xl ${iconColor}`} />
      </div>
      <div className="min-w-0">
        <p className="text-gray-500 text-xs font-semibold uppercase tracking-wide mb-0.5">{label}</p>
        <p className="text-2xl font-extrabold text-gray-900 leading-none">{value}</p>
        {sub && <p className="text-gray-400 text-xs mt-1">{sub}</p>}
      </div>
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-gray-100 rounded-xl shadow-lg px-4 py-3 text-sm">
        <p className="text-gray-500 text-xs mb-1">{label}</p>
        <p className="font-bold text-primary-600">{payload[0].value}% score</p>
      </div>
    );
  }
  return null;
};

const CustomPieTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-gray-100 rounded-xl shadow-lg px-4 py-3 text-sm">
        <p className="font-bold text-gray-800">{payload[0].name}</p>
        <p className="text-primary-600 font-semibold">{payload[0].value}%</p>
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quizFilter, setQuizFilter] = useState({ category: 'All', difficulty: 'All', type: 'All' });
  const [featuredBadges, setFeaturedBadges] = useState([]);
  const [savingBadges, setSavingBadges] = useState(false);
  const [badgeSaved, setBadgeSaved] = useState(false);

  // Profile edit state
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileBio, setProfileBio] = useState('');
  const [profileAvatar, setProfileAvatar] = useState(null);
  const [profilePreview, setProfilePreview] = useState(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    getDashboard()
      .then((d) => {
        setData(d);
        setFeaturedBadges(d?.user?.featuredBadges || []);
        setProfileBio(d?.user?.bio || '');
        setProfileAvatar(d?.user?.avatar || null);
        setProfilePreview(d?.user?.avatar || null);
      })
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { alert('Image must be under 2MB'); return; }
    const reader = new FileReader();
    reader.onload = (ev) => {
      setProfilePreview(ev.target.result);
      setProfileAvatar(ev.target.result);
    };
    reader.readAsDataURL(file);
  };

  const saveProfile = async () => {
    setSavingProfile(true);
    try {
      await updateProfile({ bio: profileBio, avatar: profileAvatar });
      setProfileSaved(true);
      setShowProfileModal(false);
      // Update local data
      setData((d) => d ? { ...d, user: { ...d.user, bio: profileBio, avatar: profileAvatar } } : d);
      setTimeout(() => setProfileSaved(false), 2500);
    } catch {
      // silent
    } finally {
      setSavingProfile(false);
    }
  };

  const toggleFeatured = (badgeName) => {
    setFeaturedBadges((prev) => {
      if (prev.includes(badgeName)) return prev.filter((b) => b !== badgeName);
      if (prev.length >= 3) return prev; // max 3
      return [...prev, badgeName];
    });
    setBadgeSaved(false);
  };

  const saveFeatured = async () => {
    setSavingBadges(true);
    try {
      await updateFeaturedBadges(featuredBadges);
      setBadgeSaved(true);
      setTimeout(() => setBadgeSaved(false), 2500);
    } catch {
      // silent fail
    } finally {
      setSavingBadges(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent" />
          <p className="text-gray-400 text-sm">Loading your dashboard…</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center">
          <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
            <i className="fas fa-chart-line text-gray-300 text-2xl" />
          </div>
          <p className="text-gray-600 font-medium mb-4">Could not load dashboard.</p>
          <Link to="/" className="btn-primary">Go Home</Link>
        </div>
      </div>
    );
  }

  const {
    user,
    totalQuizzesAttempted,
    currentStreak,
    bestScore,
    badgesEarned,
    recentQuizzes,
    categoryPerformance,
    quizPerformanceOverTime,
  } = data;

  const pieData = (categoryPerformance || []).map((c, i) => ({
    name: c.name,
    value: c.percentage,
    color: PIE_COLORS[i % PIE_COLORS.length],
  }));

  const lineData = (quizPerformanceOverTime || []).map((d) => ({
    ...d,
    label: new Date(d.date).toLocaleDateString('en', { month: 'short', day: 'numeric' }),
  }));

  const initials = (user?.name || 'U').split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
  const totalCoins = user?.coins ?? 0;

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Hero banner */}
      <div
        className="w-full relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #4361ee 0%, #3a0ca3 100%)' }}
      >
        <div className="absolute -top-16 -right-16 w-72 h-72 rounded-full opacity-10 bg-white pointer-events-none" />
        <div className="absolute -bottom-20 -left-10 w-80 h-80 rounded-full opacity-10 bg-white pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-10 py-10">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            {/* Avatar */}
            <div className="relative flex-shrink-0">
              {profilePreview ? (
                <img
                  src={profilePreview}
                  alt="avatar"
                  className="w-16 h-16 rounded-2xl object-cover shadow-xl border-2 border-white/30"
                />
              ) : (
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-white font-extrabold text-xl flex-shrink-0 shadow-xl"
                  style={{ background: 'rgba(255,255,255,0.2)', border: '2px solid rgba(255,255,255,0.3)' }}>
                  {initials}
                </div>
              )}
              <button
                onClick={() => setShowProfileModal(true)}
                className="absolute -bottom-1.5 -right-1.5 w-6 h-6 rounded-full bg-white flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
                title="Edit profile"
              >
                <i className="fas fa-pen text-primary-600 text-[9px]" />
              </button>
            </div>

            <div className="flex-1">
              <p className="text-white/60 text-sm font-medium mb-0.5">Welcome back,</p>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">{user?.name}</h1>
              {data?.user?.bio && (
                <p className="text-white/55 text-sm mt-1 max-w-md leading-relaxed">{data.user.bio}</p>
              )}
              {!data?.user?.bio && (
                <button
                  onClick={() => setShowProfileModal(true)}
                  className="text-white/40 text-xs mt-1 hover:text-white/70 transition-colors flex items-center gap-1"
                >
                  <i className="fas fa-plus text-[9px]" /> Add a bio
                </button>
              )}
            </div>
            <div className="flex items-center gap-3">
              {profileSaved && (
                <span className="text-emerald-300 text-xs font-semibold flex items-center gap-1">
                  <i className="fas fa-circle-check" /> Saved!
                </span>
              )}
              <button
                onClick={() => setShowProfileModal(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm transition-all hover:opacity-90 active:scale-95 flex-shrink-0 bg-white/15 border border-white/25 text-white hover:bg-white/25"
              >
                <i className="fas fa-pen text-xs" /> Edit Profile
              </button>
              <Link
                to="/categories"
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all hover:opacity-90 active:scale-95 flex-shrink-0"
                style={{ background: 'white', color: '#4361ee' }}
              >
                <i className="fas fa-play text-xs" /> Start a Quiz
              </Link>
            </div>
          </div>

          {/* Quick stats strip */}
          <div className="flex flex-wrap gap-4 mt-8">
            {[
              { icon: 'fas fa-list-check', label: 'Quizzes Done',   value: totalQuizzesAttempted > 0 ? totalQuizzesAttempted : 'None yet' },
              { icon: 'fas fa-coins',      label: 'Total Coins',    value: `🪙 ${totalCoins}` },
              { icon: 'fas fa-fire',       label: 'Day Streak',     value: currentStreak > 0 ? `🔥 ${currentStreak}` : 'No streak yet' },
              { icon: 'fas fa-star',       label: 'Best Score',     value: totalQuizzesAttempted > 0 ? `${bestScore}%` : 'Take a quiz!' },
            ].map((s, i) => (
              <div key={i} className="flex items-center gap-3 bg-white/10 backdrop-blur-sm border border-white/15 rounded-xl px-4 py-3">
                <i className={`${s.icon} text-white/60 text-sm`} />
                <div>
                  <p className="text-white font-bold text-lg leading-none">{s.value}</p>
                  <p className="text-white/50 text-xs mt-0.5">{s.label}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Featured badges strip */}
          {featuredBadges.length > 0 && (
            <div className="flex flex-wrap items-center gap-3 mt-5">
              <span className="text-white/40 text-xs font-semibold uppercase tracking-wide">Featured</span>
              {featuredBadges.map((b) => {
                const cfg = ALL_BADGES.find((x) => x.name === b);
                if (!cfg) return null;
                return (
                  <div key={b} className="flex items-center gap-2 bg-white/15 border border-white/20 rounded-xl px-3 py-1.5">
                    <i className={`${cfg.icon} text-white text-xs`} />
                    <span className="text-white text-xs font-semibold">{b}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 sm:px-10 py-10 space-y-8">

        {/* Stat cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon="fas fa-list-check"  label="Quizzes Attempted" value={totalQuizzesAttempted || 0} sub={totalQuizzesAttempted > 0 ? 'All time' : 'Start your first quiz!'} iconBg="bg-blue-50"   iconColor="text-blue-500" />
          <StatCard icon="fas fa-coins"       label="Coins Earned"      value={totalCoins}                 sub="Spend in shop"                                                     iconBg="bg-amber-50"  iconColor="text-amber-500" />
          <StatCard icon="fas fa-fire"        label="Current Streak"    value={currentStreak > 0 ? `${currentStreak} days` : '—'} sub={currentStreak > 0 ? 'Keep it going!' : 'Complete a quiz daily'} iconBg="bg-orange-50" iconColor="text-orange-500" />
          <StatCard icon="fas fa-trophy"      label="Best Score"        value={totalQuizzesAttempted > 0 ? `${bestScore}%` : '—'} sub={totalQuizzesAttempted > 0 ? 'Personal best' : 'No quizzes yet'} iconBg="bg-purple-50" iconColor="text-purple-500" />
        </div>

        {/* Charts row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Line chart */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Performance Over Time</h2>
                <p className="text-gray-400 text-sm mt-0.5">Your quiz scores across sessions</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center">
                <i className="fas fa-chart-line text-primary-500" />
              </div>
            </div>
            {lineData.length > 0 ? (
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={lineData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                    <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} domain={[0, 100]} />
                    <Tooltip content={<CustomTooltip />} />
                    <Line
                      type="monotone"
                      dataKey="score"
                      stroke="#4361ee"
                      strokeWidth={3}
                      dot={{ r: 5, fill: '#4361ee', strokeWidth: 2, stroke: '#fff' }}
                      activeDot={{ r: 7, fill: '#3a0ca3' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-80 flex flex-col items-center justify-center gap-3 text-center">
                <div className="w-14 h-14 rounded-full bg-gray-50 flex items-center justify-center">
                  <i className="fas fa-chart-line text-gray-300 text-xl" />
                </div>
                <p className="text-gray-500 font-medium text-sm">No data yet</p>
                <p className="text-gray-400 text-xs">Complete quizzes to see your progress graph</p>
                <Link to="/categories" className="text-primary-600 text-xs font-semibold hover:underline mt-1">Start a quiz →</Link>
              </div>
            )}
          </div>

          {/* Pie chart */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Category Performance</h2>
                <p className="text-gray-400 text-sm mt-0.5">Average score per category</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
                <i className="fas fa-chart-pie text-emerald-500" />
              </div>
            </div>
            {pieData.length > 0 ? (
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="45%"
                      outerRadius={110}
                      innerRadius={55}
                      paddingAngle={3}
                    >
                      {pieData.map((e, i) => (
                        <Cell key={i} fill={e.color} stroke="none" />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomPieTooltip />} />
                    <Legend
                      iconType="circle"
                      iconSize={8}
                      formatter={(value) => <span style={{ fontSize: 12, color: '#6b7280' }}>{value}</span>}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-80 flex flex-col items-center justify-center gap-3 text-center">
                <div className="w-14 h-14 rounded-full bg-gray-50 flex items-center justify-center">
                  <i className="fas fa-chart-pie text-gray-300 text-xl" />
                </div>
                <p className="text-gray-500 font-medium text-sm">No category data yet</p>
                <p className="text-gray-400 text-xs">Try quizzes in different categories</p>
              </div>
            )}
          </div>
        </div>

        {/* Badges */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-6">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h2 className="text-lg font-bold text-gray-900">Badges</h2>
              <p className="text-gray-400 text-sm mt-0.5">
                <span className="font-semibold text-gray-700">{badgesEarned.length}</span> of 8 unlocked
              </p>
            </div>
            <div className="flex items-center gap-3">
              {badgeSaved && (
                <span className="text-emerald-600 text-xs font-semibold flex items-center gap-1 animate-fade-in">
                  <i className="fas fa-circle-check" /> Saved!
                </span>
              )}
              {badgesEarned.length > 0 && (
                <button
                  onClick={saveFeatured}
                  disabled={savingBadges}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold text-white transition-all hover:opacity-90 active:scale-95 disabled:opacity-60"
                  style={{ background: 'linear-gradient(135deg,#4361ee,#3a0ca3)' }}
                >
                  {savingBadges
                    ? <><i className="fas fa-spinner fa-spin text-xs" /> Saving…</>
                    : <><i className="fas fa-thumbtack text-xs" /> Save Featured</>}
                </button>
              )}
              <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
                <i className="fas fa-medal text-amber-500" />
              </div>
            </div>
          </div>

          {/* Feature hint */}
          {badgesEarned.length > 0 && (
            <p className="text-xs text-primary-500 bg-primary-50 border border-primary-100 rounded-lg px-3 py-2 mb-5 flex items-center gap-2">
              <i className="fas fa-thumbtack text-[10px]" />
              Click earned badges to feature them on your profile (max 3). Featured badges show in your dashboard header.
            </p>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {ALL_BADGES.map((b) => {
              const earned = badgesEarned.includes(b.name);
              const isFeatured = featuredBadges.includes(b.name);

              return (
                <div
                  key={b.name}
                  onClick={() => earned && toggleFeatured(b.name)}
                  title={b.criteria}
                  className={`relative flex flex-col items-center text-center p-3 rounded-2xl border-2 transition-all duration-200
                    ${earned
                      ? `${b.bg} ${isFeatured ? 'border-primary-400 ring-2 ring-primary-300 ring-offset-1' : b.border} hover:shadow-md hover:-translate-y-0.5 cursor-pointer`
                      : 'bg-gray-50 border-gray-100 opacity-50 cursor-default'
                    }`}
                >
                  {/* Featured pin */}
                  {isFeatured && (
                    <div className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-primary-500 flex items-center justify-center shadow">
                      <i className="fas fa-thumbtack text-white text-[7px]" />
                    </div>
                  )}
                  {/* Lock for unearned */}
                  {!earned && (
                    <div className="absolute top-1.5 right-1.5">
                      <i className="fas fa-lock text-gray-300 text-[10px]" />
                    </div>
                  )}

                  {/* Icon */}
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-2 ${earned ? b.iconBg : 'bg-gray-200'}`}>
                    <i className={`${b.icon} text-base ${earned ? b.color : 'text-gray-400'}`} />
                  </div>

                  <p className={`text-xs font-bold leading-tight ${earned ? 'text-gray-900' : 'text-gray-400'}`}>
                    {b.name}
                  </p>

                  {isFeatured && (
                    <div className="mt-1 text-[10px] text-primary-600 font-semibold">📌 Featured</div>
                  )}
                  {earned && !isFeatured && (
                    <div className="mt-1 text-[10px] text-emerald-600 font-semibold">✓ Earned</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent quizzes */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-lg font-bold text-gray-900">Recent Quizzes</h2>
              <p className="text-gray-400 text-sm mt-0.5">Your last {Math.min(recentQuizzes?.length || 0, 10)} attempts</p>
            </div>
            <Link to="/categories" className="flex items-center gap-1.5 text-primary-600 text-sm font-semibold hover:text-primary-700 transition-colors">
              New Quiz <i className="fas fa-arrow-right text-xs" />
            </Link>
          </div>

          {recentQuizzes?.length > 0 ? (
            <>
              {/* Filter bar */}
              {(() => {
                const allQuizzes = recentQuizzes.slice(0, 10);
                const uniqueCategories = [...new Set(allQuizzes.map((q) => q.category))];
                const uniqueDifficulties = [...new Set(allQuizzes.map((q) => q.difficulty).filter(Boolean))];
                const hasAI = allQuizzes.some((q) => q.quizType === 'ai');

                const filtered = allQuizzes.filter((q) => {
                  if (quizFilter.category !== 'All' && q.category !== quizFilter.category) return false;
                  if (quizFilter.difficulty !== 'All' && q.difficulty !== quizFilter.difficulty) return false;
                  if (quizFilter.type === 'ai' && q.quizType !== 'ai') return false;
                  if (quizFilter.type === 'standard' && q.quizType === 'ai') return false;
                  return true;
                });

                const isFiltered = quizFilter.category !== 'All' || quizFilter.difficulty !== 'All' || quizFilter.type !== 'All';

                return (
                  <>
                    {/* Filter pills row */}
                    <div className="flex flex-wrap gap-2 mb-5 pb-5 border-b border-gray-100">
                      {/* Category filter */}
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide mr-1">Category</span>
                        {['All', ...uniqueCategories].map((cat) => (
                          <button
                            key={cat}
                            onClick={() => setQuizFilter((f) => ({ ...f, category: cat }))}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                              quizFilter.category === cat
                                ? 'bg-primary-500 text-white border-primary-500 shadow-sm'
                                : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300 hover:text-gray-700'
                            }`}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>

                      <div className="w-px bg-gray-200 mx-1 self-stretch hidden sm:block" />

                      {/* Difficulty filter */}
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide mr-1">Difficulty</span>
                        {['All', ...uniqueDifficulties].map((diff) => {
                          const cfg = DIFFICULTY_CONFIG[diff];
                          return (
                            <button
                              key={diff}
                              onClick={() => setQuizFilter((f) => ({ ...f, difficulty: diff }))}
                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                                quizFilter.difficulty === diff
                                  ? diff === 'All'
                                    ? 'bg-primary-500 text-white border-primary-500 shadow-sm'
                                    : `${cfg?.bg} ${cfg?.text} border-transparent shadow-sm`
                                  : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300 hover:text-gray-700'
                              }`}
                            >
                              {diff}
                            </button>
                          );
                        })}
                      </div>

                      {/* Type filter — only show if AI quizzes exist */}
                      {hasAI && (
                        <>
                          <div className="w-px bg-gray-200 mx-1 self-stretch hidden sm:block" />
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide mr-1">Type</span>
                            {[
                              { value: 'All',      label: 'All',      icon: 'fas fa-layer-group' },
                              { value: 'standard', label: 'Standard', icon: 'fas fa-list-check' },
                              { value: 'ai',       label: 'AI',       icon: 'fas fa-robot' },
                            ].map((t) => (
                              <button
                                key={t.value}
                                onClick={() => setQuizFilter((f) => ({ ...f, type: t.value }))}
                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                                  quizFilter.type === t.value
                                    ? 'bg-primary-500 text-white border-primary-500 shadow-sm'
                                    : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300 hover:text-gray-700'
                                }`}
                              >
                                <i className={`${t.icon} text-[10px]`} /> {t.label}
                              </button>
                            ))}
                          </div>
                        </>
                      )}

                      {/* Clear filters */}
                      {isFiltered && (
                        <button
                          onClick={() => setQuizFilter({ category: 'All', difficulty: 'All', type: 'All' })}
                          className="ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-red-500 border border-red-200 bg-red-50 hover:bg-red-100 transition-all"
                        >
                          <i className="fas fa-times text-[10px]" /> Clear
                        </button>
                      )}
                    </div>

                    {/* Results count */}
                    {isFiltered && (
                      <p className="text-xs text-gray-400 mb-3">
                        Showing <span className="font-semibold text-gray-600">{filtered.length}</span> of {allQuizzes.length} quizzes
                      </p>
                    )}

                    {/* Quiz rows */}
                    {filtered.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-10 gap-2 text-center">
                        <i className="fas fa-filter text-gray-200 text-3xl" />
                        <p className="text-gray-500 text-sm font-medium">No quizzes match this filter</p>
                        <button
                          onClick={() => setQuizFilter({ category: 'All', difficulty: 'All', type: 'All' })}
                          className="text-primary-600 text-xs font-semibold hover:underline mt-1"
                        >
                          Clear filters
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {filtered.map((q, i) => {
                          const pct = q.totalQuestions > 0 ? Math.round((q.score / q.totalQuestions) * 100) : 0;
                          const diffCfg = DIFFICULTY_CONFIG[q.difficulty] || DIFFICULTY_CONFIG.Beginner;
                          const scoreColor = pct >= 80 ? 'text-emerald-600' : pct >= 50 ? 'text-blue-600' : 'text-red-500';
                          const barColor   = pct >= 80 ? '#10b981' : pct >= 50 ? '#4361ee' : '#ef4444';

                          return (
                            <div
                              key={i}
                              className="flex items-center gap-4 px-4 py-3.5 rounded-xl hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100"
                            >
                              <span className="w-6 text-center text-xs font-bold text-gray-300 flex-shrink-0">{i + 1}</span>

                              <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                                style={{ background: 'linear-gradient(135deg,#4361ee,#3a0ca3)' }}>
                                <i className="fas fa-brain text-white text-xs" />
                              </div>

                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="font-semibold text-gray-900 text-sm">{q.category}</span>
                                  <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${diffCfg.bg} ${diffCfg.text}`}>
                                    <span className={`w-1.5 h-1.5 rounded-full ${diffCfg.dot}`} />
                                    {q.difficulty}
                                  </span>
                                  {q.quizType === 'ai' && (
                                    <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-purple-100 text-purple-700">
                                      <i className="fas fa-robot text-[9px] mr-1" />AI
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center gap-2 mt-1.5">
                                  <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden max-w-[120px]">
                                    <div className="h-full rounded-full" style={{ width: `${pct}%`, background: barColor }} />
                                  </div>
                                  <span className="text-xs text-gray-400">{q.score}/{q.totalQuestions}</span>
                                </div>
                              </div>

                              <span className={`text-lg font-extrabold flex-shrink-0 ${scoreColor}`}>{pct}%</span>

                              {q.date && (
                                <span className="text-xs text-gray-400 flex-shrink-0 hidden sm:block tabular-nums">
                                  {new Date(q.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </>
                );
              })()}
            </>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 gap-3 text-center">
              <div className="w-14 h-14 rounded-full bg-gray-50 flex items-center justify-center">
                <i className="fas fa-list-check text-gray-300 text-xl" />
              </div>
              <p className="text-gray-500 font-medium text-sm">No quizzes yet</p>
              <Link to="/categories" className="text-primary-600 text-sm font-semibold hover:underline">
                Take your first quiz →
              </Link>
            </div>
          )}
        </div>

      </div>

      {/* Profile Edit Modal */}
      {showProfileModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 animate-slide-up">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-gray-900">Edit Profile</h2>
              <button
                onClick={() => setShowProfileModal(false)}
                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors"
              >
                <i className="fas fa-times text-gray-500 text-sm" />
              </button>
            </div>

            {/* Avatar upload */}
            <div className="flex flex-col items-center mb-6">
              <div className="relative mb-3">
                {profilePreview ? (
                  <img
                    src={profilePreview}
                    alt="avatar preview"
                    className="w-24 h-24 rounded-2xl object-cover border-4 border-gray-100 shadow-lg"
                  />
                ) : (
                  <div
                    className="w-24 h-24 rounded-2xl flex items-center justify-center text-white font-extrabold text-2xl shadow-lg"
                    style={{ background: 'linear-gradient(135deg,#4361ee,#3a0ca3)' }}
                  >
                    {initials}
                  </div>
                )}
                <label
                  htmlFor="avatar-upload"
                  className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-primary-500 flex items-center justify-center cursor-pointer shadow-lg hover:bg-primary-600 transition-colors"
                >
                  <i className="fas fa-camera text-white text-xs" />
                </label>
                <input
                  id="avatar-upload"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarChange}
                />
              </div>
              <p className="text-gray-400 text-xs">Click the camera icon to upload a photo</p>
              <p className="text-gray-300 text-xs">Max 2MB · JPG, PNG, GIF</p>
              {profilePreview && (
                <button
                  onClick={() => { setProfilePreview(null); setProfileAvatar(null); }}
                  className="mt-2 text-red-400 text-xs hover:text-red-600 transition-colors flex items-center gap-1"
                >
                  <i className="fas fa-trash text-[10px]" /> Remove photo
                </button>
              )}
            </div>

            {/* Bio */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Bio
                <span className="ml-2 text-gray-400 font-normal text-xs">({profileBio.length}/160)</span>
              </label>
              <textarea
                value={profileBio}
                onChange={(e) => setProfileBio(e.target.value.slice(0, 160))}
                placeholder="Tell others a bit about yourself…"
                rows={3}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 transition-all resize-none"
              />
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={() => setShowProfileModal(false)}
                className="flex-1 py-2.5 rounded-xl border-2 border-gray-200 text-gray-600 font-semibold text-sm hover:bg-gray-50 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={saveProfile}
                disabled={savingProfile}
                className="flex-1 py-2.5 rounded-xl font-bold text-white text-sm transition-all hover:opacity-90 active:scale-95 disabled:opacity-60 flex items-center justify-center gap-2"
                style={{ background: 'linear-gradient(135deg,#4361ee,#3a0ca3)' }}
              >
                {savingProfile
                  ? <><i className="fas fa-spinner fa-spin text-xs" /> Saving…</>
                  : <><i className="fas fa-check text-xs" /> Save Changes</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
