import { useState, useEffect } from 'react';
import { getLeaderboard } from '../services/leaderboardService';
import { useAuth } from '../hooks/useAuth';
import { CATEGORY_FILTERS } from '../utils/constants';

const TIMEPERIODS = [
  { value: 'All Time', label: 'All Time', icon: 'fas fa-infinity' },
  { value: '7',        label: 'Last 7 Days', icon: 'fas fa-calendar-week' },
  { value: '30',       label: 'Last 30 Days', icon: 'fas fa-calendar-alt' },
];

const QUIZ_TYPES = [
  { value: 'All Types', label: 'All Types',    icon: 'fas fa-layer-group' },
  { value: 'standard',  label: 'Standard',     icon: 'fas fa-list-check' },
  { value: 'ai',        label: 'AI Powered',   icon: 'fas fa-robot' },
];

const DIFFICULTY_COLORS = {
  Beginner:     { bg: 'bg-emerald-100', text: 'text-emerald-700', dot: 'bg-emerald-400' },
  Intermediate: { bg: 'bg-blue-100',    text: 'text-blue-700',    dot: 'bg-blue-400' },
  Advanced:     { bg: 'bg-orange-100',  text: 'text-orange-700',  dot: 'bg-orange-400' },
};

const RANK_CONFIG = {
  1: { bg: 'from-amber-400 to-yellow-500',   shadow: 'shadow-amber-200',  icon: 'fas fa-crown',  iconColor: 'text-amber-600',  label: '1st', ring: 'ring-amber-400' },
  2: { bg: 'from-slate-300 to-slate-400',    shadow: 'shadow-slate-200',  icon: 'fas fa-medal',  iconColor: 'text-slate-500',  label: '2nd', ring: 'ring-slate-300' },
  3: { bg: 'from-orange-300 to-amber-500',   shadow: 'shadow-orange-200', icon: 'fas fa-award',  iconColor: 'text-orange-600', label: '3rd', ring: 'ring-orange-300' },
};

function Avatar({ name, rank }) {
  const initials = (name || '?').split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
  const cfg = RANK_CONFIG[rank];
  return (
    <div className={`relative flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm text-white
      ${cfg ? `bg-gradient-to-br ${cfg.bg} ring-2 ${cfg.ring} ring-offset-1` : 'bg-gradient-to-br from-primary-500 to-primary-700'}`}>
      {initials}
      {cfg && (
        <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-white flex items-center justify-center shadow">
          <i className={`${cfg.icon} text-[9px] ${cfg.iconColor}`} />
        </span>
      )}
    </div>
  );
}

function RankBadge({ rank }) {
  const cfg = RANK_CONFIG[rank];
  if (cfg) {
    return (
      <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br ${cfg.bg} text-white font-bold text-sm shadow-md ${cfg.shadow}`}>
        {rank}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 text-gray-600 font-semibold text-sm">
      {rank}
    </span>
  );
}

function ScoreBar({ score, total }) {
  const pct = total > 0 ? Math.round((score / total) * 100) : 0;
  const color = pct >= 80 ? '#10b981' : pct >= 50 ? '#4361ee' : '#f97316';
  return (
    <div className="flex items-center gap-2 min-w-[100px]">
      <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, background: color }} />
      </div>
      <span className="text-xs font-semibold text-gray-700 tabular-nums whitespace-nowrap">{score}/{total}</span>
    </div>
  );
}

export default function Leaderboard() {
  const { user } = useAuth();
  const [data, setData]           = useState([]);
  const [category, setCategory]   = useState('All Categories');
  const [quizType, setQuizType]   = useState('All Types');
  const [timePeriod, setTimePeriod] = useState('All Time');
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    setLoading(true);
    getLeaderboard({
      category:   category   === 'All Categories' ? undefined : category,
      quizType:   quizType   === 'All Types'      ? undefined : quizType,
      timePeriod: timePeriod === 'All Time'        ? undefined : timePeriod,
    })
      .then(setData)
      .catch(() => setData([]))
      .finally(() => setLoading(false));
  }, [category, quizType, timePeriod]);

  const top3 = data.slice(0, 3);
  const rest = data.slice(3);

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Hero banner */}
      <div className="w-full relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #4361ee 0%, #3a0ca3 100%)' }}>
        <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full opacity-10 bg-white" />
        <div className="absolute -bottom-20 -left-10 w-72 h-72 rounded-full opacity-10 bg-white" />
        <div className="absolute top-6 left-1/3 w-40 h-40 rounded-full opacity-5 bg-white" />

        <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-10 py-12 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 border border-white/25 text-white/80 text-sm font-medium mb-4">
            <i className="fas fa-trophy text-amber-300 text-xs" />
            Global Rankings
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white mb-3 tracking-tight">Leaderboard</h1>
          <p className="text-white/65 text-lg max-w-xl mx-auto">
            See how you stack up against the best. Compete, improve, and claim your spot at the top.
          </p>

          {/* Quick stats */}
          <div className="flex flex-wrap justify-center gap-6 mt-8">
            {[
              { icon: 'fas fa-users',       label: 'Total Players', value: data.length },
              { icon: 'fas fa-star',         label: 'Top Score',     value: data[0] ? `${data[0].score}/${data[0].totalQuestions}` : '—' },
              { icon: 'fas fa-fire',         label: 'Category',      value: category === 'All Categories' ? 'All' : category },
            ].map((s, i) => (
              <div key={i} className="flex items-center gap-3 bg-white/10 backdrop-blur-sm border border-white/15 rounded-xl px-5 py-3">
                <i className={`${s.icon} text-white/70`} />
                <div className="text-left">
                  <p className="text-white font-bold text-lg leading-none">{s.value}</p>
                  <p className="text-white/50 text-xs mt-0.5">{s.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 sm:px-10 py-10">

        {/* Filters */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-5 mb-8">
          <div className="flex flex-wrap gap-4 items-end">
            {/* Category */}
            <div className="flex-1 min-w-[180px]">
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                <i className="fas fa-tag mr-1 text-primary-400" /> Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-700 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 outline-none transition-all bg-gray-50"
              >
                <option value="All Categories">All Categories</option>
                {CATEGORY_FILTERS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            {/* Quiz Type pills */}
            <div className="flex-1 min-w-[200px]">
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                <i className="fas fa-layer-group mr-1 text-primary-400" /> Quiz Type
              </label>
              <div className="flex gap-2">
                {QUIZ_TYPES.map((t) => (
                  <button
                    key={t.value}
                    onClick={() => setQuizType(t.value)}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold border-2 transition-all ${
                      quizType === t.value
                        ? 'border-primary-500 bg-primary-50 text-primary-700'
                        : 'border-gray-200 bg-white text-gray-500 hover:border-gray-300'
                    }`}
                  >
                    <i className={`${t.icon} text-[10px]`} /> {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Time period pills */}
            <div className="flex-1 min-w-[240px]">
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                <i className="fas fa-clock mr-1 text-primary-400" /> Time Period
              </label>
              <div className="flex gap-2">
                {TIMEPERIODS.map((t) => (
                  <button
                    key={t.value}
                    onClick={() => setTimePeriod(t.value)}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-semibold border-2 transition-all ${
                      timePeriod === t.value
                        ? 'border-primary-500 bg-primary-50 text-primary-700'
                        : 'border-gray-200 bg-white text-gray-500 hover:border-gray-300'
                    }`}
                  >
                    <i className={`${t.icon} text-[10px]`} /> {t.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent" />
            <p className="text-gray-400 text-sm">Loading rankings…</p>
          </div>
        ) : data.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 gap-3">
            <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center">
              <i className="fas fa-trophy text-gray-300 text-2xl" />
            </div>
            <p className="text-gray-500 font-medium">No entries yet for this filter.</p>
            <p className="text-gray-400 text-sm">Be the first to complete a quiz!</p>
          </div>
        ) : (
          <>
            {/* Top 3 podium */}
            {top3.length >= 1 && (
              <div className="mb-10">
                <h2 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-8 flex items-center gap-2">
                  <i className="fas fa-crown text-amber-400" /> Top Performers
                </h2>

                {/* Podium layout: 2nd | 1st | 3rd */}
                <div className="flex items-end justify-center gap-6 sm:gap-12 px-4 sm:px-16">
                  {[top3[1], top3[0], top3[2]].map((row, podiumIdx) => {
                    if (!row) return <div key={podiumIdx} className="flex-1" />;

                    const isFirst  = row.rank === 1;
                    const isSecond = row.rank === 2;
                    const pct = row.totalQuestions > 0 ? Math.round((row.score / row.totalQuestions) * 100) : 0;
                    const isCurrentUser = user?.name === row.user;

                    const podiumHeight   = isFirst ? 'h-28' : isSecond ? 'h-20' : 'h-14';
                    const podiumGradient = isFirst
                      ? 'from-amber-400 to-yellow-500'
                      : isSecond ? 'from-slate-300 to-slate-400'
                      : 'from-orange-300 to-amber-500';

                    const trophyIcon  = isFirst ? 'fas fa-trophy' : isSecond ? 'fas fa-medal' : 'fas fa-award';
                    const trophyColor = isFirst ? '#f59e0b' : isSecond ? '#94a3b8' : '#f97316';
                    const trophySize  = isFirst ? 'text-5xl' : 'text-4xl';
                    const avatarSize  = isFirst ? 'w-24 h-24 text-2xl' : 'w-18 h-18 text-lg';
                    const ringColor   = isFirst ? 'ring-amber-400' : isSecond ? 'ring-slate-300' : 'ring-orange-300';
                    const animClass   = isFirst ? 'animate-bounce' : '';
                    const scoreSize   = isFirst ? 'text-3xl' : 'text-2xl';
                    const nameSize    = isFirst ? 'text-lg' : 'text-base';
                    const order       = isFirst ? 'sm:order-2' : isSecond ? 'sm:order-1' : 'sm:order-3';

                    return (
                      <div key={row.rank} className={`flex-1 flex flex-col items-center ${order}`}>

                        {/* Trophy / medal icon */}
                        <div className={`mb-3 ${animClass}`} style={{ animationDuration: '2s' }}>
                          <i className={`${trophyIcon} ${trophySize}`} style={{ color: trophyColor }} />
                        </div>

                        {/* Avatar */}
                        <div
                          className={`rounded-full flex items-center justify-center font-extrabold text-white mb-3 ring-4 ring-offset-2 ${ringColor} shadow-2xl ${isFirst ? 'w-24 h-24 text-2xl' : 'w-16 h-16 text-base'}`}
                          style={{ background: 'linear-gradient(135deg, #4361ee, #3a0ca3)' }}
                        >
                          {(row.user || '?').split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
                        </div>

                        {/* Name & category */}
                        <p className={`font-bold text-gray-900 ${nameSize} text-center leading-tight mb-0.5`}>
                          {row.user}
                          {isCurrentUser && <span className="ml-1 text-xs text-primary-500 font-semibold">(You)</span>}
                        </p>
                        <p className="text-gray-400 text-xs text-center mb-3">{row.category}</p>

                        {/* Score */}
                        <p className={`font-extrabold text-gray-900 ${scoreSize} leading-none mb-1`}>{pct}%</p>
                        <p className="text-gray-400 text-xs mb-5">{row.score}/{row.totalQuestions} correct</p>

                        {/* Podium base */}
                        <div className={`w-full ${podiumHeight} rounded-t-3xl bg-gradient-to-b ${podiumGradient} flex items-center justify-center shadow-xl`}>
                          <span className="text-2xl drop-shadow-md">
                            {row.rank === 1 ? '🥇' : row.rank === 2 ? '🥈' : '🥉'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Rest of the table */}
            {rest.length > 0 && (
              <div>
                <h2 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <i className="fas fa-list-ol text-primary-400" /> Full Rankings
                </h2>
                <div className="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
                  {/* Table header */}
                  <div className="grid grid-cols-[48px_1fr_120px_140px_110px_110px_100px] gap-0 bg-gray-50 border-b border-gray-100 px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">
                    <div className="text-center">#</div>
                    <div>Player</div>
                    <div>Category</div>
                    <div>Score</div>
                    <div>Type</div>
                    <div>Difficulty</div>
                    <div>Date</div>
                  </div>

                  {/* Rows */}
                  <div className="divide-y divide-gray-50">
                    {rest.map((row, idx) => {
                      const diffCfg = DIFFICULTY_COLORS[row.difficulty] || DIFFICULTY_COLORS.Beginner;
                      const isCurrentUser = user?.name === row.user;

                      return (
                        <div
                          key={`${row.userId}-${row.date}-${idx}`}
                          className={`grid grid-cols-[48px_1fr_120px_140px_110px_110px_100px] gap-0 px-4 py-3.5 items-center transition-colors hover:bg-gray-50/80
                            ${isCurrentUser ? 'bg-primary-50/40 hover:bg-primary-50/60' : ''}
                          `}
                        >
                          {/* Rank */}
                          <div className="flex justify-center">
                            <RankBadge rank={row.rank} />
                          </div>

                          {/* Player */}
                          <div className="flex items-center gap-3 min-w-0">
                            <Avatar name={row.user} rank={row.rank} />
                            <div className="min-w-0">
                              <p className="font-semibold text-gray-900 text-sm truncate">
                                {row.user}
                                {isCurrentUser && (
                                  <span className="ml-1.5 text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-primary-100 text-primary-600">You</span>
                                )}
                              </p>
                            </div>
                          </div>

                          {/* Category */}
                          <div className="text-sm text-gray-600 truncate">{row.category}</div>

                          {/* Score bar */}
                          <div><ScoreBar score={row.score} total={row.totalQuestions} /></div>

                          {/* Quiz type */}
                          <div>
                            <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${
                              row.quizType === 'ai' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
                            }`}>
                              <i className={`fas ${row.quizType === 'ai' ? 'fa-robot' : 'fa-list-check'} text-[9px]`} />
                              {row.quizType === 'ai' ? 'AI' : 'Standard'}
                            </span>
                          </div>

                          {/* Difficulty */}
                          <div>
                            <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2 py-1 rounded-full ${diffCfg.bg} ${diffCfg.text}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${diffCfg.dot}`} />
                              {row.difficulty}
                            </span>
                          </div>

                          {/* Date */}
                          <div className="text-xs text-gray-400 tabular-nums">
                            {new Date(row.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: '2-digit' })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Footer note */}
            <p className="mt-6 text-center text-sm text-gray-400 flex items-center justify-center gap-2">
              <i className="fas fa-info-circle" />
              Rankings update in real time. Complete more quizzes to climb higher!
            </p>
          </>
        )}
      </div>
    </div>
  );
}
