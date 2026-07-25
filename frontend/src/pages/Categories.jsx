import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getCategories } from '../services/quizService';
import { useAuth } from '../hooks/useAuth';

const CATEGORY_META = {
  HTML: {
    icon: 'fab fa-html5',
    color: '#e34c26',
    bg: 'from-orange-500 to-red-500',
    lightBg: '#fff7ed',
    stars: 2,
    tag: 'Beginner Friendly',
    tagColor: 'bg-emerald-100 text-emerald-700',
    desc: 'Tags, structure, forms, semantic elements and accessibility.',
  },
  CSS: {
    icon: 'fab fa-css3-alt',
    color: '#264de4',
    bg: 'from-blue-500 to-indigo-600',
    lightBg: '#eff6ff',
    stars: 3,
    tag: 'Intermediate',
    tagColor: 'bg-blue-100 text-blue-700',
    desc: 'Selectors, flexbox, grid, animations and responsive design.',
  },
  JavaScript: {
    icon: 'fab fa-js',
    color: '#f0b90b',
    bg: 'from-yellow-400 to-amber-500',
    lightBg: '#fffbeb',
    stars: 4,
    tag: 'Most Popular',
    tagColor: 'bg-amber-100 text-amber-700',
    desc: 'Functions, closures, async/await, prototypes and the DOM.',
  },
  React: {
    icon: 'fab fa-react',
    color: '#61dafb',
    bg: 'from-cyan-400 to-blue-500',
    lightBg: '#ecfeff',
    stars: 4,
    tag: 'Trending',
    tagColor: 'bg-cyan-100 text-cyan-700',
    desc: 'Components, hooks, state management, context and routing.',
  },
  Python: {
    icon: 'fab fa-python',
    color: '#3776ab',
    bg: 'from-blue-600 to-indigo-700',
    lightBg: '#eff6ff',
    stars: 3,
    tag: 'Versatile',
    tagColor: 'bg-indigo-100 text-indigo-700',
    desc: 'Syntax, OOP, decorators, data structures and best practices.',
  },
  'Node.js': {
    icon: 'fab fa-node-js',
    color: '#68a063',
    bg: 'from-green-500 to-emerald-600',
    lightBg: '#f0fdf4',
    stars: 4,
    tag: 'Backend',
    tagColor: 'bg-emerald-100 text-emerald-700',
    desc: 'Modules, streams, Express, async I/O and server-side JS.',
  },
  SQL: {
    icon: 'fas fa-database',
    color: '#00758f',
    bg: 'from-teal-500 to-cyan-600',
    lightBg: '#f0fdfa',
    stars: 3,
    tag: 'Essential',
    tagColor: 'bg-teal-100 text-teal-700',
    desc: 'Queries, joins, aggregation, transactions and indexing.',
  },
  Git: {
    icon: 'fab fa-git-alt',
    color: '#f05032',
    bg: 'from-orange-500 to-red-600',
    lightBg: '#fff7ed',
    stars: 2,
    tag: 'Must Know',
    tagColor: 'bg-orange-100 text-orange-700',
    desc: 'Version control, branching, merging, rebasing and workflows.',
  },
  DevOps: {
    icon: 'fas fa-server',
    color: '#0db7ed',
    bg: 'from-sky-500 to-blue-600',
    lightBg: '#f0f9ff',
    stars: 5,
    tag: 'Advanced',
    tagColor: 'bg-red-100 text-red-700',
    desc: 'CI/CD, containers, Kubernetes, IaC and deployment practices.',
  },
  Java: {
    icon: 'fab fa-java',
    color: '#f89820',
    bg: 'from-amber-500 to-orange-600',
    lightBg: '#fffbeb',
    stars: 4,
    tag: 'Enterprise',
    tagColor: 'bg-amber-100 text-amber-700',
    desc: 'OOP, collections, concurrency, generics and JVM internals.',
  },
  TypeScript: {
    icon: 'fas fa-code',
    color: '#3178c6',
    bg: 'from-blue-600 to-blue-800',
    lightBg: '#eff6ff',
    stars: 4,
    tag: 'Modern',
    tagColor: 'bg-blue-100 text-blue-700',
    desc: 'Static typing, generics, utility types and advanced type system.',
  },
  MongoDB: {
    icon: 'fas fa-leaf',
    color: '#4db33d',
    bg: 'from-green-500 to-emerald-700',
    lightBg: '#f0fdf4',
    stars: 3,
    tag: 'NoSQL',
    tagColor: 'bg-green-100 text-green-700',
    desc: 'Documents, CRUD, aggregation pipelines, indexing and replication.',
  },
  Docker: {
    icon: 'fab fa-docker',
    color: '#0db7ed',
    bg: 'from-sky-400 to-cyan-600',
    lightBg: '#ecfeff',
    stars: 4,
    tag: 'DevOps',
    tagColor: 'bg-sky-100 text-sky-700',
    desc: 'Images, containers, Dockerfile, Compose and networking.',
  },
  Linux: {
    icon: 'fab fa-linux',
    color: '#e8a020',
    bg: 'from-yellow-500 to-orange-500',
    lightBg: '#fffbeb',
    stars: 3,
    tag: 'Sysadmin',
    tagColor: 'bg-yellow-100 text-yellow-700',
    desc: 'Commands, permissions, processes, scripting and administration.',
  },
  'Data Structures': {
    icon: 'fas fa-project-diagram',
    color: '#8b5cf6',
    bg: 'from-violet-500 to-purple-700',
    lightBg: '#f5f3ff',
    stars: 5,
    tag: 'Expert',
    tagColor: 'bg-violet-100 text-violet-700',
    desc: 'Arrays, trees, graphs, sorting algorithms and complexity.',
  },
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

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    getCategories(search)
      .then((data) => setCategories(Array.isArray(data) ? data : []))
      .catch(() => setCategories([]))
      .finally(() => setLoading(false));
  }, [search]);

  const displayList = categories.filter((c) => c.count > 0);

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Hero banner */}
      <div
        className="w-full relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #4361ee 0%, #3a0ca3 100%)' }}
      >
        <div className="absolute -top-16 -right-16 w-72 h-72 rounded-full opacity-10 bg-white pointer-events-none" />
        <div className="absolute -bottom-20 -left-10 w-80 h-80 rounded-full opacity-10 bg-white pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-10 py-14 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 border border-white/25 text-white/80 text-sm font-medium mb-5">
            <i className="fas fa-layer-group text-xs" /> {displayList.length || '15'}+ Categories
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white mb-4 tracking-tight">
            Quiz Categories
          </h1>
          <p className="text-white/65 text-lg max-w-xl mx-auto mb-8 leading-relaxed">
            Pick a topic, choose your difficulty, and start testing your knowledge. Every quiz sharpens your skills.
          </p>

          {/* Search bar */}
          <div className="relative max-w-xl mx-auto">
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
              <i className="fas fa-search text-gray-400" />
            </div>
            <input
              type="search"
              placeholder="Search categories…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-3.5 rounded-2xl border-0 shadow-xl text-gray-800 text-base outline-none focus:ring-2 focus:ring-white/40 transition-all"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute inset-y-0 right-4 flex items-center text-gray-400 hover:text-gray-600"
              >
                <i className="fas fa-times text-sm" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 sm:px-10 py-10">

        {/* Results count */}
        {!loading && (
          <p className="text-sm text-gray-500 mb-6">
            Showing <span className="font-semibold text-gray-700">{displayList.length}</span> {displayList.length === 1 ? 'category' : 'categories'}
            {search && <> for "<span className="font-semibold text-primary-600">{search}</span>"</>}
          </p>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent" />
            <p className="text-gray-400 text-sm">Loading categories…</p>
          </div>
        ) : displayList.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 gap-3">
            <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center">
              <i className="fas fa-search text-gray-300 text-2xl" />
            </div>
            <p className="text-gray-600 font-semibold">No categories found</p>
            <p className="text-gray-400 text-sm">Try a different search term</p>
            <button onClick={() => setSearch('')} className="mt-2 text-primary-600 text-sm font-semibold hover:underline">
              Clear search
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayList.map((cat) => {
              const meta = CATEGORY_META[cat.category] || {
                icon: 'fas fa-code',
                color: '#4361ee',
                bg: 'from-primary-500 to-primary-700',
                lightBg: '#eff6ff',
                stars: 3,
                tag: 'General',
                tagColor: 'bg-gray-100 text-gray-600',
                desc: `Test your knowledge of ${cat.category}.`,
              };

              return (
                <div
                  key={cat.category}
                  className="group bg-white rounded-2xl border border-gray-100 shadow-card hover:shadow-card-hover hover:-translate-y-1 transition-all duration-200 overflow-hidden flex flex-col"
                >
                  {/* Banner */}
                  <div
                    className={`relative h-36 flex items-center justify-center bg-gradient-to-br ${meta.bg} overflow-hidden`}
                  >
                    {/* Background pattern circles */}
                    <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-white opacity-10" />
                    <div className="absolute -bottom-8 -left-4 w-28 h-28 rounded-full bg-white opacity-10" />

                    {/* Icon */}
                    <i
                      className={`${meta.icon} text-6xl text-white relative z-10 drop-shadow-lg group-hover:scale-110 transition-transform duration-300`}
                    />

                    {/* Tag badge */}
                    <span className={`absolute top-3 right-3 text-xs font-bold px-2.5 py-1 rounded-full ${meta.tagColor} shadow-sm`}>
                      {meta.tag}
                    </span>
                  </div>

                  {/* Body */}
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h2 className="text-xl font-extrabold text-gray-900 leading-tight">{cat.category}</h2>
                      <span className="flex-shrink-0 flex items-center gap-1 text-xs font-semibold text-gray-500 bg-gray-50 border border-gray-100 px-2 py-1 rounded-lg">
                        <i className="fas fa-circle-question text-primary-400 text-[10px]" />
                        {cat.count}
                      </span>
                    </div>

                    {/* Stars */}
                    <div className="flex items-center gap-2 mb-3">
                      <StarRating count={meta.stars} />
                      <span className="text-xs text-gray-400">difficulty</span>
                    </div>

                    <p className="text-gray-500 text-sm leading-relaxed flex-1 mb-5">
                      {meta.desc}
                    </p>

                    {/* Action buttons */}
                    <div className="flex gap-2.5 mt-auto">
                      <Link
                        to={isAuthenticated ? `/quiz/${encodeURIComponent(cat.category)}/standard` : '/login'}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 text-sm font-semibold text-gray-700 bg-gray-50 border border-gray-200 rounded-xl hover:bg-gray-100 hover:border-gray-300 transition-all"
                      >
                        <i className="fas fa-list-check text-xs text-gray-400" />
                        Standard
                      </Link>
                      <Link
                        to={isAuthenticated ? `/quiz/${encodeURIComponent(cat.category)}/ai` : '/login'}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 text-sm font-semibold text-white rounded-xl transition-all hover:opacity-90 shadow-sm"
                        style={{ background: 'linear-gradient(135deg, #4361ee, #3a0ca3)' }}
                      >
                        <i className="fas fa-robot text-xs" />
                        AI Quiz
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
