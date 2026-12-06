import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Scale,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  SETTLE_DEBATES,
  USE_PURE_DB_VOTES,
  calculateDuelOutcome,
  computeTasteSummary,
  formatVoteCount,
  hasSubmittedVoteToDb,
  localVoteRepository,
  markSettleThisCompleted,
  markSubmittedVoteToDb,
  type DebateChoice,
  type DuelOutcome,
  type LiveDuelVotesMap,
  type VoteMap,
} from '../data/settleDebates';
import { castLiveDuelVote, fetchLiveDuelVotes } from '../utils/supabaseVotes';
import { toPersianDigits } from '../utils/persian';
import { playFanfare, playPop, playPress, vibrate } from '../utils/sound';
import { ConfettiCanvas } from '../components/ConfettiCanvas';
import { TasteCertificate } from '../components/TasteCertificate';

interface SettleThisGameProps {
  muted: boolean;
  onToggleMute: () => void;
  onBackHome: () => void;
  onComplete: () => void;
}

const CATEGORY_BADGE_STYLES: Record<string, string> = {
  'غذا و خوراکی': 'bg-amber-50 text-amber-900 border-amber-200',
  'زندگی روزمره': 'bg-sky-50 text-sky-900 border-sky-200',
  'فرهنگ و نوستالژی': 'bg-purple-50 text-purple-900 border-purple-200',
  'عادات روزمره': 'bg-emerald-50 text-emerald-900 border-emerald-200',
};

export function SettleThisGame({
  muted,
  onToggleMute,
  onBackHome,
  onComplete,
}: SettleThisGameProps) {
  const [votes, setVotes] = useState<VoteMap>(() => {
    const saved = localVoteRepository.loadVotes();
    // If all 25 were already finished in a previous visit, start a fresh session cleanly
    if (Object.keys(saved).length >= SETTLE_DEBATES.length) {
      return {};
    }
    return saved;
  });

  const [currentIndex, setCurrentIndex] = useState<number>(() => {
    const saved = localVoteRepository.loadVotes();
    if (Object.keys(saved).length >= SETTLE_DEBATES.length) return 0;
    const firstUnanswered = SETTLE_DEBATES.findIndex((d) => !saved[d.id]);
    return firstUnanswered >= 0 ? firstUnanswered : 0;
  });

  const [liveVotes, setLiveVotes] = useState<LiveDuelVotesMap>({});
  const [revealedOutcome, setRevealedOutcome] = useState<DuelOutcome | null>(null);
  const [finished, setFinished] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const activeDebateIdRef = useRef<string>(SETTLE_DEBATES[0].id);

  const totalDuels = SETTLE_DEBATES.length;
  const currentDebate = SETTLE_DEBATES[currentIndex] ?? SETTLE_DEBATES[0];
  activeDebateIdRef.current = currentDebate.id;

  // Fetch real live vote counts from Supabase on mount
  useEffect(() => {
    let mounted = true;
    void fetchLiveDuelVotes().then((remoteMap) => {
      if (!mounted) return;
      if (Object.keys(remoteMap).length > 0) {
        setLiveVotes((prev) => ({ ...prev, ...remoteMap }));
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const liveSummary = useMemo(
    () => computeTasteSummary(SETTLE_DEBATES, votes, liveVotes),
    [votes, liveVotes]
  );

  const progressPercent = finished
    ? 100
    : Math.round(((currentIndex + (revealedOutcome ? 1 : 0)) / totalDuels) * 100);

  const handleVote = useCallback(
    (choice: DebateChoice) => {
      if (finished || revealedOutcome) return;
      playPop();
      vibrate(14);

      const debate = currentDebate;
      const updatedVotes = localVoteRepository.saveVote(debate.id, choice);
      setVotes(updatedVotes);

      const alreadySentToDb = hasSubmittedVoteToDb(debate.id);
      const existing = liveVotes[debate.id] ?? { votes_a: 0, votes_b: 0 };

      if (!alreadySentToDb) {
        // Mark immediately in localStorage so rapid retries / replays never send duplicate DB votes
        markSubmittedVoteToDb(debate.id);

        const optimisticCount = {
          votes_a: existing.votes_a + (choice === 'A' ? 1 : 0),
          votes_b: existing.votes_b + (choice === 'B' ? 1 : 0),
        };

        setLiveVotes((prev) => ({
          ...prev,
          [debate.id]: optimisticCount,
        }));
        setRevealedOutcome(calculateDuelOutcome(debate, choice, optimisticCount));

        void castLiveDuelVote(debate.id, choice).then((serverCount) => {
          if (!serverCount) return;
          setLiveVotes((prev) => ({
            ...prev,
            [debate.id]: serverCount,
          }));
          if (activeDebateIdRef.current === debate.id) {
            setRevealedOutcome((prev) =>
              prev && prev.debateId === debate.id
                ? calculateDuelOutcome(debate, choice, serverCount)
                : prev
            );
          }
        });
      } else {
        // Already submitted from this browser earlier: show natural outcome without duplicate DB write
        const displayLiveCount =
          !USE_PURE_DB_VOTES && existing.votes_a + existing.votes_b === 0
            ? {
                votes_a: choice === 'A' ? 1 : 0,
                votes_b: choice === 'B' ? 1 : 0,
              }
            : existing;
        setRevealedOutcome(calculateDuelOutcome(debate, choice, displayLiveCount));
      }
    },
    [currentDebate, finished, liveVotes, revealedOutcome]
  );

  const handleNextDuel = useCallback(() => {
    if (!revealedOutcome) return;
    playPress();

    if (currentIndex + 1 >= totalDuels) {
      markSettleThisCompleted();
      onComplete();
      setFinished(true);
      setShowConfetti(true);
      playFanfare();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setRevealedOutcome(null);
    setCurrentIndex((prev) => prev + 1);
  }, [currentIndex, onComplete, revealedOutcome, totalDuels]);

  const handleReplay = useCallback(() => {
    // Only clears current session choices; keeps SETTLE_DB_VOTED_STORAGE_KEY intact to prevent duplicate Supabase votes!
    localVoteRepository.clearVotes();
    setVotes({});
    setCurrentIndex(0);
    setRevealedOutcome(null);
    setFinished(false);
    setShowConfetti(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Desktop keyboard shortcuts: Right/1 -> A, Left/2 -> B, Enter/Space -> Next
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (finished) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (!revealedOutcome) {
        if (e.key === 'ArrowRight' || e.key === '1') {
          e.preventDefault();
          handleVote('A');
        } else if (e.key === 'ArrowLeft' || e.key === '2') {
          e.preventDefault();
          handleVote('B');
        }
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleNextDuel();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [finished, revealedOutcome, handleVote, handleNextDuel]);

  const isLastDuel = currentIndex === totalDuels - 1;

  return (
    <div
      data-testid="settle-this-game"
      className="min-h-screen bikar-dot-grid flex flex-col"
    >
      <ConfettiCanvas active={showConfetti} />

      {/* Compact Responsive Sticky Emerald HUD */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-emerald-900/10">
        <div className="max-w-5xl mx-auto px-3 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2">
          {/* Row 1 Right: Back to Bikari */}
          <button
            type="button"
            onClick={() => {
              playPress();
              onBackHome();
            }}
            data-testid="settle-back-btn"
            className="order-1 tactile-btn inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-2xl bg-white border-2 border-[#111827]/12 hover:border-emerald-600/50 text-[#111827] text-xs sm:text-sm font-extrabold cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowRight className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>بازگشت به بیکاری</span>
          </button>

          {/* Row 1 Left on mobile, Right-end on desktop: Mute Toggle */}
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'وصل کردن صدا' : 'قطع کردن صدا'}
            aria-pressed={muted}
            className="order-2 sm:order-3 tactile-btn inline-flex items-center justify-center gap-1.5 min-w-[40px] min-h-[40px] px-2.5 sm:px-3 py-1.5 rounded-2xl bg-white border-2 border-[#111827]/12 hover:border-emerald-600/40 text-[#111827] text-xs sm:text-sm font-extrabold cursor-pointer shrink-0"
          >
            {muted ? (
              <VolumeX className="w-4 h-4 text-red-600" />
            ) : (
              <Volume2 className="w-4 h-4 text-emerald-600" />
            )}
            <span className="hidden sm:inline">{muted ? 'صدا قطع' : 'صدا وصل'}</span>
          </button>

          {/* Row 2 on mobile, Center on desktop: Duel Progress + Live Alignment */}
          <div className="order-3 sm:order-2 w-full sm:w-auto flex items-center justify-center gap-2 flex-wrap">
            <span
              data-testid="duel-counter"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm font-black tabular-nums"
            >
              <Scale className="w-4 h-4 text-emerald-600 shrink-0" />
              {finished
                ? `کارنامه نهایی (${toPersianDigits(totalDuels)} از ${toPersianDigits(totalDuels)})`
                : `دوئل ${toPersianDigits(currentIndex + 1)} از ${toPersianDigits(totalDuels)}`}
            </span>

            {!finished && (
              <span
                className={`inline-flex items-center px-2.5 py-1.5 rounded-xl border text-xs font-extrabold ${
                  CATEGORY_BADGE_STYLES[currentDebate.category] ??
                  'bg-slate-50 text-slate-800 border-slate-200'
                }`}
              >
                {currentDebate.category}
              </span>
            )}

            <span
              data-testid="live-alignment-badge"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-xs font-extrabold tabular-nums"
            >
              <span>هم‌نظری با مردم:</span>
              <span className="font-black text-emerald-700">
                {liveSummary.totalAnswered > 0
                  ? `${toPersianDigits(liveSummary.alignmentPercent)}٪`
                  : '—'}
              </span>
            </span>
          </div>
        </div>

        {/* Thin Emerald Progress Bar */}
        <div dir="ltr" className="w-full h-1.5 bg-emerald-100/90 overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600"
            initial={false}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
          />
        </div>
      </header>

      {/* Main Arena / Final Certificate */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10 flex flex-col justify-center">
        {finished ? (
          <TasteCertificate
            summary={liveSummary}
            onReplay={handleReplay}
            onBackHome={onBackHome}
          />
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={currentDebate.id}
              initial={{ opacity: 0, y: 18, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -14, scale: 0.985 }}
              transition={{ duration: 0.24, ease: 'easeOut' }}
              className="w-full"
            >
              {/* Prompt Header */}
              <div className="text-center max-w-2xl mx-auto mb-6 sm:mb-8">
                <p className="text-xs sm:text-sm font-extrabold text-emerald-700 mb-1.5">
                  بیا یک‌بار برای همیشه حلش کنیم!
                </p>
                <h1
                  data-testid="duel-prompt"
                  className="text-2xl sm:text-4xl font-black text-[#111827] leading-tight [text-wrap:balance]"
                >
                  {currentDebate.prompt}
                </h1>
              </div>

              {/* Tactile VS Arena */}
              <div className="relative grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 items-stretch">
                {/* Option A Card (Right in RTL) */}
                <ChoiceCard
                  side="A"
                  option={currentDebate.optionA}
                  outcome={revealedOutcome}
                  shortcutHint={
                    <>
                      کلید ۱ یا{' '}
                      <span dir="ltr" className="inline-block font-sans">
                        →
                      </span>{' '}
                      راست
                    </>
                  }
                  accent="emerald"
                  onSelect={() => handleVote('A')}
                />

                {/* Central Floating Circular «یا» Badge */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none flex items-center justify-center my-[-18px] md:my-0 md:absolute md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 z-20"
                >
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#111827] text-white border-4 border-[#FAF9F6] shadow-lg flex items-center justify-center text-base sm:text-lg font-black select-none">
                    یا
                  </div>
                </div>

                {/* Option B Card (Left in RTL) */}
                <ChoiceCard
                  side="B"
                  option={currentDebate.optionB}
                  outcome={revealedOutcome}
                  shortcutHint={
                    <>
                      کلید ۲ یا{' '}
                      <span dir="ltr" className="inline-block font-sans">
                        ←
                      </span>{' '}
                      چپ
                    </>
                  }
                  accent="amber"
                  onSelect={() => handleVote('B')}
                />
              </div>

              {/* Reaction Banner & Next Duel CTA */}
              <div className="mt-6 sm:mt-8 min-h-[124px] flex flex-col items-center justify-start">
                <AnimatePresence mode="wait">
                  {revealedOutcome ? (
                    <motion.div
                      key="revealed-footer"
                      initial={{ opacity: 0, y: 12, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ type: 'spring', stiffness: 360, damping: 26 }}
                      className="w-full max-w-xl flex flex-col items-center gap-4"
                    >
                      {/* Witty Reaction Pill + Clean Total Votes */}
                      <div
                        data-testid="duel-reaction-banner"
                        className={`w-full text-center px-5 py-3.5 rounded-2xl border-2 font-black text-sm sm:text-base shadow-sm ${
                          revealedOutcome.reactionType === 'close'
                            ? 'bg-orange-50 border-orange-300 text-orange-950'
                            : revealedOutcome.reactionType === 'majority'
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                            : 'bg-purple-50 border-purple-300 text-purple-950'
                        }`}
                      >
                        <div>{revealedOutcome.reactionText}</div>
                        <div
                          data-testid="duel-votes-total"
                          className="mt-1.5 text-xs font-bold opacity-85 tabular-nums leading-relaxed"
                        >
                          مجموع آرا: {formatVoteCount(revealedOutcome.displayTotal)} رأی
                        </div>
                      </div>

                      {/* Next Duel / Final Certificate Button */}
                      <button
                        type="button"
                        onClick={handleNextDuel}
                        data-testid="next-duel-btn"
                        className="tactile-btn min-h-[52px] px-8 py-3.5 rounded-2xl bg-[#111827] hover:bg-emerald-700 text-white font-black text-base sm:text-lg inline-flex items-center justify-center gap-2.5 shadow-[0_5px_0_0_rgba(17,24,39,0.22)] cursor-pointer transition-colors"
                      >
                        {isLastDuel ? (
                          <>
                            <Trophy className="w-5 h-5 text-amber-300" />
                            <span>مشاهده گواهی‌نامه سلیقه 🏆</span>
                          </>
                        ) : (
                          <>
                            <span>دوئل بعدی</span>
                            <ArrowLeft className="w-5 h-5" />
                          </>
                        )}
                      </button>

                      <p className="hidden md:block text-xs font-semibold text-[#6B7280]">
                        نکته حرفه‌ای: با کلید Enter یا Space هم می‌تونی سریع بری دوئل بعدی
                      </p>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="pre-vote-hint"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-center text-xs sm:text-sm font-semibold text-[#6B7280] flex items-center gap-1.5 pt-2"
                    >
                      <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>
                        روی انتخاب خودت کلیک کن تا ببینی چند درصد مردم هم‌عقیده‌ت هستن!
                      </span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </AnimatePresence>
        )}
      </main>
    </div>
  );
}

interface ChoiceCardProps {
  side: DebateChoice;
  option: {
    label: string;
    emoji: string;
    tagline: string;
  };
  outcome: DuelOutcome | null;
  shortcutHint: ReactNode;
  accent: 'emerald' | 'amber';
  onSelect: () => void;
}

function ChoiceCard({
  side,
  option,
  outcome,
  shortcutHint,
  accent,
  onSelect,
}: ChoiceCardProps) {
  const isRevealed = outcome !== null;
  const isSelected = outcome?.choice === side;
  const percent = outcome ? (side === 'A' ? outcome.percentA : outcome.percentB) : 0;
  const votesCount = outcome
    ? side === 'A'
      ? outcome.displayVotesA
      : outcome.displayVotesB
    : 0;
  const isWinner = outcome ? percent >= 50 : false;

  const baseBorder =
    accent === 'emerald'
      ? 'border-emerald-200 hover:border-emerald-500'
      : 'border-amber-200 hover:border-amber-500';

  const revealedBorder = isSelected
    ? 'border-emerald-600 ring-4 ring-emerald-200/70'
    : 'border-[#111827]/12 opacity-90';

  const fillBg = accent === 'emerald' ? 'bg-emerald-100/80' : 'bg-amber-100/80';

  const barColor =
    accent === 'emerald'
      ? 'bg-gradient-to-r from-emerald-500 to-teal-500'
      : 'bg-gradient-to-r from-amber-500 to-orange-500';

  return (
    <motion.button
      type="button"
      onClick={onSelect}
      disabled={isRevealed}
      data-testid={`choice-card-${side}`}
      whileHover={isRevealed ? undefined : { y: -4, scale: 1.01 }}
      whileTap={isRevealed ? undefined : { y: 2, scale: 0.99 }}
      transition={{ type: 'spring', stiffness: 400, damping: 26 }}
      className={`relative w-full min-h-[220px] sm:min-h-[290px] rounded-[28px] bg-white border-[3px] p-6 sm:p-8 text-center flex flex-col items-center justify-between overflow-hidden shadow-[0_7px_0_0_rgba(17,24,39,0.07),0_18px_32px_-16px_rgba(17,24,39,0.14)] transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-400/60 ${
        isRevealed ? revealedBorder : `${baseBorder} cursor-pointer`
      }`}
    >
      {/* Animated Vertical Background Fill on Reveal */}
      {isRevealed && (
        <motion.div
          aria-hidden="true"
          initial={{ height: '0%' }}
          animate={{ height: `${percent}%` }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className={`pointer-events-none absolute inset-x-0 bottom-0 ${fillBg} z-0`}
        />
      )}

      {/* Top Status Strip */}
      <div className="relative z-10 w-full flex items-center justify-between min-h-[28px]">
        <span
          className={`text-xs font-extrabold px-2.5 py-1 rounded-lg ${
            accent === 'emerald'
              ? 'bg-emerald-50 text-emerald-800'
              : 'bg-amber-50 text-amber-900'
          }`}
        >
          {side === 'A' ? 'گزینه اول' : 'گزینه دوم'}
        </span>

        {isSelected ? (
          <span
            data-testid={`selected-badge-${side}`}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-600 text-white text-xs font-black shadow-sm"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            انتخاب تو
          </span>
        ) : !isRevealed ? (
          <span
            data-testid={`shortcut-hint-${side}`}
            className="hidden md:inline-block text-[11px] font-bold text-[#9CA3AF]"
          >
            {shortcutHint}
          </span>
        ) : isWinner ? (
          <span className="inline-flex items-center px-2.5 py-1 rounded-xl bg-amber-100 border border-amber-300 text-amber-900 text-xs font-black">
            برنده اکثریت
          </span>
        ) : null}
      </div>

      {/* Center Emoji & Option Label */}
      <div className="relative z-10 my-4 flex flex-col items-center">
        <div
          className="text-5xl sm:text-6xl mb-3 select-none drop-shadow-sm"
          aria-hidden="true"
        >
          {option.emoji}
        </div>
        <h2 className="text-xl sm:text-2xl font-black text-[#111827] leading-snug [text-wrap:balance]">
          {option.label}
        </h2>
        <p className="mt-2 text-xs sm:text-sm font-semibold text-[#4B5563] max-w-xs leading-relaxed">
          {option.tagline}
        </p>
      </div>

      {/* Bottom Reveal Metrics or Call-To-Action */}
      <div className="relative z-10 w-full pt-2">
        {isRevealed ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="w-full"
          >
            <div className="flex items-baseline justify-between gap-2 mb-1.5">
              <span
                data-testid={`percent-value-${side}`}
                className="text-3xl sm:text-4xl font-black text-[#111827] tabular-nums"
              >
                {toPersianDigits(percent)}٪
              </span>
              <span
                data-testid={`votes-count-${side}`}
                className="text-xs sm:text-sm font-extrabold text-[#374151] tabular-nums"
              >
                {formatVoteCount(votesCount)} رأی
              </span>
            </div>

            <div
              dir="ltr"
              className="w-full h-3 rounded-full bg-white/85 border border-[#111827]/10 overflow-hidden"
            >
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.max(3, percent)}%` }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className={`h-full rounded-full ${barColor}`}
              />
            </div>
          </motion.div>
        ) : (
          <div
            className={`inline-flex items-center justify-center px-4 py-2 rounded-xl text-xs sm:text-sm font-black transition-colors ${
              accent === 'emerald'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-amber-50 text-amber-900 border border-amber-200'
            }`}
          >
            رأی به این گزینه
          </div>
        )}
      </div>
    </motion.button>
  );
}
