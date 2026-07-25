import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const stats = [
  { value: '100+',  label: 'Active Users',     icon: 'fas fa-users',          color: 'text-blue-500',   bg: 'bg-blue-50' },
  { value: '1000+', label: 'Questions',         icon: 'fas fa-circle-question', color: 'text-purple-500', bg: 'bg-purple-50' },
  { value: '15+',   label: 'Categories',        icon: 'fas fa-layer-group',    color: 'text-emerald-500',bg: 'bg-emerald-50' },
  { value: '3',     label: 'Difficulty Levels', icon: 'fas fa-signal',         color: 'text-amber-500',  bg: 'bg-amber-50' },
];

const features = [
  {
    icon: 'fas fa-brain',
    title: 'Knowledge Building',
    desc: 'Curated questions across 15+ tech categories to sharpen your skills.',
    gradient: 'from-blue-500 to-indigo-600',
  },
  {
    icon: 'fas fa-trophy',
    title: 'Compete & Win',
    desc: 'Climb the global leaderboard, earn badges, and challenge others.',
    gradient: 'from-amber-400 to-orange-500',
  },
  {
    icon: 'fas fa-chart-line',
    title: 'Track Progress',
    desc: 'Detailed analytics show your strengths and where to improve.',
    gradient: 'from-emerald-400 to-teal-500',
  },
  {
    icon: 'fas fa-robot',
    title: 'AI-Powered Mode',
    desc: 'Dynamic AI questions tailored to your level — unique every time.',
    gradient: 'from-purple-500 to-pink-500',
  },
  {
    icon: 'fas fa-coins',
    title: 'Earn Rewards',
    desc: 'Collect coins on every quiz and spend them in the shop.',
    gradient: 'from-yellow-400 to-amber-500',
  },
  {
    icon: 'fas fa-fire',
    title: 'Daily Streaks',
    desc: 'Build a daily habit and unlock exclusive rewards for consistency.',
    gradient: 'from-red-400 to-rose-500',
  },
];

const categories = [
  { name: 'JavaScript', icon: 'fab fa-js',       color: '#f0b90b', bg: '#fffbeb' },
  { name: 'React',      icon: 'fab fa-react',    color: '#61dafb', bg: '#ecfeff' },
  { name: 'Python',     icon: 'fab fa-python',   color: '#3776ab', bg: '#eff6ff' },
  { name: 'Node.js',    icon: 'fab fa-node-js',  color: '#68a063', bg: '#f0fdf4' },
  { name: 'Docker',     icon: 'fab fa-docker',   color: '#0db7ed', bg: '#ecfeff' },
  { name: 'Git',        icon: 'fab fa-git-alt',  color: '#f05032', bg: '#fff1f2' },
  { name: 'SQL',        icon: 'fas fa-database', color: '#00758f', bg: '#f0fdfa' },
  { name: 'TypeScript', icon: 'fas fa-code',     color: '#3178c6', bg: '#eff6ff' },
];

const steps = [
  { n: '1', icon: 'fas fa-layer-group', title: 'Pick a Category',    desc: 'Choose from 15+ tech topics.' },
  { n: '2', icon: 'fas fa-signal',      title: 'Select Difficulty',  desc: 'Beginner, Intermediate, or Advanced.' },
  { n: '3', icon: 'fas fa-bolt',        title: 'Answer Questions',   desc: 'Get instant feedback per answer.' },
  { n: '4', icon: 'fas fa-trophy',      title: 'Earn & Compete',     desc: 'Coins, badges, leaderboard glory.' },
];

const testimonials = [
  { name: 'Kalanithi M',    org: 'Kongu Engineering College',  text: 'Quiz Master made learning fun. The variety of categories and difficulty levels is impressive.' },
  { name: 'Harish Kannan N',org: 'Kongu Engineering College',  text: 'Best quiz platform for coding practice. The leaderboard keeps me motivated every day!' },
  { name: 'Aakash',         org: 'KPR Institute of Technology',text: 'Clean UI and smooth experience. I use it daily for quick revision before exams.' },
];

export default function Home() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="overflow-x-hidden bg-white">

      {/* ── HERO ── */}
      <section
        className="relative overflow-hidden py-24 sm:py-32 px-6"
        style={{ background: 'linear-gradient(135deg, #4361ee 0%, #3a0ca3 100%)' }}
      >
        {/* Background circles */}
        <div className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full opacity-[0.07] bg-white -translate-y-1/2 translate-x-1/3 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] rounded-full opacity-[0.07] bg-white translate-y-1/2 -translate-x-1/3 pointer-events-none" />

        <div className="relative z-10 max-w-4xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-white/80 text-sm font-medium mb-8">
            <i className="fas fa-star text-amber-300 text-xs" />
            The #1 Coding Quiz Platform
          </div>

          {/* Headline */}
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold text-white leading-[1.1] tracking-tight mb-6">
            Level Up Your<br />
            <span style={{
              background: 'linear-gradient(90deg, #a5b4fc, #f0abfc)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>
              Coding Skills
            </span>
          </h1>

          <p className="text-white/65 text-lg sm:text-xl max-w-2xl mx-auto leading-relaxed mb-10">
            Challenge yourself with 1000+ questions across 15+ categories.
            Earn coins, climb the leaderboard, and become a Quiz Master.
          </p>

          {/* CTA buttons */}
          <div className="flex flex-wrap gap-4 justify-center mb-12">
            <Link
              to="/categories"
              className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full font-bold text-base transition-all shadow-2xl hover:shadow-white/20 hover:-translate-y-0.5 active:scale-95"
              style={{ background: 'white', color: '#4361ee' }}
            >
              <i className="fas fa-play text-sm" />
              Start Quiz Now
            </Link>
            {!isAuthenticated && (
              <Link
                to="/signup"
                className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full font-bold text-base text-white border-2 border-white/40 hover:bg-white/10 hover:border-white/70 transition-all active:scale-95"
              >
                <i className="fas fa-user-plus text-sm" />
                Sign Up Free
              </Link>
            )}
          </div>

          {/* Trust row */}
          <div className="flex flex-wrap items-center justify-center gap-6 text-white/50 text-sm">
            {['Free to use', 'Instant feedback', 'Unlimited retakes', 'No sign-up required to try'].map((t, i) => (
              <span key={i} className="flex items-center gap-1.5">
                <i className="fas fa-check text-white/30 text-xs" /> {t}
              </span>
            ))}
          </div>
        </div>

        {/* Straight divider */}
        <div className="absolute bottom-0 left-0 right-0 h-px bg-white/20 pointer-events-none" />
      </section>

      {/* ── STATS ── */}
      <section className="bg-white py-16 px-6">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((s, i) => (
            <div key={i} className="flex flex-col items-center text-center p-6 rounded-2xl border border-gray-100 shadow-card hover:shadow-card-hover transition-all">
              <div className={`w-12 h-12 rounded-2xl ${s.bg} flex items-center justify-center mb-3`}>
                <i className={`${s.icon} ${s.color} text-lg`} />
              </div>
              <p className="text-3xl font-extrabold text-gray-900">{s.value}</p>
              <p className="text-gray-500 text-sm mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CATEGORIES ── */}
      <section className="bg-gray-50 py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-3">Explore Categories</h2>
            <p className="text-gray-500 text-base max-w-xl mx-auto">From web fundamentals to DevOps — there's a quiz for every skill level.</p>
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-3">
            {categories.map((cat) => (
              <Link
                key={cat.name}
                to={`/categories`}
                className="flex flex-col items-center gap-2 p-4 rounded-2xl border border-gray-100 bg-white hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-200 group"
              >
                <i className={`${cat.icon} text-2xl group-hover:scale-110 transition-transform duration-200`} style={{ color: cat.color }} />
                <span className="text-xs font-semibold text-gray-600 text-center leading-tight">{cat.name}</span>
              </Link>
            ))}
          </div>
          <div className="text-center mt-6">
            <Link to="/categories" className="inline-flex items-center gap-2 text-primary-600 font-semibold text-sm hover:text-primary-700 transition-colors">
              View all 15+ categories <i className="fas fa-arrow-right text-xs" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="bg-white py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-50 border border-primary-100 text-primary-600 text-sm font-semibold mb-4">
              <i className="fas fa-list-ol text-xs" /> How It Works
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-3">Start in 4 simple steps</h2>
            <p className="text-gray-500 text-base max-w-xl mx-auto">No setup. No fluff. Just pick a topic and start learning.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((s, i) => (
              <div key={i} className="relative bg-white rounded-2xl border border-gray-100 shadow-card p-6 hover:shadow-card-hover hover:-translate-y-1 transition-all duration-200">
                {i < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-10 left-full w-6 h-0.5 bg-gray-200 z-10 -translate-x-3" />
                )}
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm font-extrabold flex-shrink-0"
                    style={{ background: 'linear-gradient(135deg,#4361ee,#3a0ca3)' }}>
                    {s.n}
                  </div>
                  <div className="w-9 h-9 rounded-xl bg-primary-50 flex items-center justify-center flex-shrink-0">
                    <i className={`${s.icon} text-primary-500 text-sm`} />
                  </div>
                </div>
                <h3 className="font-bold text-gray-900 text-base mb-1.5">{s.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="bg-gray-50 py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-50 border border-primary-100 text-primary-600 text-sm font-semibold mb-4">
              <i className="fas fa-star text-xs" /> Why Quiz Master
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-3">Everything you need to level up</h2>
            <p className="text-gray-500 text-base max-w-xl mx-auto">Built for developers who want to learn faster and retain more.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <div key={i} className="group bg-white rounded-2xl border border-gray-100 shadow-card p-6 hover:shadow-card-hover hover:-translate-y-1 transition-all duration-200">
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${f.gradient} flex items-center justify-center mb-4 shadow-md group-hover:scale-110 transition-transform duration-200`}>
                  <i className={`${f.icon} text-white text-lg`} />
                </div>
                <h3 className="font-bold text-gray-900 text-lg mb-2">{f.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="bg-white py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-50 border border-primary-100 text-primary-600 text-sm font-semibold mb-4">
              <i className="fas fa-quote-left text-xs" /> Testimonials
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-3">Loved by learners</h2>
            <p className="text-gray-500 text-base max-w-xl mx-auto">Real feedback from students and developers using Quiz Master daily.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => {
              const initials = t.name.split(' ').map((n) => n[0]).join('').slice(0, 2);
              return (
                <div key={i} className="bg-white rounded-2xl border border-gray-100 shadow-card p-7 flex flex-col hover:shadow-card-hover hover:-translate-y-1 transition-all duration-200">
                  <div className="flex gap-1 mb-5">
                    {[...Array(5)].map((_, j) => <i key={j} className="fas fa-star text-amber-400 text-sm" />)}
                  </div>
                  <div className="flex-1 mb-6">
                    <i className="fas fa-quote-left text-primary-200 text-2xl block mb-3" />
                    <p className="text-gray-700 text-base leading-relaxed">{t.text}</p>
                  </div>
                  <div className="flex items-center gap-3 pt-5 border-t border-gray-100">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
                      style={{ background: 'linear-gradient(135deg,#4361ee,#3a0ca3)' }}>
                      {initials}
                    </div>
                    <div>
                      <p className="font-bold text-gray-900 text-sm">{t.name}</p>
                      <p className="text-primary-500 text-xs">{t.org}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section
        className="relative overflow-hidden py-24 px-6 text-center"
        style={{ background: 'linear-gradient(135deg, #4361ee 0%, #3a0ca3 100%)' }}
      >
        <div className="absolute top-0 right-0 w-96 h-96 rounded-full opacity-[0.07] bg-white -translate-y-1/2 translate-x-1/3 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-96 h-96 rounded-full opacity-[0.07] bg-white translate-y-1/2 -translate-x-1/3 pointer-events-none" />
        <div className="relative z-10 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-white/80 text-sm font-medium mb-6">
            <i className="fas fa-rocket text-xs" /> Ready to start?
          </div>
          <h2 className="text-4xl sm:text-5xl font-extrabold text-white mb-5 tracking-tight leading-tight">
            Your next quiz is<br />one click away
          </h2>
          <p className="text-white/65 text-lg mb-10 leading-relaxed">
            Join hundreds of developers sharpening their skills daily.<br />Free, fast, and actually fun.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link
              to="/categories"
              className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full font-bold text-base transition-all shadow-2xl hover:-translate-y-0.5 active:scale-95"
              style={{ background: 'white', color: '#4361ee' }}
            >
              <i className="fas fa-play text-sm" /> Start a Quiz
            </Link>
            {!isAuthenticated && (
              <Link
                to="/signup"
                className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full font-bold text-base text-white border-2 border-white/40 hover:bg-white/10 hover:border-white/70 transition-all active:scale-95"
              >
                <i className="fas fa-user-plus text-sm" /> Create Free Account
              </Link>
            )}
          </div>
        </div>
      </section>

    </div>
  );
}
