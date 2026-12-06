import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Lock, Sparkles, X } from 'lucide-react';
import {
  EASTER_EGGS_LIST,
  isAllEasterEggsFound,
  type EasterEggId,
} from '../utils/easterEggs';
import { toPersianDigits } from '../utils/persian';
import { playPop } from '../utils/sound';

interface EasterEggsModalProps {
  open: boolean;
  discovered: readonly EasterEggId[];
  onClose: () => void;
}

export function EasterEggsModal({
  open,
  discovered,
  onClose,
}: EasterEggsModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        playPop();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const allFound = isAllEasterEggsFound(discovered);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="secret-book-title"
      data-testid="secret-book-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111827]/55 backdrop-blur-sm"
      onClick={() => {
        playPop();
        onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 360, damping: 26 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg max-h-[86vh] overflow-y-auto bg-white rounded-3xl border-[3px] border-violet-700/80 shadow-2xl p-5 sm:p-6"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-violet-100">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-black text-violet-700 bg-violet-50 px-2.5 py-1 rounded-xl border border-violet-200 mb-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {toPersianDigits(discovered.length)} از {toPersianDigits(EASTER_EGGS_LIST.length)} راز کشف‌شده
              </span>
            </div>
            <h2
              id="secret-book-title"
              className="text-xl sm:text-2xl font-black text-[#111827]"
            >
              دفترچه اسرار بیکاری 🥚
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              playPop();
              onClose();
            }}
            data-testid="close-secret-book-btn"
            aria-label="بستن دفترچه اسرار"
            className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-2xl bg-gray-100 hover:bg-gray-200 text-[#111827] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 5/5 Honorary Detective Badge */}
        {allFound && (
          <div
            data-testid="master-detective-badge"
            className="mt-4 rounded-2xl bg-gradient-to-l from-amber-200 via-yellow-100 to-amber-200 border-2 border-amber-500 p-4 text-center shadow-sm"
          >
            <div className="text-base sm:text-lg font-black text-amber-950">
              🏅 نشان افتخاری: کارآگاه اعظم بیکاری 🕵️‍♂️
            </div>
            <p className="mt-1 text-xs sm:text-sm font-bold text-amber-900">
              دمت گرم! هیچ راز مخفی‌ای از چشمای تیزبینت در امان نموند!
            </p>
          </div>
        )}

        {/* List of 5 Easter Eggs */}
        <div className="mt-4 space-y-3">
          {EASTER_EGGS_LIST.map((egg) => {
            const isFound = discovered.includes(egg.id);
            return (
              <div
                key={egg.id}
                data-testid={`secret-item-${egg.id}`}
                data-discovered={isFound ? 'true' : 'false'}
                className={`rounded-2xl border-2 p-3.5 sm:p-4 transition-colors ${
                  isFound
                    ? 'bg-gradient-to-l from-violet-50/90 to-amber-50/50 border-violet-300'
                    : 'bg-[#F8F8F6] border-dashed border-gray-300'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center text-xl shrink-0 border-2 ${
                      isFound
                        ? 'bg-white border-violet-300 shadow-sm'
                        : 'bg-gray-100 border-gray-200 text-gray-400'
                    }`}
                    aria-hidden="true"
                  >
                    {isFound ? egg.emoji : <Lock className="w-5 h-5" />}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm sm:text-base font-black text-[#111827]">
                        {isFound
                          ? `راز ${toPersianDigits(egg.number)}: ${egg.title}`
                          : `راز ${toPersianDigits(egg.number)}: قفل‌شده`}
                      </h3>
                      {isFound && (
                        <span className="px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 text-[11px] font-black shrink-0">
                          کشف شد ✓
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs sm:text-sm font-semibold text-[#4B5563] leading-relaxed">
                      {isFound ? egg.discoveredText : `سرنخ: ${egg.clue}`}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}
