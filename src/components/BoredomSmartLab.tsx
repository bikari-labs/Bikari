import { useState, type FormEvent } from 'react';
import { Check, Compass, Copy, Dices, RefreshCw, Sparkles } from 'lucide-react';
import { GAMES_REGISTRY } from '../data/gamesRegistry';
import {
  WEIRD_PERSIAN_FACTS,
  matchGamesByMood,
  pickNextRandomFact,
  type OfflineMatchResult,
  type WeirdFact,
} from '../utils/offlineSmartLab';
import { toPersianDigits } from '../utils/persian';
import { playPop, playPress } from '../utils/sound';

interface BoredomSmartLabProps {
  onLaunchGame: (slug: string) => void;
  onComingSoonClick: (title: string) => void;
}

const MOOD_PRESETS = [
  'می‌خوام با دکمه قرمز کل‌کل و لجبازی کنم',
  'دلم یه بحث داغ درباره ته‌دیگ می‌خواد',
  'می‌خوام نقشه ایران و لوگوها رو از حافظه بکشم',
  'ببینم قیمت موز ۶ میلیون دلاری و پارک دوبل چطوره',
];

export function BoredomSmartLab({
  onLaunchGame,
  onComingSoonClick,
}: BoredomSmartLabProps) {
  const [activeTab, setActiveTab] = useState<'match' | 'facts'>('match');

  // Instant offline mood matching state
  const [moodInput, setMoodInput] = useState('');
  const [matches, setMatches] = useState<OfflineMatchResult[] | null>(null);

  // Offline weird Persian facts state
  const [currentFact, setCurrentFact] = useState<WeirdFact>(
    () => WEIRD_PERSIAN_FACTS[0]
  );
  const [factCounter, setFactCounter] = useState(1);
  const [copiedFact, setCopiedFact] = useState(false);

  const runOfflineMatch = (queryText: string) => {
    const trimmed = queryText.trim();
    if (!trimmed) return;
    playPop();
    const ranked = matchGamesByMood(trimmed, GAMES_REGISTRY);
    setMatches(ranked);
  };

  const handleMatchSubmit = (e: FormEvent) => {
    e.preventDefault();
    runOfflineMatch(moodInput);
  };

  const handleNextFact = () => {
    playPop();
    const next = pickNextRandomFact(currentFact.id);
    setCurrentFact(next);
    setFactCounter((c) => c + 1);
    setCopiedFact(false);
  };

  const handleCopyFact = async () => {
    playPress();
    const shareText = `${currentFact.emoji} حقیقت عجیب از سایت «بیکاری»:\n${currentFact.text}`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText);
      }
      setCopiedFact(true);
      window.setTimeout(() => setCopiedFact(false), 2400);
    } catch {
      setCopiedFact(true);
      window.setTimeout(() => setCopiedFact(false), 2400);
    }
  };

  return (
    <section
      aria-label="آزمایشگاه بیکاری"
      className="mt-14 sm:mt-16 max-w-4xl mx-auto"
    >
      <div className="bg-white border-2 border-[#111827]/12 rounded-3xl p-5 sm:p-7 shadow-[0_5px_0_0_rgba(17,24,39,0.06)]">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-gray-100">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-[#111827]">
              نمی‌دونی چطوری وقتت رو تلف کنی؟
            </h2>
            <p className="text-sm text-[#4B5563] mt-1">
              حال‌وهوات رو بنویس تا بهترین بازی رو فوری پیشنهاد بدیم، یا یه حقیقت عجیب و واقعی بخون!
            </p>
          </div>

          <div
            role="tablist"
            aria-label="ابزارهای کشف بیکاری"
            className="inline-flex items-center gap-1 p-1 bg-[#F3F4F2] rounded-2xl self-start sm:self-auto shrink-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'match'}
              onClick={() => {
                playPop();
                setActiveTab('match');
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === 'match'
                  ? 'bg-white text-[#111827] shadow-sm'
                  : 'text-[#4B5563] hover:text-[#111827]'
              }`}
            >
              <Compass className="w-4 h-4 text-red-600" />
              تطبیق حال‌وهوا
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'facts'}
              data-testid="tab-weird-facts"
              onClick={() => {
                playPop();
                setActiveTab('facts');
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === 'facts'
                  ? 'bg-white text-[#111827] shadow-sm'
                  : 'text-[#4B5563] hover:text-[#111827]'
              }`}
            >
              <Dices className="w-4 h-4 text-violet-600" />
              حقیقت عجیب تصادفی 🎲
            </button>
          </div>
        </div>

        {activeTab === 'match' ? (
          <div className="pt-5">
            <form onSubmit={handleMatchSubmit} className="flex flex-col sm:flex-row gap-3">
              <label htmlFor="mood-match-input" className="sr-only">
                حال‌وهوای بیکاری شما
              </label>
              <input
                id="mood-match-input"
                type="text"
                value={moodInput}
                onChange={(e) => setMoodInput(e.target.value)}
                placeholder="مثلاً: حوصله‌م سر رفته و می‌خوام با یه دکمه لجبازی کنم..."
                className="flex-1 min-h-[48px] px-4 py-3 rounded-2xl bg-[#F8F8F6] border-2 border-gray-200 focus:border-[#111827] focus:bg-white focus:outline-none text-sm sm:text-base text-[#111827] placeholder:text-gray-400 transition-colors"
              />
              <button
                type="submit"
                disabled={!moodInput.trim()}
                data-testid="mood-match-submit"
                className="tactile-btn min-h-[48px] px-6 py-3 rounded-2xl bg-[#111827] text-white font-bold text-sm sm:text-base whitespace-nowrap shrink-0 hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                پیشنهاد بده
              </button>
            </form>

            <div className="flex flex-wrap gap-2 mt-3">
              {MOOD_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setMoodInput(preset);
                    runOfflineMatch(preset);
                  }}
                  className="text-xs font-semibold text-[#4B5563] hover:text-[#111827] bg-[#F8F8F6] hover:bg-gray-200/70 px-3 py-1.5 rounded-xl transition-colors cursor-pointer"
                >
                  {preset}
                </button>
              ))}
            </div>

            {matches && matches.length > 0 && (
              <div
                data-testid="mood-match-results"
                className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3 animate-bikar-pop"
              >
                {matches.slice(0, 3).map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (item.status === 'active') {
                        onLaunchGame(item.id);
                      } else {
                        onComingSoonClick(item.title);
                      }
                    }}
                    className="text-right p-4 rounded-2xl bg-[#F8F8F6] hover:bg-[#F1F1EE] border border-gray-200 transition-all cursor-pointer flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#4B5563]">
                        <span>رتبه {toPersianDigits(idx + 1)}</span>
                        <span className="tabular-nums text-red-600">
                          تطابق {toPersianDigits(item.similarity)}٪
                        </span>
                      </div>
                      <h3 className="text-base font-extrabold text-[#111827] mt-1.5">
                        {item.title}
                      </h3>
                      <p className="text-xs text-[#4B5563] mt-1 leading-relaxed">
                        {item.subtitle}
                      </p>
                    </div>
                    <span className="text-xs font-extrabold text-[#111827]">
                      {item.status === 'active' ? 'شروع بازی ←' : 'به‌زودی'}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="pt-5">
            <div
              key={`${currentFact.id}-${factCounter}`}
              data-testid="weird-fact-card"
              className="p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-violet-50/75 via-[#F8F8F6] to-amber-50/60 border-2 border-violet-200/70 animate-bikar-pop"
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white border border-violet-200 text-violet-900 text-xs font-extrabold">
                  <span aria-hidden="true">{currentFact.emoji}</span>
                  <span>دسته: {currentFact.category}</span>
                </span>
                <span className="text-xs font-bold text-[#6B7280] tabular-nums">
                  فکت شماره {toPersianDigits(WEIRD_PERSIAN_FACTS.findIndex((f) => f.id === currentFact.id) + 1)} از{' '}
                  {toPersianDigits(WEIRD_PERSIAN_FACTS.length)}
                </span>
              </div>

              <p
                data-testid="weird-fact-text"
                className="text-sm sm:text-base font-bold text-[#111827] leading-8"
              >
                {currentFact.text}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleNextFact}
                  data-testid="next-weird-fact-btn"
                  className="tactile-btn min-h-[44px] px-5 py-2.5 rounded-2xl bg-violet-700 hover:bg-violet-800 text-white font-black text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>یه حقیقت عجیب دیگه بگو!</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyFact}
                  data-testid="copy-weird-fact-btn"
                  className="tactile-btn min-h-[44px] px-4 py-2.5 rounded-2xl bg-white hover:bg-gray-50 border-2 border-[#111827]/12 text-[#111827] font-extrabold text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedFact ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-600" />
                      <span>کپی شد!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-violet-700" />
                      <span>کپی این فکت</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
