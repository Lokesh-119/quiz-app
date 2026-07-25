import { useLocation, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { playCorrectSound, playWrongSound, playSuccessSound, playFailSound } from '../utils/sounds';

const RESOURCES = {
  CSS: ['MDN CSS documentation', 'CSS-Tricks', 'Flexbox Froggy'],
  HTML: ['MDN HTML', 'web.dev HTML', 'W3Schools HTML'],
  JavaScript: ['MDN JavaScript', 'Eloquent JavaScript', 'JavaScript.info'],
  React: ['React docs', 'Patterns.dev', 'React TypeScript Cheatsheet'],
  Python: ['Python.org docs', 'Real Python', 'Automate the Boring Stuff'],
  'Node.js': ['Node.js docs', 'Express guide', 'Node Best Practices'],
  SQL: ['SQLZoo', 'PostgreSQL docs', 'Use The Index, Luke'],
  Git: ['Pro Git book', 'Oh Shit, Git!?!', 'Git documentation'],
  DevOps: ['Docker docs', 'Kubernetes docs', 'GitLab CI'],
};

export default function QuizResult() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state || {};
  const { score = 0, total = 0, results = [], questions = [], category = '', difficulty = '' } = state;

  const correct = score;
  const wrong = total - correct;
  const pieData = [
    { name: 'Correct', value: correct, color: '#10b981' },
    { name: 'Wrong', value: wrong, color: '#ef4444' },
  ].filter((d) => d.value > 0);

  const resultsByQid = (results || []).reduce((acc, r) => {
    acc[r.questionId] = r;
    return acc;
  }, {});
  const topicResults = (questions || []).reduce((acc, q) => {
    const t = q.topic || 'General';
    if (!acc[t]) acc[t] = { correct: 0, total: 0 };
    acc[t].total++;
    if (resultsByQid[q._id]?.correct) acc[t].correct++;
    return acc;
  }, {});
  const barData = Object.entries(topicResults).map(([name, data]) => ({
    name,
    percentage: data.total ? Math.round((data.correct / data.total) * 100) : 0,
  }));

  const weakTopics = barData.filter((d) => d.percentage < 70).map((d) => d.name);
  const resources = RESOURCES[category] || ['MDN Web Docs', 'Documentation', 'Practice quizzes'];

  // Play overall result sound once on mount
  useEffect(() => {
    const pct = total > 0 ? score / total : 0;
    const timer = setTimeout(() => {
      if (pct >= 0.7) playSuccessSound();
      else playFailSound();
    }, 400);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Quiz Complete!</h1>
        <p className="text-2xl text-primary-600 font-semibold">{score}/{total} Correct</p>
        <p className="text-gray-500">{category} · {difficulty}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="card p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Correct vs Wrong</h2>
          {pieData.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                    {pieData.map((e, i) => <Cell key={i} fill={e.color} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-gray-500">No data</p>
          )}
        </div>
        <div className="card p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Performance by topic</h2>
          {barData.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="percentage" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-gray-500">No topic breakdown</p>
          )}
        </div>
      </div>

      <div className="card p-6 mb-8">
        <h2 className="font-semibold text-gray-900 mb-2">Areas for Improvement</h2>
        <p className="text-gray-600 text-sm mb-4">
          {weakTopics.length > 0 ? `Focus on: ${weakTopics.join(', ')}` : 'Great job across topics!'}
        </p>
        <h2 className="font-semibold text-gray-900 mb-2">Recommended Resources</h2>
        <ul className="list-disc list-inside text-gray-600 text-sm space-y-1">
          {resources.map((r, i) => (
            <li key={i}>{r}</li>
          ))}
        </ul>
      </div>

      {/* Question Review */}
      {questions.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <i className="fas fa-list-check text-primary-500" />
            Question Review
          </h2>
          <div className="space-y-4">
            {questions.map((q, idx) => {
              const res = resultsByQid[q._id];
              const userAnswer = res?.selectedAnswer ?? null;
              const wasCorrect = res?.correct ?? false;

              return (
                <div
                  key={q._id}
                  className={`rounded-2xl border-2 overflow-hidden ${wasCorrect ? 'border-emerald-200' : 'border-red-200'}`}
                >
                  {/* Header */}
                  <div className={`flex items-center gap-3 px-5 py-3 ${wasCorrect ? 'bg-emerald-50' : 'bg-red-50'}`}>
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${wasCorrect ? 'bg-emerald-500' : 'bg-red-500'}`}>
                      <i className={`fas ${wasCorrect ? 'fa-check' : 'fa-times'} text-white text-xs`} />
                    </div>
                    <span className={`text-xs font-bold uppercase tracking-wide ${wasCorrect ? 'text-emerald-700' : 'text-red-700'}`}>
                      {wasCorrect ? 'Correct' : 'Incorrect'} · Q{idx + 1}
                    </span>
                  </div>

                  {/* Question text */}
                  <div className="px-5 py-4 bg-white">
                    <p className="text-gray-800 font-medium mb-4 leading-relaxed">{q.question}</p>

                    {/* Options */}
                    <div className="space-y-2">
                      {q.options.map((opt) => {
                        const isCorrectOpt = opt === q.correctAnswer;
                        const isUserWrong = opt === userAnswer && !wasCorrect;

                        let cls = 'border-gray-100 bg-gray-50 text-gray-500';
                        let icon = null;

                        if (isCorrectOpt) {
                          cls = 'border-emerald-300 bg-emerald-50 text-emerald-800 font-medium';
                          icon = <span className="ml-auto flex-shrink-0 w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center"><i className="fas fa-check text-white text-[9px]" /></span>;
                        } else if (isUserWrong) {
                          cls = 'border-red-300 bg-red-50 text-red-700';
                          icon = <span className="ml-auto flex-shrink-0 w-5 h-5 rounded-full bg-red-500 flex items-center justify-center"><i className="fas fa-times text-white text-[9px]" /></span>;
                        }

                        return (
                          <div key={opt} className={`flex items-center gap-2 px-3 py-2.5 rounded-lg border text-sm ${cls}`}>
                            <span className="flex-1">{opt}</span>
                            {icon}
                          </div>
                        );
                      })}
                    </div>

                    {/* Skipped notice */}
                    {!userAnswer && (
                      <p className="mt-3 text-xs text-amber-600 bg-amber-50 px-3 py-2 rounded-lg flex items-center gap-1.5">
                        <i className="fas fa-exclamation-triangle" />
                        You skipped this question. Correct answer: <span className="font-semibold">{q.correctAnswer}</span>
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="card p-6 mb-8">
        <h2 className="font-semibold text-gray-900 mb-2">Areas for Improvement</h2>
        <p className="text-gray-600 text-sm mb-4">
          {weakTopics.length > 0 ? `Focus on: ${weakTopics.join(', ')}` : 'Great job across topics!'}
        </p>
        <h2 className="font-semibold text-gray-900 mb-2">Recommended Resources</h2>
        <ul className="list-disc list-inside text-gray-600 text-sm space-y-1">
          {resources.map((r, i) => (
            <li key={i}>{r}</li>
          ))}
        </ul>
      </div>

      <div className="flex flex-wrap gap-4 justify-center">
        <button onClick={() => navigate('/categories')} className="btn-primary">Back to Categories</button>
        <button onClick={() => navigate('/dashboard')} className="btn-secondary">Dashboard</button>
      </div>
    </div>
  );
}
