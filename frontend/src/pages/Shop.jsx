import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { purchaseItem, spinWheel } from '../services/userService';
import { SHOP_ITEMS } from '../utils/constants';

const ITEM_META = {
  spinWheel: {
    gradient: 'from-violet-500 to-purple-700',
    lightBg: 'bg-violet-50',
    border: 'border-violet-200',
    hoverBorder: 'hover:border-violet-400',
    iconBg: 'bg-violet-100',
    iconColor: 'text-violet-600',
    glow: 'shadow-violet-100',
    badge: 'bg-violet-100 text-violet-700',
    badgeLabel: 'Lucky Spin',
    faIcon: 'fas fa-dharmachakra',
    rewards: ['Coins', 'Hints', 'Freeze', 'Streak Shield'],
  },
  streakProtector: {
    gradient: 'from-orange-500 to-red-600',
    lightBg: 'bg-orange-50',
    border: 'border-orange-200',
    hoverBorder: 'hover:border-orange-400',
    iconBg: 'bg-orange-100',
    iconColor: 'text-orange-600',
    glow: 'shadow-orange-100',
    badge: 'bg-orange-100 text-orange-700',
    badgeLabel: 'Streak Guard',
    faIcon: 'fas fa-shield-halved',
    rewards: ['Saves 1 missed day', 'Keeps streak alive'],
  },
  hints: {
    gradient: 'from-amber-400 to-yellow-500',
    lightBg: 'bg-amber-50',
    border: 'border-amber-200',
    hoverBorder: 'hover:border-amber-400',
    iconBg: 'bg-amber-100',
    iconColor: 'text-amber-600',
    glow: 'shadow-amber-100',
    badge: 'bg-amber-100 text-amber-700',
    badgeLabel: 'In-Quiz Power',
    faIcon: 'fas fa-lightbulb',
    rewards: ['Removes 1 wrong option', 'Use during quiz'],
  },
  freezeTimer: {
    gradient: 'from-cyan-400 to-blue-500',
    lightBg: 'bg-cyan-50',
    border: 'border-cyan-200',
    hoverBorder: 'hover:border-cyan-400',
    iconBg: 'bg-cyan-100',
    iconColor: 'text-cyan-600',
    glow: 'shadow-cyan-100',
    badge: 'bg-cyan-100 text-cyan-700',
    badgeLabel: 'Time Stopper',
    faIcon: 'fas fa-snowflake',
    rewards: ['Pauses timer 15s', 'Use during quiz'],
  },
  hintPack: {
    gradient: 'from-yellow-400 to-orange-400',
    lightBg: 'bg-yellow-50',
    border: 'border-yellow-200',
    hoverBorder: 'hover:border-yellow-400',
    iconBg: 'bg-yellow-100',
    iconColor: 'text-yellow-600',
    glow: 'shadow-yellow-100',
    badge: 'bg-yellow-100 text-yellow-700',
    badgeLabel: 'Best Value',
    faIcon: 'fas fa-box-open',
    rewards: ['5 Hints at once', 'Save 15 coins vs single'],
  },
  coinMultiplier: {
    gradient: 'from-emerald-400 to-teal-600',
    lightBg: 'bg-emerald-50',
    border: 'border-emerald-200',
    hoverBorder: 'hover:border-emerald-400',
    iconBg: 'bg-emerald-100',
    iconColor: 'text-emerald-600',
    glow: 'shadow-emerald-100',
    badge: 'bg-emerald-100 text-emerald-700',
    badgeLabel: 'Coming Soon',
    faIcon: 'fas fa-coins',
    rewards: ['2× coins earned', 'Lasts 24 hours'],
  },
  extraLife: {
    gradient: 'from-rose-400 to-pink-600',
    lightBg: 'bg-rose-50',
    border: 'border-rose-200',
    hoverBorder: 'hover:border-rose-400',
    iconBg: 'bg-rose-100',
    iconColor: 'text-rose-600',
    glow: 'shadow-rose-100',
    badge: 'bg-rose-100 text-rose-700',
    badgeLabel: 'Coming Soon',
    faIcon: 'fas fa-heart',
    rewards: ['Skip 1 question', 'No wrong penalty'],
  },
  xpBooster: {
    gradient: 'from-indigo-500 to-blue-700',
    lightBg: 'bg-indigo-50',
    border: 'border-indigo-200',
    hoverBorder: 'hover:border-indigo-400',
    iconBg: 'bg-indigo-100',
    iconColor: 'text-indigo-600',
    glow: 'shadow-indigo-100',
    badge: 'bg-indigo-100 text-indigo-700',
    badgeLabel: 'Coming Soon',
    faIcon: 'fas fa-bolt',
    rewards: ['Double streak days', 'Next 3 sessions'],
  },
};

const SPIN_OUTCOMES = [
  { icon: 'fas fa-coins',         color: 'text-amber-500',  bg: 'bg-amber-50',  label: '10 Coins' },
  { icon: 'fas fa-coins',         color: 'text-amber-500',  bg: 'bg-amber-50',  label: '25 Coins' },
  { icon: 'fas fa-coins',         color: 'text-amber-500',  bg: 'bg-amber-50',  label: '50 Coins' },
  { icon: 'fas fa-lightbulb',     color: 'text-yellow-500', bg: 'bg-yellow-50', label: '1 Hint' },
  { icon: 'fas fa-snowflake',     color: 'text-cyan-500',   bg: 'bg-cyan-50',   label: '1 Freeze' },
  { icon: 'fas fa-shield-halved', color: 'text-orange-500', bg: 'bg-orange-50', label: 'Streak Shield' },
];

export default function Shop() {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(null);
  const [spinResult, setSpinResult] = useState(null);
  const [spinning, setSpinning] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const handlePurchase = async (itemId, e) => {
    e.preventDefault();

    if (itemId === 'spinWheel') {
      setLoading('spin');
      setSpinning(true);
      setSpinResult(null);
      try {
        const res = await spinWheel();
        setTimeout(() => {
          setSpinResult(res.reward);
          setSpinning(false);
          setLoading(null);
          if (res.user) updateUser({ ...user, ...res.user });
          const label = res.reward.type === 'coins' ? `${res.reward.value} coins` : res.reward.type;
          showToast(`🎉 You won: ${label}!`);
        }, 1200);
      } catch (err) {
        setSpinning(false);
        setLoading(null);
        showToast(err.response?.data?.message || 'Spin failed', 'error');
      }
      return;
    }

    setLoading(itemId);
    try {
      const qty = itemId === 'hintPack' ? 5 : 1;
      const purchaseId = itemId === 'hintPack' ? 'hints' : itemId;
      const res = await purchaseItem(purchaseId, qty);
      if (res.user) updateUser({ ...user, ...res.user });
      const item = SHOP_ITEMS.find((i) => i.id === itemId);
      showToast(`✅ ${item?.name} purchased!`);
    } catch (err) {
      showToast(err.response?.data?.message || 'Purchase failed', 'error');
    } finally {
      setLoading(null);
    }
  };

  const coins = user?.coins ?? 0;
  const shopItems = user?.shopItems || {};

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Toast */}
      {toast && (
        <div className={`fixed top-20 right-4 z-50 flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-xl text-sm font-semibold animate-slide-up transition-all ${
          toast.type === 'error' ? 'bg-red-500 text-white' : 'bg-gray-900 text-white'
        }`}>
          {toast.msg}
        </div>
      )}

      {/* Hero banner */}
      <div
        className="w-full relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #4361ee 0%, #3a0ca3 100%)' }}
      >
        <div className="absolute -top-16 -right-16 w-72 h-72 rounded-full opacity-10 bg-white pointer-events-none" />
        <div className="absolute -bottom-20 -left-10 w-80 h-80 rounded-full opacity-10 bg-white pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-10 py-12">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 border border-white/25 text-white/80 text-sm font-medium mb-4">
                <i className="fas fa-store text-xs" /> Power-Up Shop
              </div>
              <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight mb-2">Shop</h1>
              <p className="text-white/65 text-base max-w-md">
                Spend your coins on power-ups to gain an edge in your quizzes. Every coin counts!
              </p>
            </div>

            {/* Coin balance card */}
            <div className="flex-shrink-0 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl px-6 py-5 flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-amber-400 flex items-center justify-center shadow-lg flex-shrink-0">
                <i className="fas fa-coins text-white text-2xl" />
              </div>
              <div>
                <p className="text-white/60 text-sm font-medium">Your Balance</p>
                <p className="text-white font-extrabold text-3xl leading-none">{coins}</p>
                <p className="text-white/50 text-xs mt-0.5">coins available</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 sm:px-10 py-10">

        {/* Inventory strip */}
        {(shopItems.hints > 0 || shopItems.freezeTimer > 0 || shopItems.streakProtector > 0) && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-5 mb-8">
            <h2 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4 flex items-center gap-2">
              <i className="fas fa-box-open text-primary-400" /> Your Inventory
            </h2>
            <div className="flex flex-wrap gap-3">
              {shopItems.hints > 0 && (
                <div className="flex items-center gap-2.5 bg-amber-50 border border-amber-100 px-4 py-2.5 rounded-xl">
                  <i className="fas fa-lightbulb text-amber-500" />
                  <span className="text-amber-800 font-semibold text-sm">{shopItems.hints} Hint{shopItems.hints !== 1 ? 's' : ''}</span>
                </div>
              )}
              {shopItems.freezeTimer > 0 && (
                <div className="flex items-center gap-2.5 bg-cyan-50 border border-cyan-100 px-4 py-2.5 rounded-xl">
                  <i className="fas fa-snowflake text-cyan-500" />
                  <span className="text-cyan-800 font-semibold text-sm">{shopItems.freezeTimer} Freeze{shopItems.freezeTimer !== 1 ? 's' : ''}</span>
                </div>
              )}
              {shopItems.streakProtector > 0 && (
                <div className="flex items-center gap-2.5 bg-orange-50 border border-orange-100 px-4 py-2.5 rounded-xl">
                  <i className="fas fa-shield-halved text-orange-500" />
                  <span className="text-orange-800 font-semibold text-sm">{shopItems.streakProtector} Streak Shield{shopItems.streakProtector !== 1 ? 's' : ''}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Shop grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {SHOP_ITEMS.map((item) => {
            const meta = ITEM_META[item.id];
            const canAfford = coins >= item.cost;
            const isSpinner = item.id === 'spinWheel';
            const isLoading = loading === item.id || (isSpinner && loading === 'spin');
            const isComingSoon = !!item.comingSoon;

            return (
              <div
                key={item.id}
                className={`group bg-white rounded-2xl border-2 transition-all duration-200 overflow-hidden flex flex-col
                  ${isComingSoon ? 'opacity-75 grayscale-[30%]' : 'hover:-translate-y-1 hover:shadow-xl'}
                  ${meta.border} ${!isComingSoon ? meta.hoverBorder : ''} ${meta.glow}
                  ${!canAfford && !isComingSoon ? 'opacity-70' : ''}`}
              >
                {/* Top gradient banner */}
                <div className={`relative h-32 bg-gradient-to-br ${meta.gradient} flex items-center justify-center overflow-hidden`}>
                  <div className="absolute -top-4 -right-4 w-20 h-20 rounded-full bg-white opacity-10" />
                  <div className="absolute -bottom-6 -left-4 w-24 h-24 rounded-full bg-white opacity-10" />
                  <i className={`${meta.faIcon} text-white text-5xl relative z-10 drop-shadow-lg ${!isComingSoon ? 'group-hover:scale-110' : ''} transition-transform duration-300`} />
                  {/* Badge */}
                  <span className={`absolute top-3 right-3 text-xs font-bold px-2.5 py-1 rounded-full border border-white/30
                    ${isComingSoon ? 'bg-gray-800/60 text-white' : 'bg-white/20 text-white'}`}>
                    {isComingSoon ? '🔒 Coming Soon' : meta.badgeLabel}
                  </span>
                </div>

                {/* Body */}
                <div className="p-5 flex-1 flex flex-col">
                  <h2 className="text-lg font-extrabold text-gray-900 mb-1">{item.name}</h2>
                  <p className="text-gray-500 text-sm leading-relaxed mb-4 flex-1">{item.description}</p>

                  {/* Reward tags */}
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {meta.rewards.map((r) => (
                      <span key={r} className={`text-xs font-medium px-2 py-0.5 rounded-full ${meta.badge}`}>
                        {r}
                      </span>
                    ))}
                  </div>

                  {/* Price */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      {item.cost === 0 ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 font-bold text-sm">
                          <i className="fas fa-gift text-xs" /> Free
                        </span>
                      ) : (
                        <>
                          <div className="w-7 h-7 rounded-full bg-amber-100 flex items-center justify-center">
                            <i className="fas fa-coins text-amber-500 text-xs" />
                          </div>
                          <span className="font-extrabold text-gray-900 text-lg">{item.cost}</span>
                          <span className="text-gray-400 text-sm">coins</span>
                        </>
                      )}
                    </div>
                    {!canAfford && !isComingSoon && item.cost > 0 && (
                      <span className="text-xs text-red-500 font-semibold flex items-center gap-1">
                        <i className="fas fa-lock text-[10px]" /> Need {item.cost - coins} more
                      </span>
                    )}
                  </div>

                  {/* Buy button */}
                  {isComingSoon ? (
                    <div className="w-full py-3 rounded-xl font-bold text-sm bg-gray-100 text-gray-400 text-center cursor-not-allowed flex items-center justify-center gap-2">
                      <i className="fas fa-clock text-xs" /> Coming Soon
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => handlePurchase(item.id, e)}
                      disabled={!canAfford || isLoading}
                      className={`w-full py-3 rounded-xl font-bold text-sm transition-all duration-200 flex items-center justify-center gap-2 active:scale-95
                        ${canAfford && !isLoading
                          ? 'text-white shadow-md hover:opacity-90'
                          : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        }`}
                      style={canAfford && !isLoading ? { background: `linear-gradient(135deg, #4361ee, #3a0ca3)` } : {}}
                    >
                      {isLoading ? (
                        <><i className="fas fa-spinner fa-spin text-xs" /> Processing…</>
                      ) : isSpinner ? (
                        <><i className="fas fa-dharmachakra text-xs" /> Spin Now</>
                      ) : item.id === 'hintPack' ? (
                        <><i className="fas fa-box-open text-xs" /> Buy Pack (5 Hints)</>
                      ) : (
                        <><i className="fas fa-shopping-cart text-xs" /> Buy Now</>
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Spin result */}
        {(spinning || spinResult) && (
          <div className="mt-8 bg-white rounded-2xl border border-gray-100 shadow-card p-8">
            <h2 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
              <i className="fas fa-dharmachakra text-violet-500" /> Spin Result
            </h2>

            {spinning ? (
              <div className="flex flex-col items-center gap-4 py-6">
                <div className="w-20 h-20 rounded-full border-4 border-violet-200 border-t-violet-500 animate-spin" />
                <p className="text-gray-500 font-medium">Spinning the wheel…</p>
              </div>
            ) : spinResult && !spinResult.error ? (
              <div className="flex flex-col items-center gap-4">
                <div className="w-20 h-20 rounded-full bg-amber-50 border-4 border-amber-200 flex items-center justify-center">
                  <i className="fas fa-gift text-amber-500 text-3xl" />
                </div>
                <div className="text-center">
                  <p className="text-gray-500 text-sm mb-1">You won</p>
                  <p className="text-3xl font-extrabold text-gray-900">
                    {spinResult.type === 'coins'
                      ? `🪙 ${spinResult.value} Coins`
                      : spinResult.type === 'hint'
                      ? '💡 1 Hint'
                      : spinResult.type === 'freeze'
                      ? '❄️ 1 Freeze'
                      : '🛡️ Streak Shield'}
                  </p>
                </div>
                <button
                  onClick={() => setSpinResult(null)}
                  className="text-sm text-gray-400 hover:text-gray-600 transition-colors"
                >
                  Dismiss
                </button>
              </div>
            ) : spinResult?.error ? (
              <p className="text-red-500 text-center font-medium">{spinResult.error}</p>
            ) : null}

            {/* Possible outcomes */}
            {!spinning && (
              <div className="mt-8 pt-6 border-t border-gray-100">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Possible Outcomes</p>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                  {SPIN_OUTCOMES.map((o, i) => (
                    <div key={i} className={`flex flex-col items-center gap-2 p-3 rounded-xl ${o.bg} border border-gray-100`}>
                      <i className={`${o.icon} ${o.color} text-lg`} />
                      <span className="text-xs font-semibold text-gray-600 text-center leading-tight">{o.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Info strip */}
        <div className="mt-8 bg-white rounded-2xl border border-gray-100 shadow-card p-5">
          <h3 className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
            <i className="fas fa-circle-info text-primary-400" /> How power-ups work
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { icon: 'fas fa-lightbulb', color: 'text-amber-500', title: 'Hints', desc: 'Tap 💡 during a quiz to eliminate one wrong answer option.' },
              { icon: 'fas fa-snowflake', color: 'text-cyan-500',  title: 'Freeze Timer', desc: 'Tap ⏸️ during a quiz to pause the countdown for 15 seconds.' },
              { icon: 'fas fa-shield-halved', color: 'text-orange-500', title: 'Streak Protector', desc: 'Automatically saves your streak if you miss a day of quizzing.' },
            ].map((tip, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <i className={`${tip.icon} ${tip.color} text-sm`} />
                </div>
                <div>
                  <p className="font-semibold text-gray-800 text-sm">{tip.title}</p>
                  <p className="text-gray-500 text-xs leading-relaxed mt-0.5">{tip.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
