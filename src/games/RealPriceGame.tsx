import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Check,
  Copy,
  Download,
  Eraser,
  Gavel,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ConfettiCanvas } from '../components/ConfettiCanvas';
import { RealPriceIllustration } from '../components/RealPriceIllustrations';
import {
  MAX_ROUND_SCORE,
  SESSION_ROUND_COUNT,
  formatPersianWordsUsd,
  formatUsdPersian,
  markRealPriceCompleted,
  parsePriceInput,
  priceToSlider,
  scorePriceGuess,
  selectAuctionSession,
  summarizeAuctionSession,
  type GuessEvaluation,
  type RealPriceItem,
  type RoundRecord,
} from '../data/realPriceItems';
import { downloadAppraiserCertPng } from '../utils/appraiserCertCanvas';
import { generateCertificateSerial, toPersianDigits } from '../utils/persian';
import { playError, playFanfare, playPop, playPress, playTick } from '../utils/sound';

interface RealPriceGameProps {
  muted: boolean;
  onToggleMute: () => void;
  onBackHome: () => void;
  onComplete: () => void;
}

type RoundPhase = 'guessing' | 'revealing' | 'revealed' | 'finished';

const MAX_TYPED_USD = 2_000_000_000;

function formatPersianInt(num: number): string {
  const safe = Number.isFinite(num) ? Math.max(0, Math.round(num)) : 0;
  return toPersianDigits(safe.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '٬'));
}

function formatAsciiCommas(num: number): string {
  const safe = Number.isFinite(num) ? Math.max(0, Math.round(num)) : 0;
  if (safe === 0) return '';
  return safe.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function RealPriceGame({
  muted,
  onToggleMute,
  onBackHome,
  onComplete,
}: RealPriceGameProps) {
  const [sessionItems, setSessionItems] = useState<RealPriceItem[]>(() =>
    selectAuctionSession(SESSION_ROUND_COUNT)
  );
  const [roundIndex, setRoundIndex] = useState(0);
  const [phase, setPhase] = useState<RoundPhase>('guessing');

  // Direct numeric typing state (empty string initially so player types cleanly)
  const [priceText, setPriceText] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);
  const [inputShakeKey, setInputShakeKey] = useState(0);

  // Reveal & scoring state
  const [submittedGuessUsd, setSubmittedGuessUsd] = useState<number>(0);
  const [displayedActual, setDisplayedActual] = useState<number>(0);
  const [currentEval, setCurrentEval] = useState<GuessEvaluation | null>(null);
  const [records, setRecords] = useState<RoundRecord[]>([]);
  const [scoreBumpKey, setScoreBumpKey] = useState(0);
  const [gavelStrike, setGavelStrike] = useState(false);

  // Final certificate state
  const [playerName, setPlayerName] = useState('');
  const [serial, setSerial] = useState(() => generateCertificateSerial());
  const [copiedShare, setCopiedShare] = useState(false);
  const [downloadingPng, setDownloadingPng] = useState(false);

  const revealRafRef = useRef<number | null>(null);
  const gavelTimerRef = useRef<number | null>(null);
  const priceInputRef = useRef<HTMLInputElement | null>(null);

  const currentItem = sessionItems[roundIndex] ?? sessionItems[0];
  const parsedTypedPrice = useMemo(() => parsePriceInput(priceText), [priceText]);

  const totalScore = useMemo(
    () => records.reduce((sum, r) => sum + r.evaluation.score, 0),
    [records]
  );
  const maxSessionScore = sessionItems.length * MAX_ROUND_SCORE;
  const summary = useMemo(() => summarizeAuctionSession(records), [records]);

  const cancelRevealAnim = useCallback(() => {
    if (revealRafRef.current !== null) {
      window.cancelAnimationFrame(revealRafRef.current);
      revealRafRef.current = null;
    }
    if (gavelTimerRef.current !== null) {
      window.clearTimeout(gavelTimerRef.current);
      gavelTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      cancelRevealAnim();
    };
  }, [cancelRevealAnim]);

  const handlePriceTextChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (phase !== 'guessing') return;
    setInputError(null);
    const parsed = parsePriceInput(e.target.value);
    if (parsed === null) {
      setPriceText('');
      return;
    }
    const capped = Math.min(MAX_TYPED_USD, parsed);
    setPriceText(formatAsciiCommas(capped));
  };

  const handleScaleMultiplier = (factor: 1000 | 1_000_000) => {
    if (phase !== 'guessing') return;
    playPop();
    setInputError(null);
    const base = parsedTypedPrice && parsedTypedPrice > 0 ? parsedTypedPrice : 1;
    const nextVal = Math.min(MAX_TYPED_USD, base * factor);
    setPriceText(formatAsciiCommas(nextVal));
    priceInputRef.current?.focus();
  };

  const handleClearInput = () => {
    if (phase !== 'guessing') return;
    playPop();
    setInputError(null);
    setPriceText('');
    priceInputRef.current?.focus();
  };

  const handleSubmitGuess = (e?: FormEvent) => {
    if (e) e.preventDefault();
    if (phase !== 'guessing' || !currentItem) return;

    const finalGuess = parsePriceInput(priceText);
    if (!finalGuess || finalGuess <= 0) {
      playError();
      setInputError('اول یک مبلغ دلاری بنویس!');
      setInputShakeKey((k) => k + 1);
      priceInputRef.current?.focus();
      return;
    }

    const boundedGuess = Math.max(1, Math.min(MAX_TYPED_USD, finalGuess));
    setSubmittedGuessUsd(boundedGuess);

    cancelRevealAnim();
    playPress();
    setGavelStrike(true);
    gavelTimerRef.current = window.setTimeout(() => {
      setGavelStrike(false);
    }, 340);

    const evaluation = scorePriceGuess(boundedGuess, currentItem.actualPrice);
    setCurrentEval(evaluation);
    setPhase('revealing');
    setDisplayedActual(boundedGuess);

    const startTime = performance.now();
    const durationMs = 820;
    const logStart = Math.log(Math.max(1, boundedGuess));
    const logEnd = Math.log(Math.max(1, currentItem.actualPrice));
    let lastTickStep = -1;

    const animateRoll = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - progress, 4);

      const tickStep = Math.floor(progress * 9);
      if (tickStep > lastTickStep && progress < 1) {
        lastTickStep = tickStep;
        playTick(0.95 + progress * 0.9);
      }

      if (progress < 1) {
        const wobble =
          progress < 0.55
            ? Math.sin(progress * Math.PI * 10) * 0.08 * (1 - progress)
            : 0;
        const interpVal = Math.exp(logStart + (logEnd - logStart) * eased + wobble);
        setDisplayedActual(Math.max(1, Math.round(interpVal)));
        revealRafRef.current = window.requestAnimationFrame(animateRoll);
      } else {
        revealRafRef.current = null;
        setDisplayedActual(currentItem.actualPrice);
        setPhase('revealed');
        setRecords((prev) => [...prev, { item: currentItem, evaluation }]);
        setScoreBumpKey((k) => k + 1);

        if (evaluation.soundEffect === 'fanfare') {
          playFanfare();
        } else if (evaluation.soundEffect === 'pop') {
          playPop();
        } else {
          playError();
        }
      }
    };

    revealRafRef.current = window.requestAnimationFrame(animateRoll);
  };

  const handleNextRound = () => {
    if (phase !== 'revealed') return;
    playPop();

    const nextIdx = roundIndex + 1;
    if (nextIdx >= sessionItems.length) {
      markRealPriceCompleted();
      onComplete();
      playFanfare();
      setPhase('finished');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setRoundIndex(nextIdx);
    setPriceText('');
    setInputError(null);
    setSubmittedGuessUsd(0);
    setCurrentEval(null);
    setPhase('guessing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRestartGame = () => {
    cancelRevealAnim();
    playPop();
    const freshItems = selectAuctionSession(SESSION_ROUND_COUNT);
    setSessionItems(freshItems);
    setRoundIndex(0);
    setPriceText('');
    setInputError(null);
    setSubmittedGuessUsd(0);
    setCurrentEval(null);
    setRecords([]);
    setCopiedShare(false);
    setSerial(generateCertificateSerial());
    setPhase('guessing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDownloadCert = async () => {
    if (downloadingPng) return;
    playPress();
    setDownloadingPng(true);
    try {
      await downloadAppraiserCertPng({
        playerName,
        grade: summary.rank.grade,
        rankTitle: summary.rank.title,
        rankSubtitle: summary.rank.subtitle,
        stampText: summary.rank.stampText,
        accentColor: summary.rank.accentColor,
        totalScore: summary.totalScore,
        maxScore: summary.maxScore,
        avgAccuracyPct: summary.avgAccuracyPct,
        bullseyeCount: summary.bullseyeCount,
        bestItemTitle: summary.bestRound?.item.title ?? '—',
        bestGuessUsd: summary.bestRound?.evaluation.guess ?? 0,
        bestActualUsd: summary.bestRound?.evaluation.actual ?? 0,
        worstItemTitle: summary.worstRound?.item.title ?? '—',
        worstGuessUsd: summary.worstRound?.evaluation.guess ?? 0,
        worstActualUsd: summary.worstRound?.evaluation.actual ?? 0,
        serial,
      });
    } finally {
      setDownloadingPng(false);
    }
  };

  const handleCopyShare = async () => {
    playPop();
    const bestLine = summary.bestRound
      ? `🎯 دقیق‌ترین حدسم: ${summary.bestRound.item.title} (${formatUsdPersian(summary.bestRound.evaluation.guess)} در برابر ${formatUsdPersian(summary.bestRound.evaluation.actual)})`
      : '';
    const worstLine = summary.worstRound
      ? `😂 دورترین حدسم: ${summary.worstRound.item.title} (${formatUsdPersian(summary.worstRound.evaluation.guess)} در برابر ${formatUsdPersian(summary.worstRound.evaluation.actual)})`
      : '';
    const shareText = [
      `🔨 پروانه کارشناسی حراجی — سایت «بیکاری»`,
      `🏅 لقب: ${summary.rank.title}`,
      `🏆 امتیاز کل: ${formatPersianInt(summary.totalScore)} از ${formatPersianInt(summary.maxScore)} (میانگین دقت: ${toPersianDigits(summary.avgAccuracyPct)}٪)`,
      bestLine,
      worstLine,
      `ببینم تو چقدر قیمت واقعی موز ۶ میلیون دلاری و آجر Supreme رو درست حدس می‌زنی!`,
    ]
      .filter(Boolean)
      .join('\n');

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText);
      }
    } catch {
      // Fallback gracefully
    }
    setCopiedShare(true);
    window.setTimeout(() => setCopiedShare(false), 2600);
  };

  // Visual logarithmic comparison ruler shown AFTER reveal
  const comparisonMarkers = useMemo(() => {
    if (!currentItem || !currentEval) return null;
    const scaleMin = Math.min(
      currentItem.minPrice,
      currentEval.guess,
      currentEval.actual
    );
    const scaleMax = Math.max(
      currentItem.maxPrice,
      currentEval.guess,
      currentEval.actual
    );
    const guessPct = priceToSlider(currentEval.guess, scaleMin, scaleMax) / 10;
    const actualPct = priceToSlider(currentEval.actual, scaleMin, scaleMax) / 10;
    return {
      guessPct,
      actualPct,
      barLeft: Math.min(guessPct, actualPct),
      barWidth: Math.max(1.5, Math.abs(actualPct - guessPct)),
    };
  }, [currentItem, currentEval]);

  const tierStyles = useMemo(() => {
    if (!currentEval) return null;
    switch (currentEval.tier) {
      case 'bullseye':
        return {
          box: 'bg-emerald-50 border-emerald-500 text-emerald-950',
          score: 'text-emerald-700',
          bar: 'bg-emerald-500',
        };
      case 'close':
        return {
          box: 'bg-amber-50 border-amber-500 text-amber-950',
          score: 'text-amber-700',
          bar: 'bg-amber-500',
        };
      case 'decent':
        return {
          box: 'bg-sky-50 border-sky-500 text-sky-950',
          score: 'text-sky-700',
          bar: 'bg-sky-500',
        };
      default:
        return {
          box: 'bg-rose-50 border-rose-500 text-rose-950',
          score: 'text-rose-700',
          bar: 'bg-rose-500',
        };
    }
  }, [currentEval]);

  const progressPct =
    phase === 'finished'
      ? 100
      : Math.round(((roundIndex + (phase === 'revealed' ? 1 : 0)) / sessionItems.length) * 100);

  return (
    <div className="min-h-screen bikar-dot-grid flex flex-col">
      {phase === 'finished' && <ConfettiCanvas active={true} />}

      {/* Compact Sticky Auction HUD */}
      <header className="sticky top-0 z-30 bg-white/92 backdrop-blur-md border-b border-[#111827]/10">
        <div className="max-w-4xl mx-auto px-3 sm:px-5 h-14 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              playPop();
              onBackHome();
            }}
            data-testid="real-price-back-btn"
            className="tactile-btn inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl bg-white border-2 border-[#111827]/15 hover:border-[#111827]/40 text-[#111827] text-xs sm:text-sm font-extrabold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span aria-hidden="true">←</span>
            <span className="hidden sm:inline">بازگشت به بیکاری</span>
            <span className="sm:hidden">بیکاری</span>
          </button>

          <div className="flex items-center gap-3 sm:gap-5 min-w-0">
            <div className="flex flex-col items-center">
              <span
                data-testid="real-price-round"
                className="text-xs sm:text-sm font-black text-[#111827] tabular-nums whitespace-nowrap"
              >
                {phase === 'finished'
                  ? `پایان حراجی (${toPersianDigits(sessionItems.length)} از ${toPersianDigits(sessionItems.length)})`
                  : `کالای ${toPersianDigits(roundIndex + 1)} از ${toPersianDigits(sessionItems.length)}`}
              </span>
              <div className="w-24 sm:w-32 h-1.5 bg-gray-200 rounded-full overflow-hidden mt-1">
                <div
                  className="h-full bg-amber-500 rounded-full transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            <div className="hidden sm:flex items-center gap-2 border-r border-gray-200 pr-4">
              <Trophy className="w-4 h-4 text-amber-600 shrink-0" />
              <span
                key={scoreBumpKey}
                data-testid="real-price-score"
                className="animate-counter-bump text-xs sm:text-sm font-black text-amber-900 tabular-nums whitespace-nowrap"
              >
                {formatPersianInt(totalScore)}{' '}
                <span className="text-[#6B7280] font-bold">
                  از {formatPersianInt(maxSessionScore)}
                </span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleRestartGame}
              data-testid="real-price-reset-btn"
              aria-label="شروع مجدد بازی"
              title="دور جدید"
              className="tactile-btn inline-flex items-center justify-center min-w-[38px] min-h-[38px] rounded-xl bg-white border-2 border-[#111827]/12 hover:border-[#111827]/35 text-[#111827] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'وصل کردن صدا' : 'قطع کردن صدا'}
              aria-pressed={muted}
              className="tactile-btn inline-flex items-center justify-center min-w-[38px] min-h-[38px] rounded-xl bg-white border-2 border-[#111827]/12 hover:border-[#111827]/35 text-[#111827] cursor-pointer"
            >
              {muted ? (
                <VolumeX className="w-4 h-4 text-red-600" />
              ) : (
                <Volume2 className="w-4 h-4 text-emerald-600" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area — Compact & Mobile-Friendly */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-3 sm:px-5 py-3 sm:py-6">
        {phase !== 'finished' && currentItem ? (
          <div className="space-y-3 sm:space-y-4">
            {/* Mobile Compact Score Strip */}
            <div className="flex sm:hidden items-center justify-between text-xs font-extrabold text-[#4B5563] px-1">
              <span>حدس قیمت واقعی • سالن حراجی</span>
              <span className="text-amber-800 tabular-nums font-black">
                امتیاز: {formatPersianInt(totalScore)} از {formatPersianInt(maxSessionScore)}
              </span>
            </div>

            {/* Auction Showcase Card */}
            <section
              data-testid="auction-item-card"
              className="bg-white rounded-3xl border-2 border-[#111827]/15 shadow-[0_6px_0_0_rgba(17,24,39,0.08),0_18px_36px_-16px_rgba(17,24,39,0.16)] overflow-hidden"
            >
              {/* Top Showcase Vitrine + Item Narrative */}
              <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
                {/* Museum Vitrine SVG Display */}
                <div
                  className="md:col-span-5 relative flex items-center justify-center p-3.5 sm:p-5 border-b md:border-b-0 md:border-l border-[#111827]/10"
                  style={{
                    background: `radial-gradient(circle at 50% 35%, #FFFFFF 0%, ${currentItem.accentBg} 75%)`,
                  }}
                >
                  <span className="absolute top-2.5 right-3.5 text-[11px] font-black tracking-wider text-[#6B7280] tabular-nums">
                    LOT #{toPersianDigits(String(roundIndex + 1).padStart(2, '0'))}
                  </span>

                  <div className="w-full max-w-[210px] sm:max-w-[250px] aspect-[14/9] flex items-center justify-center">
                    <RealPriceIllustration
                      itemId={currentItem.id}
                      className="w-full h-full drop-shadow-sm"
                    />
                  </div>
                </div>

                {/* Item Title & Mystery Description */}
                <div className="md:col-span-7 p-4 sm:p-6 flex flex-col justify-center">
                  <div className="flex items-center flex-wrap gap-1.5 text-xs sm:text-sm font-bold text-amber-800 mb-1.5">
                    <span>{currentItem.category}</span>
                    <span aria-hidden="true" className="text-amber-400">
                      ·
                    </span>
                    <span className="tabular-nums">سال {currentItem.year}</span>
                    <span aria-hidden="true" className="text-amber-400">
                      ·
                    </span>
                    <span className="text-[#6B7280]">قیمت واقعی مستند</span>
                  </div>

                  <h1
                    data-testid="auction-item-title"
                    className="text-lg sm:text-2xl font-black text-[#111827] leading-snug [text-wrap:balance]"
                  >
                    {currentItem.title}
                  </h1>

                  <p className="mt-1 text-xs sm:text-sm font-bold text-amber-700">
                    {currentItem.subtitle}
                  </p>

                  <p className="mt-2 text-xs sm:text-[15px] text-[#374151] leading-6 sm:leading-7 font-medium">
                    {currentItem.description}
                  </p>
                </div>
              </div>

              {/* Bottom Interactive Console: Direct Numeric Typing vs Reveal */}
              <div className="border-t border-[#111827]/10 bg-[#FAFAF8] p-4 sm:p-6">
                {phase === 'guessing' ? (
                  <form
                    onSubmit={handleSubmitGuess}
                    className="max-w-xl mx-auto space-y-3.5"
                    noValidate
                  >
                    <div className="text-center">
                      <label
                        htmlFor="real-price-dollar-input"
                        className="block text-xs sm:text-sm font-extrabold text-[#4B5563] mb-2"
                      >
                        حدست چقدره؟ مبلغ رو به دلار تایپ کن:
                      </label>

                      {/* Direct Large $ Numeric Input Box */}
                      <div
                        key={inputShakeKey}
                        dir="ltr"
                        className={`flex items-center w-full max-w-md mx-auto bg-white rounded-2xl border-2 px-4 py-2 sm:py-2.5 shadow-sm transition-colors ${
                          inputError
                            ? 'border-red-500 animate-bikar-shake'
                            : 'border-[#111827]/20 focus-within:border-amber-500'
                        }`}
                      >
                        <span className="text-2xl sm:text-4xl font-black text-amber-600 select-none mr-2">
                          $
                        </span>
                        <input
                          ref={priceInputRef}
                          id="real-price-dollar-input"
                          type="text"
                          inputMode="numeric"
                          dir="ltr"
                          autoComplete="off"
                          value={priceText}
                          onChange={handlePriceTextChange}
                          placeholder="0"
                          data-testid="direct-price-input"
                          className="w-full text-2xl sm:text-4xl font-black text-[#111827] placeholder:text-gray-300 bg-transparent focus:outline-none tabular-nums tracking-tight"
                        />
                      </div>

                      {/* Live Persian Words Readout or Helpful Hint */}
                      <div
                        data-testid="live-guess-words"
                        className={`mt-2 min-h-[22px] text-xs sm:text-sm font-extrabold ${
                          inputError
                            ? 'text-red-600'
                            : parsedTypedPrice
                            ? 'text-amber-800'
                            : 'text-[#6B7280] font-semibold'
                        }`}
                      >
                        {inputError
                          ? inputError
                          : parsedTypedPrice
                          ? `معادل: ${formatPersianWordsUsd(parsedTypedPrice)}`
                          : 'اعداد فارسی یا انگلیسی رو مستقیم بنویس (جداکننده خودکار داره)'}
                      </div>
                    </div>

                    {/* 3 Compact Helper Buttons: ×1,000 | ×1,000,000 | Clear */}
                    <div className="grid grid-cols-12 gap-1.5 sm:gap-2 max-w-md mx-auto">
                      <button
                        type="button"
                        onClick={() => handleScaleMultiplier(1000)}
                        data-testid="helper-thousand-btn"
                        className="col-span-4 tactile-btn min-h-[42px] px-1.5 sm:px-2 py-2 rounded-xl bg-white border-2 border-[#111827]/12 hover:border-amber-500 text-[#111827] text-[11px] sm:text-sm font-black whitespace-nowrap cursor-pointer"
                      >
                        ×۱٬۰۰۰ (هزار)
                      </button>
                      <button
                        type="button"
                        onClick={() => handleScaleMultiplier(1_000_000)}
                        data-testid="helper-million-btn"
                        className="col-span-5 tactile-btn min-h-[42px] px-1.5 sm:px-2 py-2 rounded-xl bg-white border-2 border-[#111827]/12 hover:border-amber-500 text-[#111827] text-[11px] sm:text-sm font-black whitespace-nowrap cursor-pointer"
                      >
                        ×۱٬۰۰۰٬۰۰۰ (میلیون)
                      </button>
                      <button
                        type="button"
                        onClick={handleClearInput}
                        data-testid="helper-clear-btn"
                        className="col-span-3 tactile-btn min-h-[42px] px-1.5 sm:px-2 py-2 rounded-xl bg-gray-50 border-2 border-[#111827]/12 hover:border-rose-400 hover:text-rose-700 text-[#4B5563] text-[11px] sm:text-sm font-black inline-flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer"
                      >
                        <Eraser className="w-3.5 h-3.5 shrink-0" />
                        <span>پاک کردن</span>
                      </button>
                    </div>

                    {/* Primary Submit Gavel CTA */}
                    <div className="max-w-md mx-auto pt-0.5">
                      <button
                        type="submit"
                        data-testid="submit-guess-btn"
                        className="tactile-btn w-full min-h-[48px] sm:min-h-[52px] px-7 py-2.5 rounded-2xl bg-[#111827] hover:bg-gray-800 text-amber-300 font-black text-base inline-flex items-center justify-center gap-2 whitespace-nowrap shadow-[0_4px_0_0_rgba(180,83,9,0.45)] cursor-pointer"
                      >
                        <span>ثبت حدس قیمت! 🔨</span>
                      </button>
                    </div>
                  </form>
                ) : (
                  /* REVEALING & REVEALED STATE */
                  <div className="space-y-4" data-testid="reveal-panel">
                    {/* Dramatic Price Comparison Header */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="rounded-2xl bg-white border-2 border-gray-200 p-3.5 text-center">
                        <div className="text-xs font-extrabold text-[#6B7280]">
                          حدس تو
                        </div>
                        <div
                          dir="ltr"
                          className="mt-1 text-2xl sm:text-3xl font-black text-[#111827] tabular-nums"
                        >
                          {formatUsdPersian(currentEval?.guess ?? submittedGuessUsd)}
                        </div>
                        <div className="mt-0.5 text-xs font-bold text-[#6B7280]">
                          {formatPersianWordsUsd(currentEval?.guess ?? submittedGuessUsd)}
                        </div>
                      </div>

                      <div
                        className={`rounded-2xl border-2 p-3.5 text-center transition-colors ${
                          phase === 'revealing'
                            ? 'bg-amber-50 border-amber-400'
                            : 'bg-[#111827] border-amber-500 text-white'
                        } ${gavelStrike ? 'animate-bikar-shake' : ''}`}
                      >
                        <div
                          className={`text-xs font-extrabold ${
                            phase === 'revealing' ? 'text-amber-800' : 'text-amber-300'
                          }`}
                        >
                          {phase === 'revealing' ? 'چکش حراجی در حال فرود...' : 'قیمت واقعی مستند'}
                        </div>
                        <div
                          dir="ltr"
                          data-testid="revealed-actual-price"
                          className={`mt-1 text-2xl sm:text-3xl font-black tabular-nums ${
                            phase === 'revealing' ? 'text-[#111827]' : 'text-amber-300'
                          }`}
                        >
                          {formatUsdPersian(displayedActual)}
                        </div>
                        <div
                          className={`mt-0.5 text-xs font-bold ${
                            phase === 'revealing' ? 'text-amber-900' : 'text-gray-300'
                          }`}
                        >
                          {formatPersianWordsUsd(displayedActual)}
                        </div>
                      </div>
                    </div>

                    {/* Revealed Verdict, Visual Comparison Bar & Real Story */}
                    {phase === 'revealed' && currentEval && tierStyles && comparisonMarkers && (
                      <div className="space-y-3.5">
                        <div className="rounded-2xl bg-white border border-gray-200 p-3.5">
                          <div className="flex items-center justify-between text-xs font-bold text-[#4B5563] mb-2.5">
                            <span>فاصله حدس تو تا قیمت واقعی</span>
                            <span className="tabular-nums text-[#111827] font-black">
                              دقت راند: {toPersianDigits(currentEval.accuracyPct)}٪
                            </span>
                          </div>
                          <div dir="ltr" className="relative h-7 flex items-center">
                            <div className="w-full h-2.5 bg-gray-200 rounded-full relative">
                              <div
                                className={`absolute top-0 h-2.5 rounded-full opacity-75 ${tierStyles.bar}`}
                                style={{
                                  left: `${comparisonMarkers.barLeft}%`,
                                  width: `${comparisonMarkers.barWidth}%`,
                                }}
                              />
                            </div>
                            <div
                              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-[#111827] border-2 border-white shadow"
                              style={{ left: `${comparisonMarkers.guessPct}%` }}
                              title="حدس تو"
                            />
                            <div
                              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-amber-500 border-2 border-white shadow-md ring-2 ring-amber-300"
                              style={{ left: `${comparisonMarkers.actualPct}%` }}
                              title="قیمت واقعی"
                            />
                          </div>
                          <div className="flex items-center justify-center gap-5 mt-1 text-[11px] font-bold text-[#4B5563]">
                            <span className="inline-flex items-center gap-1.5">
                              <span className="w-2.5 h-2.5 rounded-full bg-[#111827]" />
                              حدس تو
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                              قیمت واقعی
                            </span>
                          </div>
                        </div>

                        <div
                          data-testid="verdict-banner"
                          className={`rounded-2xl border-2 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${tierStyles.box}`}
                        >
                          <div>
                            <div className="text-base sm:text-lg font-black">
                              {currentEval.badgeText}
                            </div>
                            <div className="text-xs sm:text-sm font-bold opacity-90 mt-0.5">
                              {currentEval.comparisonText}
                            </div>
                          </div>
                          <div
                            className={`text-xl sm:text-2xl font-black tabular-nums whitespace-nowrap ${tierStyles.score}`}
                          >
                            +{formatPersianInt(currentEval.score)} امتیاز
                          </div>
                        </div>

                        <div className="rounded-2xl bg-white border border-amber-200/90 p-3.5 sm:p-4">
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                            <span className="text-xs sm:text-sm font-black text-amber-900 inline-flex items-center gap-1.5">
                              <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                              ماجرای واقعی این قیمت
                            </span>
                            <span className="text-xs font-bold text-[#6B7280]">
                              {currentItem.source} · {currentItem.year}
                            </span>
                          </div>
                          <p className="text-xs sm:text-sm text-[#374151] leading-6 sm:leading-7 font-medium">
                            {currentItem.story}
                          </p>
                        </div>

                        <div className="flex justify-end pt-0.5">
                          <button
                            type="button"
                            onClick={handleNextRound}
                            data-testid="next-item-btn"
                            className="tactile-btn w-full sm:w-auto min-h-[48px] px-7 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-amber-950 font-black text-base inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                          >
                            {roundIndex + 1 >= sessionItems.length
                              ? 'مشاهده کارنامه کارشناسی 🏆'
                              : 'کالای بعدی ←'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </section>
          </div>
        ) : (
          /* FINAL SCREEN: Official Auction Appraiser License */
          <section
            data-testid="appraiser-certificate"
            className="bg-white rounded-3xl border-2 border-[#111827] shadow-[0_8px_0_0_rgba(17,24,39,0.12),0_20px_40px_-16px_rgba(17,24,39,0.2)] overflow-hidden"
          >
            <div className="bg-[#111827] text-white px-5 py-6 sm:px-8 sm:py-7 text-center border-b-4 border-amber-500">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-amber-500/20 border-2 border-amber-400 mb-3">
                <Gavel className="w-7 h-7 text-amber-300" />
              </div>
              <p className="text-xs sm:text-sm font-bold text-amber-300">
                خانه حراجی بیکاری · شماره پروانه {serial}
              </p>
              <h1 className="mt-1.5 text-2xl sm:text-3xl font-black tracking-tight [text-wrap:balance]">
                پروانه رسمی کارشناسی حراجی
              </h1>
            </div>

            <div className="p-5 sm:p-8 space-y-6">
              <div className="rounded-2xl bg-amber-50/80 border-2 border-amber-400 p-5 flex flex-col sm:flex-row items-center gap-4 text-center sm:text-right">
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center text-white text-3xl font-black shrink-0 shadow-md"
                  style={{ backgroundColor: summary.rank.accentColor }}
                >
                  {summary.rank.grade}
                </div>
                <div className="flex-1">
                  <div className="text-xs font-extrabold text-amber-800">
                    لقب رسمی کارشناسی تو
                  </div>
                  <h2
                    data-testid="appraiser-rank-title"
                    className="text-xl sm:text-2xl font-black text-[#111827] mt-0.5"
                  >
                    {summary.rank.title}
                  </h2>
                  <p className="text-sm text-[#374151] font-medium mt-1 leading-relaxed">
                    {summary.rank.subtitle}
                  </p>
                </div>
                <div
                  className="shrink-0 -rotate-3 px-3.5 py-2 rounded-xl border-2 text-xs font-black whitespace-nowrap"
                  style={{
                    borderColor: summary.rank.accentColor,
                    color: summary.rank.accentColor,
                  }}
                >
                  {summary.rank.stampText}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="rounded-2xl bg-[#F8F8F6] border border-gray-200 p-4 text-center">
                  <div className="text-xs font-bold text-[#6B7280]">امتیاز کل</div>
                  <div
                    data-testid="final-total-score"
                    className="mt-1 text-2xl sm:text-3xl font-black text-amber-700 tabular-nums"
                  >
                    {formatPersianInt(summary.totalScore)}
                  </div>
                  <div className="text-xs font-bold text-[#6B7280] mt-0.5 tabular-nums">
                    از {formatPersianInt(summary.maxScore)} امتیاز
                  </div>
                </div>

                <div className="rounded-2xl bg-[#F8F8F6] border border-gray-200 p-4 text-center">
                  <div className="text-xs font-bold text-[#6B7280]">میانگین دقت</div>
                  <div className="mt-1 text-2xl sm:text-3xl font-black text-emerald-700 tabular-nums">
                    {toPersianDigits(summary.avgAccuracyPct)}٪
                  </div>
                  <div className="text-xs font-bold text-[#6B7280] mt-0.5">
                    در {toPersianDigits(records.length)} کالای واقعی
                  </div>
                </div>

                <div className="rounded-2xl bg-[#F8F8F6] border border-gray-200 p-4 text-center">
                  <div className="text-xs font-bold text-[#6B7280]">
                    شکار کارشناسی (اختلاف زیر ۱۰٪)
                  </div>
                  <div className="mt-1 text-2xl sm:text-3xl font-black text-[#111827] tabular-nums">
                    {toPersianDigits(summary.bullseyeCount)} مورد
                  </div>
                  <div className="text-xs font-bold text-[#6B7280] mt-0.5">
                    تأییدشده در سالن حراجی
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {summary.bestRound && (
                  <div
                    data-testid="best-guess-card"
                    className="rounded-2xl bg-emerald-50/80 border-2 border-emerald-400/80 p-4"
                  >
                    <div className="text-xs font-black text-emerald-800">
                      🎯 دقیق‌ترین حدس تو
                    </div>
                    <div className="text-base font-black text-[#111827] mt-1">
                      {summary.bestRound.item.title}
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm font-bold text-emerald-950">
                      <span>
                        حدس تو:{' '}
                        <span dir="ltr" className="inline-block tabular-nums">
                          {formatUsdPersian(summary.bestRound.evaluation.guess)}
                        </span>
                      </span>
                      <span className="text-emerald-700 font-black">
                        واقعی:{' '}
                        <span dir="ltr" className="inline-block tabular-nums">
                          {formatUsdPersian(summary.bestRound.evaluation.actual)}
                        </span>
                      </span>
                    </div>
                  </div>
                )}

                {summary.worstRound && (
                  <div
                    data-testid="worst-guess-card"
                    className="rounded-2xl bg-rose-50/80 border-2 border-rose-400/80 p-4"
                  >
                    <div className="text-xs font-black text-rose-800">
                      😂 دورترین و خنده‌دارترین حدس تو
                    </div>
                    <div className="text-base font-black text-[#111827] mt-1">
                      {summary.worstRound.item.title}
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm font-bold text-rose-950">
                      <span>
                        حدس تو:{' '}
                        <span dir="ltr" className="inline-block tabular-nums">
                          {formatUsdPersian(summary.worstRound.evaluation.guess)}
                        </span>
                      </span>
                      <span className="text-rose-700 font-black">
                        واقعی:{' '}
                        <span dir="ltr" className="inline-block tabular-nums">
                          {formatUsdPersian(summary.worstRound.evaluation.actual)}
                        </span>
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <h3 className="text-xs sm:text-sm font-black text-[#4B5563] mb-2.5">
                  ریز کارنامه ۱۲ کالای این حراجی
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {records.map((rec, idx) => (
                    <div
                      key={`${rec.item.id}-${idx}`}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#F8F8F6] border border-gray-200/80 text-xs"
                    >
                      <span className="font-bold text-[#111827] truncate">
                        {toPersianDigits(idx + 1)}. {rec.item.title}
                      </span>
                      <span
                        className={`font-black tabular-nums whitespace-nowrap shrink-0 ${
                          rec.evaluation.tier === 'bullseye'
                            ? 'text-emerald-700'
                            : rec.evaluation.tier === 'close'
                            ? 'text-amber-700'
                            : rec.evaluation.tier === 'decent'
                            ? 'text-sky-700'
                            : 'text-rose-700'
                        }`}
                      >
                        +{formatPersianInt(rec.evaluation.score)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-gray-200 pt-5 space-y-4">
                <div>
                  <label
                    htmlFor="appraiser-name-input"
                    className="block text-xs sm:text-sm font-extrabold text-[#374151] mb-1.5"
                  >
                    نام تو روی پروانه رسمی کارشناسی (اختیاری):
                  </label>
                  <input
                    id="appraiser-name-input"
                    type="text"
                    maxLength={40}
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value)}
                    placeholder="مثلاً: سارا کارشناس حراجی..."
                    className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#F8F8F6] border-2 border-gray-200 focus:border-amber-500 focus:bg-white focus:outline-none text-sm sm:text-base font-bold text-[#111827]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={handleDownloadCert}
                    disabled={downloadingPng}
                    data-testid="download-appraiser-png-btn"
                    className="tactile-btn min-h-[50px] px-5 py-3 rounded-2xl bg-[#111827] hover:bg-gray-800 text-amber-300 font-black text-sm sm:text-base inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer disabled:opacity-60"
                  >
                    <Download className="w-4 h-4 shrink-0" />
                    <span>
                      {downloadingPng ? 'در حال ساخت تصویر...' : 'دانلود عکس کارنامه (PNG)'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyShare}
                    data-testid="copy-appraiser-share-btn"
                    className="tactile-btn min-h-[50px] px-5 py-3 rounded-2xl bg-amber-50 hover:bg-amber-100 border-2 border-amber-400 text-amber-950 font-black text-sm sm:text-base inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                  >
                    {copiedShare ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-700 shrink-0" />
                        <span>نتیجه کپی شد!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 text-amber-700 shrink-0" />
                        <span>کپی نتیجه برای اشتراک‌گذاری</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={handleRestartGame}
                    data-testid="replay-real-price-btn"
                    className="tactile-btn min-h-[48px] px-5 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-amber-950 font-black text-sm sm:text-base inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4 shrink-0" />
                    <span>دور جدید (۱۲ کالای تازه)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      playPop();
                      onBackHome();
                    }}
                    data-testid="cert-back-home-btn"
                    className="tactile-btn min-h-[48px] px-5 py-2.5 rounded-2xl bg-white hover:bg-gray-50 border-2 border-[#111827]/15 text-[#111827] font-black text-sm sm:text-base inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                  >
                    <span>بازگشت به بیکاری ←</span>
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
