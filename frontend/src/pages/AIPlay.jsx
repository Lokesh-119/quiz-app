import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getAIQuestions, submitQuiz } from '../services/quizService';
import { useAuth } from '../hooks/useAuth';
import { recordQuizResult, useShopItem } from '../services/userService';
import { playSelectSound, playTickSound, playCorrectSound, playWrongSound } from '../utils/sounds';

const TIME_PER_QUIZ_MINUTES = 10;

export default function AIPlay() {
  const { category } = useParams();
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const decodedCategory = decodeURIComponent(category || '');

  // Default difficulty for AI quizzes is hard if not specified, or Intermediate
  const difficulty = 'Intermediate';

  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [timeLeft, setTimeLeft] = useState(TIME_PER_QUIZ_MINUTES * 60);
  const [timerPaused, setTimerPaused] = useState(false);
  const [hintUsed, setHintUsed] = useState(false);
  const [eliminated, setEliminated] = useState([]);
  const [showEndModal, setShowEndModal] = useState(false);
  const [showExitModal, setShowExitModal] = useState(false);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    setLoading(true);
    getAIQuestions(decodedCategory, difficulty, user?.email)
      .then((data) => {
        setQuestions(Array.isArray(data) ? data : []);
        setTimeLeft(TIME_PER_QUIZ_MINUTES * 60);
      })
      .catch((err) => {
        console.error('Failed to load AI questions:', err);
        setQuestions([]);
      })
      .finally(() => setLoading(false));
  }, [decodedCategory, difficulty, user?.email]);

  useEffect(() => {
    setRevealed(false);
    setHintUsed(false);
    setEliminated([]);
  }, [currentIndex]);

  // Block browser back button
  useEffect(() => {
    if (questions.length === 0) return;
    window.history.pushState(null, '', window.location.href);
    const handlePopState = () => {
      window.history.pushState(null, '', window.location.href);
      setShowExitModal(true);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [questions.length]);

  useEffect(() => {
    if (questions.length === 0 || timerPaused || submitting) return;
    const t = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(t);
          handleAutoSubmit();
          return 0;
        }
        if (prev <= 10) playTickSound();
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [questions.length, timerPaused, submitting]);

  const handleAutoSubmit = useCallback(async () => {
    if (submitting || questions.length === 0) return;
    setSubmitting(true);
    const answerList = questions.map((q) => ({
      questionId: q._id,
      selectedAnswer: answers[q._id] ?? null,
    }));
    try {
      const result = await submitQuiz(answerList);
      const score = result.score ?? 0;
      const total = result.total ?? questions.length;
      
      if (user) {
        const res = await recordQuizResult({
          category: decodedCategory,
          score,
          totalQuestions: total,
          difficulty,
          quizType: 'ai-powered',
        });
        if (res?.newCoins != null || res?.badges) {
          updateUser({
            ...user,
            coins: res.newCoins ?? user.coins,
            badges: res.badges ?? user.badges,
          });
        }
      }
      
      navigate('/result', {
        state: {
          score,
          total,
          results: result.results,
          questions,
          category: decodedCategory,
          difficulty,
          quizType: 'ai',
        },
      });
    } catch (err) {
      console.error('Error submitting quiz:', err);
      navigate('/result', {
        state: {
          score: 0,
          total: questions.length,
          results: [],
          questions,
          category: decodedCategory,
          difficulty,
          quizType: 'ai',
        },
      });
    }
  }, [answers, questions, submitting, user, decodedCategory, difficulty, navigate]);

  const useHint = () => {
    if (hintUsed || revealed || (user?.shopItems?.hints ?? 0) < 1) return;
    useShopItem('hints').then(() => {
      const q = questions[currentIndex];
      if (!q) return;
      const wrong = q.options.filter((o) => o !== q.correctAnswer);
      const toEliminate = wrong[Math.floor(Math.random() * wrong.length)];
      setEliminated((e) => [...e, toEliminate]);
      setHintUsed(true);
    }).catch(() => {});
  };

  const useFreeze = () => {
    if ((user?.shopItems?.freezeTimer ?? 0) < 1) return;
    useShopItem('freezeTimer').then(() => {
      setTimerPaused(true);
      setTimeout(() => setTimerPaused(false), 15000);
    }).catch(() => {});
  };

  const onSelect = (option) => {
    if (revealed) return;
    const q = questions[currentIndex];
    if (!q) return;
    playSelectSound();
    setAnswers((a) => ({ ...a, [q._id]: option }));
  };

  const onReveal = () => {
    const q = questions[currentIndex];
    if (!q || !answers[q._id]) return;
    const isCorrect = answers[q._id] === q.correctAnswer;
    if (isCorrect) playCorrectSound();
    else playWrongSound();
    setRevealed(true);
  };

  const onNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      handleAutoSubmit();
    }
  };

  const answeredCount = questions.filter((q) => answers[q._id] != null).length;

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
        <div className="relative mb-6">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-indigo-500 border-t-transparent" />
          <div className="absolute inset-0 flex items-center justify-center">
            <i className="fas fa-brain text-indigo-500 text-lg animate-pulse" />
          </div>
        </div>
        <h3 className="text-xl font-bold text-gray-800 mb-2">Creating AI Quiz...</h3>
        <p className="text-gray-500 max-w-sm">
          Gemini is crafting 10 custom questions about <span className="font-semibold text-indigo-600">{decodedCategory}</span>. This takes just a few seconds.
        </p>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="max-w-lg mx-auto px-4 py-12 text-center">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <i className="fas fa-exclamation-triangle text-red-500 text-2xl" />
        </div>
        <h3 className="text-lg font-bold text-gray-900 mb-2">Generation Failed</h3>
        <p className="text-gray-600 mb-6">We could not contact the AI generation service right now. Please try again later or use the Standard Quiz.</p>
        <button onClick={() => navigate('/categories')} className="btn-primary">Back to Categories</button>
      </div>
    );
  }

  const q = questions[currentIndex];
  const progress = ((currentIndex + 1) / questions.length) * 100;
  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;
  const selectedAnswer = answers[q._id];
  const isCorrect = revealed && selectedAnswer === q.correctAnswer;
  const isLastQuestion = currentIndex === questions.length - 1;
  const isTimeLow = timeLeft <= 10;

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 sm:py-8">
      {/* Top bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div
            className={`px-3 py-1.5 rounded-lg font-semibold tabular-nums transition-colors ${
              isTimeLow ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-indigo-100 text-indigo-700'
            }`}
          >
            <i className={`fas fa-clock mr-1.5 text-xs ${isTimeLow ? 'text-red-500' : 'text-indigo-500'}`} />
            {mins}:{secs.toString().padStart(2, '0')}
          </div>
          <span className="text-gray-600 font-medium">{decodedCategory}</span>
          <span className="bg-purple-100 text-purple-700 text-xs px-2.5 py-1 rounded-full font-bold uppercase tracking-wider">
            <i className="fas fa-robot mr-1" /> AI Generated
          </span>
        </div>
        <div className="flex gap-2">
          {user && (user.shopItems?.hints ?? 0) >= 1 && !hintUsed && !revealed && (
            <button type="button" onClick={useHint} className="btn-secondary text-sm py-2">💡 Hint</button>
          )}
          {user && (user.shopItems?.freezeTimer ?? 0) >= 1 && !timerPaused && (
            <button type="button" onClick={useFreeze} className="btn-secondary text-sm py-2">⏸️ Freeze 15s</button>
          )}
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-2 bg-gray-200 rounded-full overflow-hidden mb-1">
        <div className="h-full bg-indigo-500 transition-all duration-300" style={{ width: `${progress}%` }} />
      </div>
      <div className="flex justify-between text-xs text-gray-400 mb-6">
        <span>Question {currentIndex + 1} of {questions.length}</span>
        <span>{answeredCount} answered</span>
      </div>

      {/* Question card */}
      <div className={`card p-6 sm:p-8 transition-all duration-300 ${
        revealed
          ? isCorrect
            ? 'border-2 border-emerald-300 bg-emerald-50/30'
            : 'border-2 border-red-300 bg-red-50/30'
          : ''
      }`}>
        <div className="flex justify-between items-center mb-3">
          <p className="text-gray-500 text-sm font-medium">Question {currentIndex + 1}</p>
          {q.topic && (
            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-md font-semibold">
              Topic: {q.topic}
            </span>
          )}
        </div>
        <h2 className="text-xl font-semibold text-gray-900 mb-6 leading-relaxed">{q.question}</h2>

        <div className="space-y-3">
          {q.options.map((opt) => {
            if (eliminated.includes(opt)) return null;

            let optStyle = 'border-gray-200 hover:border-gray-300 bg-white text-gray-800';
            let icon = null;

            if (revealed) {
              if (opt === q.correctAnswer) {
                optStyle = 'border-emerald-400 bg-emerald-50 text-emerald-800';
                icon = <span className="ml-auto flex-shrink-0 w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center"><i className="fas fa-check text-white text-xs" /></span>;
              } else if (opt === selectedAnswer && opt !== q.correctAnswer) {
                optStyle = 'border-red-400 bg-red-50 text-red-700';
                icon = <span className="ml-auto flex-shrink-0 w-6 h-6 rounded-full bg-red-500 flex items-center justify-center"><i className="fas fa-times text-white text-xs" /></span>;
              } else {
                optStyle = 'border-gray-200 bg-gray-50 text-gray-400 opacity-60';
              }
            } else if (selectedAnswer === opt) {
              optStyle = 'border-indigo-500 bg-indigo-50 text-indigo-800';
            }

            return (
              <button
                key={opt}
                type="button"
                onClick={() => onSelect(opt)}
                disabled={revealed}
                className={`w-full text-left px-4 py-3 rounded-xl border-2 transition-all duration-200 flex items-center gap-3 ${optStyle} ${revealed ? 'cursor-default' : 'cursor-pointer'}`}
              >
                <span className="flex-1">{opt}</span>
                {icon}
              </button>
            );
          })}
        </div>

        {/* Feedback and Explanation */}
        {revealed && (
          <div className="mt-5 space-y-3 animate-fade-in">
            <div className={`flex items-start gap-3 px-4 py-3 rounded-xl ${isCorrect ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
              <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${isCorrect ? 'bg-emerald-500' : 'bg-red-500'}`}>
                <i className={`fas ${isCorrect ? 'fa-check' : 'fa-times'} text-white text-sm`} />
              </div>
              <div>
                <p className="font-bold text-sm">{isCorrect ? '🎉 Correct!' : '❌ Incorrect'}</p>
                {!isCorrect && (
                  <p className="text-sm mt-0.5">
                    The correct answer is: <span className="font-semibold">{q.correctAnswer}</span>
                  </p>
                )}
              </div>
            </div>

            {q.explanation && (
              <div className="bg-gray-50 border-l-4 border-indigo-400 p-4 rounded-r-xl">
                <p className="text-xs font-bold text-indigo-700 uppercase tracking-wider mb-1">
                  💡 Explanation
                </p>
                <p className="text-sm text-gray-600 leading-relaxed">{q.explanation}</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Action row */}
      <div className="mt-6 flex items-center justify-between gap-3">
        <button
          onClick={() => setShowEndModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-red-200 text-red-500 hover:bg-red-50 hover:border-red-400 transition-all text-sm font-medium"
        >
          <i className="fas fa-flag-checkered text-xs" />
          End Quiz
        </button>

        {!revealed ? (
          <button
            onClick={onReveal}
            disabled={!selectedAnswer}
            className={`btn-primary bg-indigo-600 hover:bg-indigo-700 flex items-center gap-2 ${!selectedAnswer ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <i className="fas fa-check-circle text-sm" />
            Check Answer
          </button>
        ) : (
          <button
            onClick={onNext}
            className="btn-primary bg-indigo-600 hover:bg-indigo-700 flex items-center gap-2"
          >
            {isLastQuestion ? (
              <><i className="fas fa-paper-plane text-sm" /> Submit Quiz</>
            ) : (
              <><i className="fas fa-arrow-right text-sm" /> Next Question</>
            )}
          </button>
        )}
      </div>

      {/* End Quiz confirmation modal */}
      {showEndModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(4px)' }}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 animate-slide-up">
            <div className="flex items-center justify-center w-14 h-14 rounded-full bg-red-100 mx-auto mb-4">
              <i className="fas fa-flag-checkered text-red-500 text-xl" />
            </div>
            <h2 className="text-lg font-bold text-gray-900 text-center mb-1">End Quiz Early?</h2>
            <p className="text-gray-500 text-sm text-center mb-2">
              You've answered <span className="font-semibold text-gray-700">{answeredCount}</span> of{' '}
              <span className="font-semibold text-gray-700">{questions.length}</span> questions.
            </p>
            {answeredCount < questions.length && (
              <p className="text-amber-600 text-xs text-center bg-amber-50 rounded-lg px-3 py-2 mb-4">
                <i className="fas fa-exclamation-triangle mr-1" />
                Unanswered questions will be marked incorrect.
              </p>
            )}
            <div className="flex gap-3 mt-4">
              <button
                onClick={() => setShowEndModal(false)}
                className="flex-1 py-2.5 rounded-xl border-2 border-gray-200 text-gray-600 font-medium hover:bg-gray-50 transition text-sm"
              >
                Keep Going
              </button>
              <button
                onClick={() => { setShowEndModal(false); handleAutoSubmit(); }}
                disabled={submitting}
                className="flex-1 py-2.5 rounded-xl font-medium text-white text-sm transition-all active:scale-95 flex items-center justify-center gap-2"
                style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)' }}
              >
                {submitting
                  ? <><i className="fas fa-spinner fa-spin text-xs" /> Submitting…</>
                  : <><i className="fas fa-check text-xs" /> Submit Now</>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Exit Quiz modal */}
      {showExitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(4px)' }}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 animate-slide-up">
            <div className="flex items-center justify-center w-14 h-14 rounded-full bg-amber-100 mx-auto mb-4">
              <i className="fas fa-door-open text-amber-500 text-xl" />
            </div>
            <h2 className="text-lg font-bold text-gray-900 text-center mb-1">Exit Quiz?</h2>
            <p className="text-gray-500 text-sm text-center mb-3">
              Your progress will be <span className="font-semibold text-red-500">lost</span> if you leave now.
              You've answered <span className="font-semibold text-gray-700">{answeredCount}</span> of{' '}
              <span className="font-semibold text-gray-700">{questions.length}</span> questions.
            </p>
            <p className="text-amber-600 text-xs text-center bg-amber-50 rounded-lg px-3 py-2 mb-4">
              <i className="fas fa-exclamation-triangle mr-1" />
              No coins will be awarded if you exit without submitting.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowExitModal(false)}
                className="flex-1 py-2.5 rounded-xl border-2 border-gray-200 text-gray-600 font-medium hover:bg-gray-50 transition text-sm"
              >
                Stay in Quiz
              </button>
              <button
                onClick={() => navigate('/categories')}
                className="flex-1 py-2.5 rounded-xl font-medium text-white text-sm transition-all active:scale-95 flex items-center justify-center gap-2"
                style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}
              >
                <i className="fas fa-sign-out-alt text-xs" /> Exit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
