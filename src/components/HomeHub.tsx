import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { motion } from 'framer-motion';
import { Check, Dices, Volume2, VolumeX } from 'lucide-react';
import {
  COMING_SOON_TOASTS,
  GAMES_REGISTRY,
  type GameEntry,
} from '../data/gamesRegistry';
import {
  EASTER_EGGS_LIST,
  loadDiscoveredEggs,
  matchSecretKeywordBuffer,
  unlockEasterEgg,
  type EasterEggDefinition,
  type EasterEggId,
} from '../utils/easterEggs';
import { toPersianDigits } from '../utils/persian';
import { playFanfare, playPop, playPress, playWhoosh } from '../utils/sound';
import { BoredomSmartLab } from './BoredomSmartLab';
import { ConfettiCanvas } from './ConfettiCanvas';
import { EasterEggsModal } from './EasterEggsModal';

interface HomeHubProps {
  muted: boolean;
  onToggleMute: () => void;
  completedGameIds: string[];
  onSelectGame: (slug: string) => void;
}

const gridContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.04,
    },
  },
};

const cardItemVariants = {
  hidden: { opacity: 0, y: 24, scale: 0.96 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: 'spring' as const,
      stiffness: 320,
      damping: 24,
    },
  },
};

export function HomeHub({
  muted,
  onToggleMute,
  completedGameIds,
  onSelectGame,
}: HomeHubProps) {
  const [logoClicks, setLogoClicks] = useState(0);
  const [showLogoEasterEgg, setShowLogoEasterEgg] = useState(false);
  const [shakingCardId, setShakingCardId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [celebrationRun, setCelebrationRun] = useState(0);

  // 5 Secret Easter Eggs state
  const [discoveredEggs, setDiscoveredEggs] = useState<EasterEggId[]>(() =>
    loadDiscoveredEggs()
  );
  const [secretBookOpen, setSecretBookOpen] = useState(false);
  const [eggBanner, setEggBanner] = useState<EasterEggDefinition | null>(null);
  const [cardsDancing, setCardsDancing] = useState(false);
  const [zeroGravity, setZeroGravity] = useState(false);
  const [showDevTeaNote, setShowDevTeaNote] = useState(false);
  const [showPeekingRedDot, setShowPeekingRedDot] = useState(false);
  const [redDotSparkle, setRedDotSparkle] = useState(false);

  const logoTimerRef = useRef<number | null>(null);
  const logoResetTimerRef = useRef<number | null>(null);
  const trophyClicksRef = useRef(0);
  const trophyTimerRef = useRef<number | null>(null);
  const shakeTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const eggBannerTimerRef = useRef<number | null>(null);
  const danceTimerRef = useRef<number | null>(null);
  const zeroGravTimerRef = useRef<number | null>(null);
  const heroPressTimerRef = useRef<number | null>(null);
  const devTeaTimerRef = useRef<number | null>(null);
  const sparkleTimerRef = useRef<number | null>(null);
  const keyBufferRef = useRef('');
  const toastIndexRef = useRef(0);

  const activeGames = GAMES_REGISTRY.filter((g) => g.status === 'active');
  const completedCount = completedGameIds.length;
  const totalGamesCount = GAMES_REGISTRY.length;
  const allCompleted = totalGamesCount > 0 && completedCount >= totalGamesCount;

  const showFloatingToast = useCallback((msg: string, durationMs = 3400) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, durationMs);
  }, []);

  const triggerEggDiscovery = useCallback(
    (eggId: EasterEggId, soundMode: 'fanfare' | 'pop' = 'fanfare') => {
      setDiscoveredEggs((prev) => {
        const res = unlockEasterEgg(prev, eggId);
        if (res.newlyDiscovered) {
          if (soundMode === 'fanfare') {
            playFanfare();
          } else {
            playPop();
          }
          setEggBanner(res.egg);
          if (eggBannerTimerRef.current !== null) {
            window.clearTimeout(eggBannerTimerRef.current);
          }
          eggBannerTimerRef.current = window.setTimeout(() => {
            setEggBanner(null);
          }, 4800);
        }
        return res.discovered;
      });
    },
    []
  );

  const activateZeroGravity = useCallback(() => {
    playWhoosh();
    setZeroGravity(true);
    triggerEggDiscovery('zero-gravity', 'fanfare');
    if (zeroGravTimerRef.current !== null) {
      window.clearTimeout(zeroGravTimerRef.current);
    }
    zeroGravTimerRef.current = window.setTimeout(() => {
      setZeroGravity(false);
    }, 4000);
  }, [triggerEggDiscovery]);

  const handleReplayCelebration = () => {
    playFanfare();
    setCelebrationRun((prev) => prev + 1);
  };

  useEffect(() => {
    // Egg 5: Sneaky red dot peeks up after 20s on Home Hub
    const peekTimer = window.setTimeout(() => {
      setShowPeekingRedDot(true);
    }, 20000);

    return () => {
      window.clearTimeout(peekTimer);
      if (logoTimerRef.current !== null) window.clearTimeout(logoTimerRef.current);
      if (logoResetTimerRef.current !== null) window.clearTimeout(logoResetTimerRef.current);
      if (trophyTimerRef.current !== null) window.clearTimeout(trophyTimerRef.current);
      if (shakeTimerRef.current !== null) window.clearTimeout(shakeTimerRef.current);
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
      if (eggBannerTimerRef.current !== null) window.clearTimeout(eggBannerTimerRef.current);
      if (danceTimerRef.current !== null) window.clearTimeout(danceTimerRef.current);
      if (zeroGravTimerRef.current !== null) window.clearTimeout(zeroGravTimerRef.current);
      if (heroPressTimerRef.current !== null) window.clearTimeout(heroPressTimerRef.current);
      if (devTeaTimerRef.current !== null) window.clearTimeout(devTeaTimerRef.current);
      if (sparkleTimerRef.current !== null) window.clearTimeout(sparkleTimerRef.current);
    };
  }, []);

  // Egg 3 (Desktop): Listen for typing "bikari" or "بیکاری" outside text inputs
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (secretBookOpen) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key.length !== 1) return;

      const nextBuf = (keyBufferRef.current + e.key).slice(-16);
      keyBufferRef.current = nextBuf;
      if (matchSecretKeywordBuffer(nextBuf)) {
        keyBufferRef.current = '';
        activateZeroGravity();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activateZeroGravity, secretBookOpen]);

  // Egg 1: 3 clicks -> witty logo tooltip; 5 consecutive clicks -> Confetti + Card Dance + Egg 1
  const handleLogoClick = () => {
    playPop();
    const next = logoClicks + 1;
    if (logoResetTimerRef.current !== null) {
      window.clearTimeout(logoResetTimerRef.current);
    }

    if (next === 3) {
      setShowLogoEasterEgg(true);
      if (logoTimerRef.current !== null) window.clearTimeout(logoTimerRef.current);
      logoTimerRef.current = window.setTimeout(() => {
        setShowLogoEasterEgg(false);
      }, 4500);
    }

    if (next >= 5) {
      setLogoClicks(0);
      setShowLogoEasterEgg(false);
      setCelebrationRun((prev) => prev + 1);
      setCardsDancing(false);
      window.requestAnimationFrame(() => setCardsDancing(true));
      if (danceTimerRef.current !== null) window.clearTimeout(danceTimerRef.current);
      danceTimerRef.current = window.setTimeout(() => {
        setCardsDancing(false);
      }, 1500);
      playFanfare();
      triggerEggDiscovery('logo-breaker', 'fanfare');
    } else {
      setLogoClicks(next);
      logoResetTimerRef.current = window.setTimeout(() => {
        setLogoClicks(0);
      }, 2600);
    }
  };

  // Egg 2: 5 clicks on 🏆 X از ۶ progress capsule -> cheeky cheat toast + Egg 2
  const handleProgressBadgeClick = () => {
    playPop();
    const next = trophyClicksRef.current + 1;
    if (trophyTimerRef.current !== null) window.clearTimeout(trophyTimerRef.current);

    if (next >= 5) {
      trophyClicksRef.current = 0;
      showFloatingToast(
        'می‌خواستی با کلیک رو جام تقلب کنی؟ نه بابا، باید بازی‌ها رو خودت تموم کنی! 😜',
        4200
      );
      triggerEggDiscovery('cheat-hunter', 'pop');
    } else {
      trophyClicksRef.current = next;
      trophyTimerRef.current = window.setTimeout(() => {
        trophyClicksRef.current = 0;
      }, 2600);
    }
  };

  // Egg 3 (Mobile & Desktop): 1.2s Long-Press on main hero title
  const handleHeroPointerDown = () => {
    if (heroPressTimerRef.current !== null) {
      window.clearTimeout(heroPressTimerRef.current);
    }
    heroPressTimerRef.current = window.setTimeout(() => {
      heroPressTimerRef.current = null;
      activateZeroGravity();
    }, 1200);
  };

  const cancelHeroLongPress = () => {
    if (heroPressTimerRef.current !== null) {
      window.clearTimeout(heroPressTimerRef.current);
      heroPressTimerRef.current = null;
    }
  };

  // Egg 4: Tiny quiet teacup icon in footer corner
  const handleSecretTeaClick = () => {
    playPop();
    setShowDevTeaNote(true);
    if (devTeaTimerRef.current !== null) window.clearTimeout(devTeaTimerRef.current);
    devTeaTimerRef.current = window.setTimeout(() => {
      setShowDevTeaNote(false);
    }, 6500);
    triggerEggDiscovery('tea-regular', 'fanfare');
  };

  // Egg 5: Cheeky mysterious red dot
  const handleSecretRedDotClick = () => {
    playPop();
    setRedDotSparkle(true);
    setShowPeekingRedDot(false);
    setCelebrationRun((prev) => prev + 1);
    if (sparkleTimerRef.current !== null) window.clearTimeout(sparkleTimerRef.current);
    sparkleTimerRef.current = window.setTimeout(() => {
      setRedDotSparkle(false);
    }, 900);
    triggerEggDiscovery('keen-spotter', 'fanfare');
  };

  const handleRandomGame = () => {
    if (activeGames.length === 0) return;
    playPress();
    const picked = activeGames[Math.floor(Math.random() * activeGames.length)];
    onSelectGame(picked.slug);
  };

  const triggerComingSoonToast = (cardId?: string) => {
    playPop();
    if (cardId) {
      setShakingCardId(null);
      window.requestAnimationFrame(() => {
        setShakingCardId(cardId);
      });
      if (shakeTimerRef.current !== null) window.clearTimeout(shakeTimerRef.current);
      shakeTimerRef.current = window.setTimeout(() => {
        setShakingCardId(null);
      }, 420);
    }

    const msg =
      COMING_SOON_TOASTS[toastIndexRef.current % COMING_SOON_TOASTS.length];
    toastIndexRef.current += 1;
    setToastMessage(msg);

    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  };

  const handleCardClick = (game: GameEntry) => {
    if (game.status === 'active') {
      playPress();
      onSelectGame(game.slug);
    } else {
      triggerComingSoonToast(game.id);
    }
  };

  return (
    <div className="min-h-screen bikar-dot-grid flex flex-col">
      {celebrationRun > 0 && <ConfettiCanvas key={celebrationRun} active={true} />}

      {/* Top Secret Easter Egg Discovery Banner */}
      {eggBanner && (
        <div
          role="status"
          aria-live="polite"
          data-testid="easter-egg-banner"
          className="fixed top-20 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-md flex justify-center"
        >
          <div className="animate-bikar-pop w-full bg-gradient-to-l from-violet-950 via-purple-900 to-violet-950 text-white px-4 py-3 rounded-2xl shadow-2xl border-2 border-amber-400/80 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="text-2xl shrink-0" aria-hidden="true">
                {eggBanner.emoji}
              </span>
              <div className="min-w-0">
                <div className="text-xs font-black text-amber-300">
                  🥚 راز مخفی کشف شد! ({toPersianDigits(discoveredEggs.length)} از {toPersianDigits(EASTER_EGGS_LIST.length)})
                </div>
                <div className="text-sm font-black truncate">{eggBanner.title}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                playPop();
                setEggBanner(null);
                setSecretBookOpen(true);
              }}
              className="shrink-0 px-3 py-1.5 rounded-xl bg-amber-300 hover:bg-amber-200 text-amber-950 text-xs font-black cursor-pointer"
            >
              دفترچه اسرار
            </button>
          </div>
        </div>
      )}

      {/* Redesigned Sticky Frosted Header */}
      <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-md border-b border-[#111827]/10">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
          {/* Right Side (RTL): Composite Playful Logo «بیکاری» */}
          <div className="relative flex items-center shrink-0">
            <button
              type="button"
              onClick={handleLogoClick}
              aria-label="لوگوی بیکاری"
              className="group inline-flex items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 rounded-2xl px-1 py-1 cursor-pointer select-none whitespace-nowrap shrink-0"
            >
              {/* Playful 3D Sticker Badge Icon */}
              <span className="relative inline-flex items-center justify-center w-10 h-10 rounded-2xl bg-gradient-to-br from-rose-100 via-orange-100 to-amber-100 border-2 border-[#111827]/15 shadow-[0_3px_0_0_rgba(17,24,39,0.12)] transition-transform duration-300 spring-transition group-hover:-rotate-6 group-hover:-translate-y-0.5 group-active:translate-y-0.5">
                <svg
                  viewBox="0 0 36 36"
                  fill="none"
                  className="w-7 h-7"
                  aria-hidden="true"
                >
                  <ellipse cx="18" cy="24" rx="12" ry="5.5" fill="#94A3B8" stroke="#1E293B" strokeWidth="2" />
                  <path
                    d="M9 17.5 V22 C9 24.4 13 26.2 18 26.2 C23 26.2 27 24.4 27 22 V17.5 Z"
                    fill="#B91C1C"
                    stroke="#1E293B"
                    strokeWidth="2"
                  />
                  <ellipse cx="18" cy="17" rx="9" ry="5.5" fill="#EF4444" stroke="#1E293B" strokeWidth="2" />
                  <ellipse
                    cx="14.5"
                    cy="15"
                    rx="3"
                    ry="1.3"
                    transform="rotate(-18 14.5 15)"
                    fill="#FFFFFF"
                    fillOpacity="0.85"
                  />
                  <path d="M18 6 V9" stroke="#F97316" strokeWidth="2.2" strokeLinecap="round" />
                  <path d="M9 8.5 L11.5 10.5" stroke="#F97316" strokeWidth="2.2" strokeLinecap="round" />
                  <path d="M27 8.5 L24.5 10.5" stroke="#F97316" strokeWidth="2.2" strokeLinecap="round" />
                </svg>
              </span>

              {/* Wordmark + Hand-Drawn Squiggly Underline */}
              <span className="relative inline-flex flex-col items-start leading-none">
                <span className="text-2xl font-black tracking-tight text-[#111827] leading-none">
                  بیکاری
                </span>
                <svg
                  viewBox="0 0 88 10"
                  fill="none"
                  className="w-[74px] h-[9px] -mt-0.5 text-rose-500"
                  aria-hidden="true"
                >
                  <path
                    d="M2 6.5 C12 2, 22 9, 34 5 C46 1.5, 56 8.5, 68 4.5 C76 2, 82 5.5, 86 4"
                    stroke="url(#bikari-squiggle)"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                  />
                  <defs>
                    <linearGradient id="bikari-squiggle" x1="2" y1="5" x2="86" y2="5" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#F43F5E" />
                      <stop offset="1" stopColor="#F97316" />
                    </linearGradient>
                  </defs>
                </svg>
              </span>
            </button>

            {showLogoEasterEgg && (
              <div
                role="status"
                data-testid="logo-easter-egg"
                className="animate-bikar-pop absolute top-full right-0 mt-2.5 w-64 sm:w-72 bg-[#111827] text-white text-xs sm:text-sm font-semibold px-3.5 py-2.5 rounded-2xl shadow-lg z-40"
              >
                بازی‌ها پایینن، چرا روی لوگو کلیک می‌کنی؟
              </div>
            )}
          </div>

          {/* Left Side (RTL): Minimal Single-Line Tools */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* Progress Counter Capsule (5 clicks -> Egg 2) */}
            <button
              type="button"
              onClick={handleProgressBadgeClick}
              data-testid="header-progress"
              data-all-completed={allCompleted ? 'true' : 'false'}
              aria-label={`پیشرفت: ${toPersianDigits(completedCount)} از ${toPersianDigits(totalGamesCount)} بازی تکمیل‌شده`}
              className={`inline-flex items-center gap-1.5 min-h-[40px] px-2.5 sm:px-3.5 py-1.5 rounded-2xl border-2 text-xs sm:text-sm font-extrabold tabular-nums whitespace-nowrap shrink-0 select-none transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                allCompleted
                  ? 'bg-gradient-to-l from-amber-300 via-yellow-200 to-amber-300 border-amber-500 text-amber-950 shadow-[0_0_18px_rgba(245,158,11,0.45)]'
                  : 'bg-amber-50 border-amber-200/90 text-amber-900 hover:border-amber-400'
              }`}
            >
              <span aria-hidden="true">{allCompleted ? '👑' : '🏆'}</span>
              <span>
                {toPersianDigits(completedCount)} از {toPersianDigits(totalGamesCount)}
              </span>
            </button>

            {/* Lucky Random Game Button */}
            <button
              type="button"
              onClick={handleRandomGame}
              data-testid="lucky-game-btn"
              aria-label="انتخاب شانسی یک بازی"
              title="بازی شانسی"
              className="tactile-btn inline-flex items-center justify-center gap-1.5 min-w-[40px] min-h-[40px] px-2.5 sm:px-3.5 py-1.5 rounded-2xl bg-white border-2 border-[#111827]/12 hover:border-[#111827]/35 text-[#111827] text-xs sm:text-sm font-extrabold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Dices className="w-4 h-4 text-orange-500 shrink-0" />
              <span className="hidden sm:inline">شانسی</span>
            </button>

            {/* Mute / Unmute Button */}
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'وصل کردن صدا' : 'قطع کردن صدا'}
              aria-pressed={muted}
              className="tactile-btn inline-flex items-center justify-center gap-1.5 min-w-[40px] min-h-[40px] px-2.5 sm:px-3.5 py-1.5 rounded-2xl bg-white border-2 border-[#111827]/12 hover:border-[#111827]/35 text-[#111827] text-xs sm:text-sm font-extrabold whitespace-nowrap shrink-0 cursor-pointer"
            >
              {muted ? (
                <>
                  <VolumeX className="w-4 h-4 text-red-600 shrink-0" />
                  <span className="hidden sm:inline">صدا قطع</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="hidden sm:inline">صدا وصل</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-16">
        {/* Compact Hero (Long-Press 1.2s on heading -> Egg 3 Zero Gravity!) */}
        <section className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
          <h1
            data-testid="hero-headline"
            onPointerDown={handleHeroPointerDown}
            onPointerUp={cancelHeroLongPress}
            onPointerLeave={cancelHeroLongPress}
            onPointerCancel={cancelHeroLongPress}
            className="text-3xl sm:text-5xl font-black text-[#111827] leading-[1.25] tracking-tight [text-wrap:balance] select-none"
          >
            جایی برای تلف کردن وقت به شکل حرفه‌ای!
          </h1>
          <p className="mt-4 text-base sm:text-lg text-[#4B5563] font-semibold leading-relaxed">
            وقتی کارای مهمت می‌تونن منتظر بمونن!
          </p>
        </section>

        {/* 6-of-6 President Golden Celebration Banner */}
        {allCompleted && (
          <motion.section
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            data-testid="president-celebration-banner"
            aria-label="جشن تکمیل همه بازی‌های بیکاری"
            className="mb-8 sm:mb-10 rounded-3xl bg-gradient-to-l from-amber-200 via-yellow-100 to-amber-200 border-[2.5px] border-amber-500 shadow-[0_6px_0_0_rgba(217,119,6,0.25),0_16px_32px_-12px_rgba(245,158,11,0.35)] px-5 py-4 sm:px-7 sm:py-5 flex flex-col sm:flex-row items-center justify-between gap-4"
          >
            <p className="text-center sm:text-right text-sm sm:text-lg font-black text-amber-950 leading-relaxed">
              👑 تبریک! هر {toPersianDigits(totalGamesCount)} بازی بیکاری رو تموم کردی — تو رسماً رئیس‌جمهور بیکاری هستی!
            </p>
            <button
              type="button"
              onClick={handleReplayCelebration}
              data-testid="replay-celebration-btn"
              className="tactile-btn shrink-0 min-h-[44px] px-5 py-2.5 rounded-2xl bg-amber-950 hover:bg-amber-900 text-amber-100 font-black text-xs sm:text-sm whitespace-nowrap shadow-[0_3px_0_0_rgba(120,53,15,0.45)] cursor-pointer"
            >
              پخش دوباره جشن 🎉
            </button>
          </motion.section>
        )}

        {/* 6-Card Game Grid with Framer Motion Staggered Entrance */}
        <section
          aria-label="فهرست بازی‌های بیکاری"
          data-zero-gravity={zeroGravity ? 'true' : 'false'}
          data-cards-dancing={cardsDancing ? 'true' : 'false'}
        >
          <motion.div
            variants={gridContainerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7"
          >
            {GAMES_REGISTRY.map((game, cardIdx) => {
              const isActive = game.status === 'active';
              const isCompleted = completedGameIds.includes(game.id);
              const isShaking = shakingCardId === game.id;
              const Illustration = game.Icon;
              const zgStyle: CSSProperties | undefined = zeroGravity
                ? ({
                    '--zg-x': `${(cardIdx % 2 === 0 ? 1 : -1) * (8 + (cardIdx % 3) * 5)}px`,
                    '--zg-y': `${-16 - (cardIdx % 3) * 8}px`,
                    '--zg-r': `${(cardIdx % 2 === 0 ? -1 : 1) * (3.5 + (cardIdx % 3) * 2)}deg`,
                    animationDelay: `${cardIdx * 90}ms`,
                  } as CSSProperties)
                : cardsDancing
                ? { animationDelay: `${cardIdx * 70}ms` }
                : undefined;

              return (
                <div
                  key={game.id}
                  style={zgStyle}
                  className={
                    zeroGravity
                      ? 'animate-zero-gravity'
                      : cardsDancing
                      ? 'animate-card-dance'
                      : ''
                  }
                >
                <motion.button
                  type="button"
                  variants={cardItemVariants}
                  whileHover={{ y: -5, scale: 1.015 }}
                  whileTap={{ y: 2, scale: 0.99 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                  onClick={() => handleCardClick(game)}
                  data-testid={`game-card-${game.id}`}
                  className={`group text-right w-full h-full bg-white rounded-3xl border-2 p-4 flex flex-col justify-between cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-red-400/50 shadow-[0_5px_0_0_rgba(17,24,39,0.08),0_12px_24px_-12px_rgba(17,24,39,0.14)] hover:shadow-[0_9px_0_0_rgba(17,24,39,0.1),0_18px_30px_-12px_rgba(17,24,39,0.18)] ${
                    isActive
                      ? 'border-[#111827]/15 hover:border-red-500/70'
                      : 'border-[#111827]/10 opacity-95 hover:opacity-100'
                  } ${isShaking ? 'animate-bikar-shake' : ''}`}
                >
                  {/* Illustration Stage */}
                  <div
                    className="relative w-full aspect-[16/10] rounded-2xl overflow-hidden flex items-center justify-center p-3 border border-[#111827]/6"
                    style={{ backgroundColor: game.cardBg }}
                  >
                    <div
                      className={`w-full h-full flex items-center justify-center transition-transform duration-300 spring-transition ${
                        isActive ? 'group-hover:scale-105' : 'group-hover:scale-[1.03]'
                      }`}
                    >
                      <Illustration className="w-full h-full max-w-[230px]" />
                    </div>

                    {/* Completed Golden Stamp (from localStorage) */}
                    {isCompleted && (
                      <span
                        data-testid={`completed-stamp-${game.id}`}
                        className="absolute top-3 left-3 -rotate-6 inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-100 border-2 border-amber-500 text-amber-900 text-xs font-black shadow-sm"
                      >
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                        تکمیل شد
                      </span>
                    )}
                  </div>

                  {/* Card Typography */}
                  <div className="pt-4 px-1 pb-1 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="text-xl font-black text-[#111827] leading-snug">
                          {game.title}
                        </h2>
                        <span
                          className={`text-xs font-extrabold whitespace-nowrap shrink-0 ${
                            isActive ? 'text-red-600' : 'text-[#6B7280]'
                          }`}
                        >
                          {isActive ? 'قابل بازی ←' : 'به‌زودی'}
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-[#4B5563] leading-relaxed">
                        {game.subtitle}
                      </p>
                    </div>
                  </div>
                </motion.button>
                </div>
              );
            })}
          </motion.div>
        </section>

        {/* Offline Smart Lab & Weird Facts */}
        <BoredomSmartLab
          onLaunchGame={onSelectGame}
          onComingSoonClick={() => triggerComingSoonToast()}
        />
      </main>

      {/* Minimal Footer with Secret Triggers & Conditional Secret Book Capsule */}
      <footer className="relative border-t border-[#111827]/8 py-6 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Tiny Quiet Teacup Icon (Egg 4) */}
          <div className="relative flex items-center gap-2">
            <button
              type="button"
              onClick={handleSecretTeaClick}
              data-testid="secret-tea-btn"
              aria-label="فنجون چای مخفی"
              title="چای تازه‌دم..."
              className="w-8 h-8 rounded-full inline-flex items-center justify-center text-sm opacity-45 hover:opacity-100 hover:bg-amber-50 transition-all cursor-pointer select-none"
            >
              ☕
            </button>

            {showDevTeaNote && (
              <div
                role="status"
                data-testid="dev-tea-note"
                className="animate-bikar-pop absolute bottom-full right-0 mb-2.5 w-72 sm:w-80 bg-amber-50 text-amber-950 border-2 border-amber-400 rounded-2xl p-3.5 shadow-xl text-xs sm:text-sm font-bold leading-relaxed z-40"
              >
                <div className="font-black text-amber-900 mb-1">
                  ☕ یادداشت محرمانه از آبدارخونه برنامه‌نویس:
                </div>
                هیس! به کسی نگو ولی منم وقتی این سایت رو می‌ساختم شدیداً بیکار بودم!
              </div>
            )}
          </div>

          {/* Center Brand Copy + Conditional Secret Book Capsule */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <p className="text-xs sm:text-sm text-[#4B5563] font-medium text-center">
              بیکاری • ساخته‌شده برای لحظات طلایی وقت‌کشی حرفه‌ای
            </p>

            {discoveredEggs.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  playPop();
                  setSecretBookOpen(true);
                }}
                data-testid="secret-book-trigger"
                className="tactile-btn inline-flex items-center gap-1.5 px-3 py-1 rounded-2xl bg-gradient-to-l from-violet-100 via-purple-50 to-amber-100 border-2 border-violet-400/80 text-violet-950 text-xs font-black tabular-nums cursor-pointer shadow-sm"
              >
                <span aria-hidden="true">🥚</span>
                <span>
                  {toPersianDigits(discoveredEggs.length)} از{' '}
                  {toPersianDigits(EASTER_EGGS_LIST.length)} راز
                </span>
              </button>
            )}
          </div>

          {/* Subtle Always-Available Sneaky Red Dot in Footer Corner (Egg 5) */}
          <div className="relative flex items-center justify-end min-w-[32px]">
            <button
              type="button"
              onClick={handleSecretRedDotClick}
              data-testid="secret-red-dot-footer"
              aria-label="نقطه قرمز مرموز"
              title="هیس، منو بزن! 👀"
              className="group relative w-7 h-7 rounded-full inline-flex items-center justify-center cursor-pointer"
            >
              <span
                className={`w-2.5 h-2.5 rounded-full bg-red-500 transition-transform duration-200 group-hover:scale-150 ${
                  redDotSparkle ? 'scale-150 ring-4 ring-amber-300' : 'opacity-65 group-hover:opacity-100'
                }`}
              />
              {redDotSparkle && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-5 left-1/2 -translate-x-1/2 text-xs font-black text-amber-600 animate-bikar-pop whitespace-nowrap"
                >
                  ✨ پووف!
                </span>
              )}
            </button>
          </div>
        </div>
      </footer>

      {/* Egg 5: Cheeky Peeking Red Dot from Bottom Corner after 20s */}
      {showPeekingRedDot && !discoveredEggs.includes('keen-spotter') && (
        <button
          type="button"
          onClick={handleSecretRedDotClick}
          data-testid="secret-red-dot-peek"
          className="animate-peek-up fixed bottom-4 left-4 z-40 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white/95 border-2 border-red-400 shadow-lg text-[11px] font-black text-red-700 hover:scale-105 transition-transform cursor-pointer"
        >
          <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse" />
          <span>هیس، منو بزن! 👀</span>
        </button>
      )}

      {/* Secret Book Modal */}
      <EasterEggsModal
        open={secretBookOpen}
        discovered={discoveredEggs}
        onClose={() => setSecretBookOpen(false)}
      />

      {/* Floating Toast (Coming-Soon & Cheeky Cheat Hunter) */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          data-testid="coming-soon-toast"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-md pointer-events-none flex justify-center"
        >
          <div className="animate-bikar-pop bg-[#111827] text-white text-sm sm:text-base font-bold px-5 py-3.5 rounded-2xl shadow-2xl text-center border border-white/10">
            {toastMessage}
          </div>
        </div>
      )}
    </div>
  );
}
