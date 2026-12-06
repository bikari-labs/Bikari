import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, Copy, Download, Lock, RotateCcw, Sparkles } from 'lucide-react';
import {
  formatDurationPersian,
  generateCertificateSerial,
  toPersianDigits,
} from '../utils/persian';
import { downloadCertificatePng } from '../utils/certificateCanvas';
import { playPop, playPress } from '../utils/sound';
import {
  RED_BUTTON_ENDINGS,
  getEndingMeta,
  type RedButtonEndingId,
} from '../games/redButtonEngine';

interface BoredomCertificateProps {
  endingId: RedButtonEndingId;
  discoveredEndings: RedButtonEndingId[];
  totalClicks: number;
  elapsedSeconds: number;
  onRestart: () => void;
  onBackHome: () => void;
}

export function BoredomCertificate({
  endingId,
  discoveredEndings,
  totalClicks,
  elapsedSeconds,
  onRestart,
  onBackHome,
}: BoredomCertificateProps) {
  const [nameInput, setNameInput] = useState('');
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  const endingMeta = useMemo(() => getEndingMeta(endingId), [endingId]);
  const serial = useMemo(() => generateCertificateSerial(), []);
  const durationFormatted = useMemo(
    () => formatDurationPersian(elapsedSeconds),
    [elapsedSeconds]
  );

  const displayName = nameInput.trim() || 'یک شهروند بسیار کنجکاو';
  const discoveredCount = discoveredEndings.length;
  const totalEndings = RED_BUTTON_ENDINGS.length;

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleDownload = async () => {
    playPress();
    setDownloading(true);
    try {
      await downloadCertificatePng({
        recipientName: displayName,
        totalClicks,
        durationFormatted,
        endingTitle: endingMeta.title,
        endingSubtitle: endingMeta.subtitle,
        stampText: endingMeta.stampText,
        endingsFoundCount: discoveredCount,
        totalEndings,
        serial,
        accentColor: endingMeta.accentText,
      });
    } finally {
      setDownloading(false);
    }
  };

  const handleCopyResult = async () => {
    playPop();
    const shareText = [
      `${endingMeta.emoji} من در «دکمه قرمز ۲.۰» سایت بیکاری به پایان «${endingMeta.title}» رسیدم!`,
      `👤 نام ثبت‌شده: ${displayName}`,
      `🔓 پایان‌های کشف‌شده: ${toPersianDigits(discoveredCount)} از ${toPersianDigits(totalEndings)}`,
      `👆 تعداد کل کلیک‌ها: ${toPersianDigits(totalClicks)} کلیک`,
      `⏱️ مدت زمان نبرد: ${durationFormatted}`,
      `🧾 شماره گواهی: ${serial}`,
      `ببین می‌تونی هر ${toPersianDigits(totalEndings)} پایان مخفی دکمه قرمز ۲.۰ رو پیدا کنی!`,
    ].join('\n');

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText);
      } else {
        const area = document.createElement('textarea');
        area.value = shareText;
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        document.body.removeChild(area);
      }
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
      }, 2600);
    } catch {
      // Clipboard blocked in restricted sandbox
    }
  };

  return (
    <div
      data-testid="boredom-certificate"
      data-ending-id={endingId}
      className="w-full max-w-2xl mx-auto animate-bikar-pop space-y-5"
    >
      {/* 5 Secret Endings Progress Strip */}
      <section
        data-testid="endings-progress-card"
        className="bg-white border-2 border-[#111827]/12 rounded-3xl p-4 sm:p-5 shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
          <div className="inline-flex items-center gap-2 text-sm sm:text-base font-black text-[#111827]">
            <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
            <span data-testid="endings-count-label">
              پایان‌های کشف‌شده: {toPersianDigits(discoveredCount)} از {toPersianDigits(totalEndings)}
            </span>
          </div>
          {discoveredCount === totalEndings ? (
            <span className="text-xs font-black px-2.5 py-1 rounded-xl bg-emerald-100 text-emerald-800 border border-emerald-200">
              همه ۵ پایان کشف شد! 👑
            </span>
          ) : (
            <span className="text-xs font-bold text-[#6B7280]">
              هنوز {toPersianDigits(totalEndings - discoveredCount)} پایان مخفی دیگه مونده!
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {RED_BUTTON_ENDINGS.map((item, idx) => {
            const unlocked = discoveredEndings.includes(item.id);
            const isCurrent = item.id === endingId;
            const spanLast = idx === RED_BUTTON_ENDINGS.length - 1 && RED_BUTTON_ENDINGS.length % 2 === 1;
            return (
              <div
                key={item.id}
                data-testid={`ending-slot-${item.id}`}
                style={
                  unlocked
                    ? {
                        backgroundColor: item.accentBg,
                        borderColor: item.accentBorder,
                      }
                    : undefined
                }
                className={`rounded-2xl border-2 px-3.5 py-3 text-right transition-all ${
                  spanLast ? 'sm:col-span-2' : ''
                } ${
                  unlocked
                    ? isCurrent
                      ? 'ring-2 ring-[#111827]/20 shadow-xs'
                      : ''
                    : 'bg-[#F8F8F6] border-dashed border-gray-300 text-gray-500'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-lg leading-none shrink-0" aria-hidden="true">
                      {unlocked ? item.emoji : '🔒'}
                    </span>
                    <p
                      className="text-xs sm:text-sm font-black leading-snug truncate"
                      style={unlocked ? { color: item.accentText } : undefined}
                    >
                      {unlocked ? item.title : `پایان مخفی ${toPersianDigits(item.number)}`}
                    </p>
                  </div>
                  {unlocked ? (
                    <span className="inline-flex items-center gap-1 shrink-0 text-[11px] font-black text-emerald-700 bg-emerald-100/90 border border-emerald-300 px-2 py-0.5 rounded-lg">
                      <Check className="w-3 h-3 shrink-0" />
                      <span>{isCurrent ? 'الان باز شد' : 'کشف شد'}</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 shrink-0 text-[11px] font-bold text-gray-400">
                      <Lock className="w-3 h-3 shrink-0" />
                      <span>قفل</span>
                    </span>
                  )}
                </div>
                {!unlocked && (
                  <p className="mt-1.5 text-[11px] font-semibold leading-relaxed text-gray-500">
                    {item.hint}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Live Name Input */}
      <div className="bg-white border-2 border-[#111827]/12 rounded-2xl p-4 shadow-sm">
        <label
          htmlFor="certificate-name-input"
          className="block text-sm font-bold text-[#111827] mb-2"
        >
          اسمت رو بنویس تا توی گواهی ثبت بشه:
        </label>
        <input
          id="certificate-name-input"
          type="text"
          maxLength={36}
          value={nameInput}
          onChange={(e) => setNameInput(e.target.value)}
          placeholder="اسمت رو بنویس تا توی گواهی ثبت بشه..."
          className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#F8F8F6] border-2 border-gray-200 focus:border-red-500 focus:bg-white focus:outline-none text-base font-bold text-[#111827] placeholder:font-normal placeholder:text-gray-400 transition-colors"
        />
      </div>

      {/* Ornate Double-Bordered Certificate Card */}
      <div className="bg-white rounded-3xl p-3 sm:p-5 shadow-[0_10px_30px_-10px_rgba(17,24,39,0.16)] border-2 border-[#111827]">
        <div
          className="relative rounded-2xl border-2 border-dashed px-5 py-7 sm:px-8 sm:py-9 text-center overflow-hidden"
          style={{ borderColor: endingMeta.accentBorder }}
        >
          {/* Corner Dots */}
          <span
            aria-hidden="true"
            className="absolute top-3 right-3 w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: endingMeta.accentBorder }}
          />
          <span
            aria-hidden="true"
            className="absolute top-3 left-3 w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: endingMeta.accentBorder }}
          />
          <span
            aria-hidden="true"
            className="absolute bottom-3 right-3 w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: endingMeta.accentBorder }}
          />
          <span
            aria-hidden="true"
            className="absolute bottom-3 left-3 w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: endingMeta.accentBorder }}
          />

          {/* Ending Emblem */}
          <div
            className="mx-auto w-14 h-14 rounded-2xl border-2 flex items-center justify-center mb-3 text-3xl shadow-xs"
            style={{
              backgroundColor: endingMeta.accentBg,
              borderColor: endingMeta.accentBorder,
            }}
          >
            <span aria-hidden="true">{endingMeta.emoji}</span>
          </div>

          <p className="text-xs sm:text-sm font-semibold text-[#4B5563]">
            سازمان عالی تلف کردن وقت • دکمه قرمز ۲.۰
          </p>
          <h2 className="mt-1.5 text-2xl sm:text-3xl font-black text-[#111827]">
            گواهی رسمی پایان {toPersianDigits(endingMeta.number)}
          </h2>
          <p className="mt-1.5 text-xs font-bold text-gray-500 tabular-nums">
            شماره سریال:{' '}
            <span
              className="inline-block"
              style={{ direction: 'ltr', unicodeBidi: 'bidi-override' }}
            >
              {serial}
            </span>
          </p>

          <hr className="my-5 border-gray-200 max-w-xs mx-auto" />

          <p className="text-sm text-[#4B5563] font-semibold">
            بدین‌وسیله گواهی می‌شود که:
          </p>
          <p
            data-testid="certificate-recipient"
            className="mt-2 text-2xl sm:text-4xl font-black break-words"
            style={{ color: endingMeta.accentText }}
          >
            {displayName}
          </p>
          <p className="mt-3 text-sm text-[#374151] leading-7 max-w-lg mx-auto">
            {endingMeta.subtitle}
          </p>

          {/* Official Ending Box */}
          <div
            className="mt-5 mx-auto max-w-md rounded-2xl border-2 px-4 py-4"
            style={{
              backgroundColor: endingMeta.accentBg,
              borderColor: endingMeta.accentBorder,
            }}
          >
            <span className="block text-[11px] font-bold opacity-75">
              لقب رسمی کشف‌شده
            </span>
            <p
              data-testid="certificate-ending-title"
              className="mt-0.5 text-lg sm:text-2xl font-black"
              style={{ color: endingMeta.accentText }}
            >
              {endingMeta.title}
            </p>
          </div>

          {/* Accurate Persian Stats */}
          <div className="mt-5 grid grid-cols-2 gap-3 max-w-md mx-auto">
            <div className="rounded-2xl bg-[#F8F8F6] border border-gray-200 p-3.5">
              <span className="block text-xs font-semibold text-[#4B5563]">
                تعداد کل کلیک‌ها
              </span>
              <span
                data-testid="certificate-clicks"
                className="block mt-1 text-xl sm:text-2xl font-black text-[#111827] tabular-nums"
              >
                {toPersianDigits(totalClicks)} کلیک
              </span>
            </div>
            <div className="rounded-2xl bg-[#F8F8F6] border border-gray-200 p-3.5">
              <span className="block text-xs font-semibold text-[#4B5563]">
                مدت زمان نبرد
              </span>
              <span
                data-testid="certificate-duration"
                className="block mt-1 text-base sm:text-xl font-black text-[#111827] tabular-nums"
              >
                {durationFormatted}
              </span>
            </div>
          </div>

          {/* Footer Signature + Tilted Official Rubber Stamp */}
          <div className="mt-7 pt-4 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-center sm:text-right">
              <span className="block text-xl font-black text-[#111827]">بیکاری</span>
              <span className="text-xs text-[#4B5563]">
                وقتی کارای مهمت می‌تونن منتظر بمونن!
              </span>
            </div>

            <div
              className="-rotate-12 border-[3px] rounded-xl px-3.5 py-2 font-black text-xs sm:text-sm tracking-tight select-none shadow-xs"
              style={{
                borderColor: endingMeta.accentText,
                color: endingMeta.accentText,
                backgroundColor: endingMeta.accentBg,
              }}
            >
              {endingMeta.stampText}
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => void handleDownload()}
          disabled={downloading}
          className="tactile-btn min-h-[50px] px-5 py-3 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-sm sm:text-base inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>{downloading ? 'در حال ساخت تصویر...' : 'دانلود عکس گواهی (PNG)'}</span>
        </button>

        <button
          type="button"
          onClick={() => void handleCopyResult()}
          className="tactile-btn min-h-[50px] px-5 py-3 rounded-2xl bg-[#111827] hover:bg-gray-800 text-white font-extrabold text-sm sm:text-base inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>کپی شد ✓</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4 shrink-0" />
              <span>کپی متن نتیجه برای اشتراک‌گذاری</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onRestart}
          className="tactile-btn min-h-[48px] px-5 py-3 rounded-2xl bg-white border-2 border-[#111827]/15 hover:border-[#111827]/35 text-[#111827] font-bold text-sm sm:text-base inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4 shrink-0" />
          <span>شروع دوباره (کشف پایان‌های دیگه)</span>
        </button>

        <button
          type="button"
          onClick={onBackHome}
          className="tactile-btn min-h-[48px] px-5 py-3 rounded-2xl bg-white border-2 border-[#111827]/15 hover:border-[#111827]/35 text-[#111827] font-bold text-sm sm:text-base inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <ArrowRight className="w-4 h-4 shrink-0" />
          <span>بازگشت به بیکاری</span>
        </button>
      </div>
    </div>
  );
}
