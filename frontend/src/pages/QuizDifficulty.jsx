import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DIFFICULTIES } from '../utils/constants';

const DIFFICULTY_CONFIG = {
  Beginner: {
    icon: 'fas fa-seedling',
    label: 'Beginner',
    tagline: 'Perfect for getting started',
    description: 'Fundamental concepts and basic questions to build your foundation with confidence.',
    gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
    lightBg: '#f0fdf4',
    borderColor: '#bbf7d0',
    hoverBorder: '#34d399',
    iconColor: '#059669',
    textColor: '#065f46',
    badgeBg: '#dcfce7',
    badgeText: '#166534',
    stars: 1,
    time: '~10 min',
    questions: '10 Questions',
    coins: 'Up to 50 coins',
    perks: ['No time pressure', 'Core fundamentals', 'Instant feedback'],
  },
  Intermediate: {
    icon: 'fas fa-bolt',
    label: 'Intermediate',
    tagline: 'Level up your skills',
    description: 'Moderate challenges that test your practical understanding and real-world skills.',
    gradient: 'linear-gradient(135deg, #4361ee 0%, #3a0ca3 100%)',
    lightBg: '#eff6ff',
    borderColor: '#bfdbfe',
    hoverBorder: '#60a5fa',
    iconColor: '#4361ee',
    textColor: '#1e3a8a',
    badgeBg: '#dbeafe',
    badgeText: '#1e40af',
    stars: 3,
    time: '~10 min',
    questions: '10 Questions',
    coins: 'Up to 50 coins',
    perks: ['Applied concepts', 'Timed challenge', 'Score tracking'],
    popular: true,
  },
  Advanced: {
    icon: 'fas fa-fire',
    label: 'Advanced',
    tagline: 'Master the craft',
    description: 'Deep, complex questions that challenge even experienced developers to their limits.',
    gradient: 'linear-gradient(135deg, #f97316 0%, #dc2626 100%)',
    lightBg: '#fff7ed',
    borderColor: '#fed7aa',
    hoverBorder: '#fb923c',
    iconColor: '#ea580c',
    textColor: '#7c2d12',
    badgeBg: '#ffedd5',
    badgeText: '#9a3412',
    stars: 5,
    time: '~10 min',
    questions: '10 Questions',
    coins: 'Up to 50 coins',
    perks: ['Expert-level depth', 'Edge cases & traps', 'Leaderboard eligible'],
  },
};

const CATEGORY_ICONS = {
  HTML: { icon: 'fab fa-html5', color: '#e34c26' },
  CSS: { icon: 'fab fa-css3-alt', color: '#264de4' },
  JavaScript: { icon: 'fab fa-js', color: '#f0b90b' },
  React: { icon: 'fab fa-react', color: '#61dafb' },
  Python: { icon: 'fab fa-python', color: '#3776ab' },
  'Node.js': { icon: 'fab fa-node-js', color: '#68a063' },
  SQL: { icon: 'fas fa-database', color: '#00758f' },
  Git: { icon: 'fab fa-git-alt', color: '#f05032' },
  DevOps: { icon: 'fas fa-server', color: '#0db7ed' },
  Java: { icon: 'fab fa-java', color: '#f89820' },
  TypeScript: { icon: 'fas fa-code', color: '#3178c6' },
  MongoDB: { icon: 'fas fa-leaf', color: '#4db33d' },
  Docker: { icon: 'fab fa-docker', color: '#0db7ed' },
  Linux: { icon: 'fab fa-linux', color: '#e8a020' },
  'Data Structures': { icon: 'fas fa-project-diagram', color: '#8b5cf6' },
};

function StarRating({ count }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <i key={i} className={`text-xs ${i < count ? 'fas fa-star text-amber-400' : 'far fa-star text-gray-300'}`} />
      ))}
    </div>
  );
}

export default function QuizDifficulty() {
  const { category, type } = useParams();
  const navigate = useNavigate();
  const [selected, setSelected] = useState(null);
  const [hovered, setHovered] = useState(null);
  const decodedCategory = decodeURIComponent(category || '');
  const isAI = type === 'ai';
  const catMeta = CATEGORY_ICONS[decodedCategory] || { icon: 'fas fa-brain', color: '#4361ee' };

  const handleSelect = (difficulty) => {
    setSelected(difficulty);
    setTimeout(() => {
      if (isAI) {
        navigate(`/quiz/${encodeURIComponent(decodedCategory)}/ai/play?difficulty=${encodeURIComponent(difficulty)}`);
      } else {
        navigate(`/quiz/${encodeURIComponent(decodedCategory)}/standard/play?difficulty=${encodeURIComponent(difficulty)}`);
      }
    }, 300);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Full-width hero banner */}
      <div
        className="w-full relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #4361ee 0%, #3a0ca3 100%)', minHeight: '260px' }}
      >
        {/* Decorative circles */}
        <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full opacity-10 bg-white" />
        <div className="absolute -bottom-20 -left-10 w-72 h-72 rounded-full opacity-10 bg-white" />
        <div className="absolute top-8 right-1/4 w-32 h-32 rounded-full opacity-5 bg-white" />

        <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-10 py-10 flex flex-col sm:flex-row sm:items-center gap-6">
          {/* Left: back + title */}
          <div className="flex-1">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-2 text-white/70 hover:text-white transition-colors mb-5 group text-sm font-medium"
            >
              <span className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center group-hover:bg-white/25 transition-colors">
                <i className="fas fa-arrow-left text-xs" />
              </span>
              Back to Categories
            </button>

            <div className="flex items-center gap-4 mb-3">
              {/* Category icon */}
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg flex-shrink-0"
                style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.25)' }}
              >
                <i className={`${catMeta.icon} text-2xl`} style={{ color: catMeta.color }} />
              </div>
              <div>
                <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
                  {decodedCategory}
                </h1>
                <div className="flex items-center gap-2 mt-1">
                  <span
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold"
                    style={{ background: isAI ? 'rgba(247,37,133,0.25)' : 'rgba(255,255,255,0.2)', color: 'white', border: '1px solid rgba(255,255,255,0.3)' }}
                  >
                    <i className={`fas ${isAI ? 'fa-robot' : 'fa-list-check'} text-[10px]`} />
                    {isAI ? 'AI-Powered Quiz' : 'Standard Quiz'}
                  </span>
                </div>
              </div>
            </div>

            <p className="text-white/70 text-base max-w-lg">
              Select a difficulty level that matches your expertise. Each level is designed to challenge you appropriately.
            </p>
          </div>

          {/* Right: stats strip */}
          <div className="flex sm:flex-col gap-4 sm:gap-3 flex-wrap">
            {[
              { icon: 'fas fa-layer-group', label: '3 Levels', sub: 'to choose from' },
              { icon: 'fas fa-coins', label: 'Earn Coins', sub: 'on completion' },
              { icon: 'fas fa-redo', label: 'Retake', sub: 'anytime' },
            ].map((s, i) => (
              <div key={i} className="flex items-center gap-3 bg-white/10 rounded-xl px-4 py-2.5 backdrop-blur-sm border border-white/15">
                <i className={`${s.icon} text-white/70 text-sm`} />
                <div>
                  <p className="text-white text-sm font-semibold leading-none">{s.label}</p>
                  <p className="text-white/50 text-xs mt-0.5">{s.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main content — full width */}
      <div className="max-w-7xl mx-auto px-6 sm:px-10 py-10">
        <div className="flex flex-col lg:flex-row gap-8">

          {/* LEFT COLUMN — Difficulty cards (takes most space) */}
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              <i className="fas fa-sliders-h text-primary-500" />
              Choose Your Difficulty
            </h2>

            <div className="grid grid-cols-1 gap-5">
              {DIFFICULTIES.map((d) => {
                const cfg = DIFFICULTY_CONFIG[d];
                const isActive = hovered === d || selected === d;

                return (
                  <button
                    key={d}
                    onClick={() => handleSelect(d)}
                    onMouseEnter={() => setHovered(d)}
                    onMouseLeave={() => setHovered(null)}
                    className="w-full text-left rounded-2xl border-2 transition-all duration-200 overflow-hidden group relative focus:outline-none"
                    style={{
                      background: isActive ? cfg.lightBg : '#ffffff',
                      borderColor: isActive ? cfg.hoverBorder : cfg.borderColor,
                      boxShadow: isActive
                        ? `0 8px 30px -4px ${cfg.hoverBorder}55, 0 4px 12px -2px rgba(0,0,0,0.06)`
                        : '0 2px 8px -2px rgba(0,0,0,0.06)',
                      transform: isActive && selected !== d ? 'translateY(-2px)' : selected === d ? 'scale(0.99)' : 'none',
                    }}
                  >
                    {/* Popular badge */}
                    {cfg.popular && (
                      <div className="absolute top-4 right-4 z-10">
                        <span
                          className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold text-white shadow"
                          style={{ background: 'linear-gradient(135deg, #4361ee, #3a0ca3)' }}
                        >
                          <i className="fas fa-crown text-[9px]" /> Most Popular
                        </span>
                      </div>
                    )}

                    {/* Left accent bar */}
                    <div
                      className="absolute left-0 top-0 bottom-0 w-1.5 rounded-l-2xl transition-all duration-200"
                      style={{ background: isActive ? cfg.gradient : 'transparent' }}
                    />

                    <div className="flex items-start gap-5 p-6 pl-8">
                      {/* Icon */}
                      <div
                        className="flex-shrink-0 w-16 h-16 rounded-2xl flex items-center justify-center shadow-md transition-transform duration-200 group-hover:scale-110"
                        style={{ background: cfg.gradient }}
                      >
                        <i className={`${cfg.icon} text-white text-2xl`} />
                      </div>

                      {/* Body */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 flex-wrap mb-1">
                          <span className="text-xl font-bold text-gray-900">{cfg.label}</span>
                          <span
                            className="text-xs font-semibold px-2.5 py-0.5 rounded-full"
                            style={{ background: cfg.badgeBg, color: cfg.badgeText }}
                          >
                            {cfg.tagline}
                          </span>
                          <span
                            className="text-xs font-bold px-2 py-0.5 rounded-full"
                            style={{ background: cfg.badgeBg, color: cfg.textColor }}
                          >
                            {cfg.coins}
                          </span>
                        </div>

                        <p className="text-gray-500 text-sm leading-relaxed mb-4">{cfg.description}</p>

                        {/* Stats row */}
                        <div className="flex items-center gap-5 flex-wrap mb-4">
                          <StarRating count={cfg.stars} />
                          <span className="flex items-center gap-1.5 text-gray-400 text-xs">
                            <i className="fas fa-clock" /> {cfg.time}
                          </span>
                          <span className="flex items-center gap-1.5 text-gray-400 text-xs">
                            <i className="fas fa-question-circle" /> {cfg.questions}
                          </span>
                        </div>

                        {/* Perks */}
                        <div className="flex flex-wrap gap-2">
                          {cfg.perks.map((perk) => (
                            <span
                              key={perk}
                              className="flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-lg"
                              style={{ background: cfg.badgeBg, color: cfg.textColor }}
                            >
                              <i className="fas fa-check text-[9px]" />
                              {perk}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* CTA arrow */}
                      <div
                        className="flex-shrink-0 self-center w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200"
                        style={{
                          background: isActive ? cfg.gradient : '#f3f4f6',
                          transform: isActive ? 'translateX(2px)' : 'none',
                        }}
                      >
                        {selected === d ? (
                          <i className="fas fa-spinner fa-spin text-sm" style={{ color: isActive ? 'white' : '#9ca3af' }} />
                        ) : (
                          <i className="fas fa-arrow-right text-sm" style={{ color: isActive ? 'white' : '#9ca3af' }} />
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* RIGHT COLUMN — Info sidebar */}
          <div className="lg:w-80 xl:w-96 flex-shrink-0 space-y-5">

            {/* Quiz summary card */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
              <div
                className="px-5 py-4 flex items-center gap-3"
                style={{ background: 'linear-gradient(135deg, #4361ee 0%, #3a0ca3 100%)' }}
              >
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                  <i className={`${catMeta.icon} text-lg`} style={{ color: catMeta.color }} />
                </div>
                <div>
                  <p className="text-white font-bold text-base leading-tight">{decodedCategory}</p>
                  <p className="text-white/70 text-xs">{isAI ? 'AI-Powered Quiz' : 'Standard Quiz'}</p>
                </div>
              </div>
              <div className="p-5 space-y-3">
                {[
                  { icon: 'fas fa-list-ul', label: 'Questions', value: '10 per quiz' },
                  { icon: 'fas fa-clock', label: 'Time Limit', value: '10 minutes' },
                  { icon: 'fas fa-redo', label: 'Attempts', value: 'Unlimited' },
                  { icon: 'fas fa-coins', label: 'Max Coins', value: '50 coins' },
                ].map((row) => (
                  <div key={row.label} className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 text-gray-500">
                      <i className={`${row.icon} text-primary-400 w-4 text-center`} />
                      {row.label}
                    </span>
                    <span className="font-semibold text-gray-800">{row.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Difficulty comparison */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-5">
              <h3 className="text-sm font-bold text-gray-700 mb-4 flex items-center gap-2">
                <i className="fas fa-chart-bar text-primary-500" />
                Difficulty Comparison
              </h3>
              <div className="space-y-3">
                {DIFFICULTIES.map((d) => {
                  const cfg = DIFFICULTY_CONFIG[d];
                  const widths = { Beginner: '33%', Intermediate: '66%', Advanced: '100%' };
                  const labels = { Beginner: 'Easy', Intermediate: 'Medium', Advanced: 'Hard' };
                  return (
                    <div key={d}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="font-medium text-gray-600">{d}</span>
                        <span style={{ color: cfg.iconColor }} className="font-semibold">{labels[d]}</span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: widths[d], background: cfg.gradient }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Tips card */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-5">
              <h3 className="text-sm font-bold text-gray-700 mb-4 flex items-center gap-2">
                <i className="fas fa-lightbulb text-amber-400" />
                Quick Tips
              </h3>
              <ul className="space-y-3">
                {[
                  { icon: 'fas fa-seedling', color: '#059669', text: 'New to the topic? Start with Beginner.' },
                  { icon: 'fas fa-bolt', color: '#4361ee', text: 'Have some experience? Go Intermediate.' },
                  { icon: 'fas fa-fire', color: '#ea580c', text: 'Confident? Try Advanced for a real challenge.' },
                  { icon: 'fas fa-coins', color: '#f59e0b', text: 'Earn up to 50 coins — 10 base + 2 per correct answer.' },
                  { icon: 'fas fa-redo', color: '#8b5cf6', text: 'You can always retry with a different level.' },
                ].map((tip, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-xs text-gray-500">
                    <i className={`${tip.icon} mt-0.5 flex-shrink-0`} style={{ color: tip.color }} />
                    {tip.text}
                  </li>
                ))}
              </ul>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
