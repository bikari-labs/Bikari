import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Check,
  Copy,
  Download,
  Flame,
  Home,
  RotateCcw,
  Sparkles,
  Users,
} from 'lucide-react';
import { toPersianDigits } from '../utils/persian';
import { playPop, playPress } from '../utils/sound';
import {
  generateTasteSerial,
  type TasteSummary,
} from '../data/settleDebates';
import { downloadTasteCertPng } from '../utils/tasteCertCanvas';

interface TasteCertificateProps {
  summary: TasteSummary;
  onReplay: () => void;
  onBackHome: () => void;
}

export function TasteCertificate({
  summary,
  onReplay,
  onBackHome,
}: TasteCertificateProps) {
  const [voterName, setVoterName] = useState('رأی‌دهنده حرفه‌ای');
  const [serial] = useState(() => generateTasteSerial());
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const displayName = voterName.trim() || 'رأی‌دهنده حرفه‌ای';

  const handleDownloadPng = async () => {
    if (downloading) return;
    playPress();
    setDownloading(true);
    try {
      await downloadTasteCertPng({
        voterName: displayName,
        summary,
        serial,
      });
    } finally {
      setDownloading(false);
    }
  };

  const handleCopyShareText = async () => {
    playPop();
    const topLines = summary.top3Controversial
      .map(
        (item, idx) =>
          `${toPersianDigits(idx + 1)}. ${item.pickedOption.emoji} ${item.pickedOption.label} (فقط ${toPersianDigits(item.userPercent)}٪ هم‌نظر)`
      )
      .join('\n');

    const text = [
      `🏆 گواهی‌نامه رسمی سلیقه من در سایت «بیکاری»`,
      `👤 نام: ${displayName}`,
      `${summary.rank.badgeEmoji} لقب: ${summary.rank.title}`,
      `🤝 هم‌نظری با اکثریت مردم: ${toPersianDigits(summary.alignmentPercent)}٪ (${toPersianDigits(summary.minorityCount)} انتخاب خاص)`,
      ``,
      `🔥 ۳ انتخاب جنجالی من:`,
      topLines,
      ``,
      `تو هم توی «بیا یک‌بار برای همیشه حلش کنیم» سایت بیکاری رأی بده!`,
    ].join('\n');

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 20, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 280, damping: 24 }}
      data-testid="taste-certificate"
      className="w-full max-w-2xl mx-auto"
    >
      {/* Official Framed Taste Certificate Card */}
      <div className="relative bg-white rounded-[30px] border-[3px] border-emerald-800 shadow-[0_12px_0_0_rgba(6,95,70,0.12),0_26px_48px_-18px_rgba(6,95,70,0.22)] p-4 sm:p-7 overflow-hidden">
        {/* Inner Dashed Accent Frame */}
        <div className="rounded-[22px] border-2 border-dashed border-emerald-400/80 bg-gradient-to-b from-emerald-50/40 via-white to-amber-50/30 p-5 sm:p-7">
          {/* Top Ribbon */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-emerald-200/80">
            <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-emerald-800 bg-emerald-100/90 px-3 py-1 rounded-xl border border-emerald-300/80">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              سنجش ملی سلیقه — بیکاری
            </span>
            <span className="text-xs sm:text-sm font-extrabold text-emerald-700 tabular-nums">
              سریال:{' '}
              <span
                className="inline-block"
                style={{ direction: 'ltr', unicodeBidi: 'bidi-override' }}
              >
                {serial}
              </span>
            </span>
          </div>

          {/* Main Certificate Heading */}
          <div className="text-center mt-5">
            <h1 className="text-2xl sm:text-3xl font-black text-[#111827]">
              گواهی‌نامه رسمی سلیقه
            </h1>
            <p className="mt-1.5 text-sm text-[#4B5563] font-semibold">
              نتیجه قضاوت در {toPersianDigits(summary.totalAnswered)} دوئل تاریخی و روزمره ایرانی
            </p>
          </div>

          {/* Editable Voter Name Input */}
          <div className="mt-5 max-w-sm mx-auto">
            <label
              htmlFor="taste-voter-name"
              className="block text-xs font-extrabold text-emerald-800 mb-1.5 text-center"
            >
              نام صاحب گواهی‌نامه (قابل ویرایش برای دانلود عکس):
            </label>
            <input
              id="taste-voter-name"
              data-testid="taste-name-input"
              type="text"
              maxLength={32}
              value={voterName}
              onChange={(e) => setVoterName(e.target.value)}
              placeholder="نام دلخواهت را بنویس..."
              className="w-full text-center text-lg sm:text-xl font-black text-emerald-900 bg-white border-2 border-emerald-300 focus:border-emerald-600 focus:outline-none focus:ring-4 focus:ring-emerald-200/70 rounded-2xl px-4 py-2.5 transition-all"
            />
          </div>

          {/* Humorous Official Rank Banner */}
          <div
            data-testid="taste-rank-banner"
            className="mt-5 rounded-2xl bg-amber-50 border-2 border-amber-300/90 p-4 text-center shadow-sm"
          >
            <div className="text-3xl mb-1" aria-hidden="true">
              {summary.rank.badgeEmoji}
            </div>
            <div className="text-lg sm:text-xl font-black text-amber-950">
              {summary.rank.title}
            </div>
            <p className="mt-1 text-xs sm:text-sm font-semibold text-amber-900/85 leading-relaxed">
              {summary.rank.subtitle}
            </p>
          </div>

          {/* Alignment Visual Bar */}
          <div className="mt-5 rounded-2xl bg-slate-50 border-2 border-slate-200/80 p-4">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#111827]">
                <Users className="w-4 h-4 text-emerald-600" />
                درصد هم‌نظری کلی با اکثریت مردم
              </span>
              <span
                data-testid="taste-alignment-percent"
                className="text-xl font-black text-emerald-700 tabular-nums"
              >
                {toPersianDigits(summary.alignmentPercent)}٪
              </span>
            </div>
            <div
              dir="ltr"
              className="w-full h-4 rounded-full bg-slate-200 overflow-hidden p-0.5"
            >
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.max(4, summary.alignmentPercent)}%` }}
                transition={{ duration: 0.85, ease: 'easeOut' }}
                className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-teal-400"
              />
            </div>

            {/* Stats Pills Row */}
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2.5 text-center">
                <div className="text-xs font-bold text-emerald-800">
                  هم‌نظر با اکثریت
                </div>
                <div className="mt-0.5 text-lg font-black text-emerald-700 tabular-nums">
                  {toPersianDigits(summary.majorityCount)} از{' '}
                  {toPersianDigits(summary.totalAnswered)}
                </div>
              </div>
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2.5 text-center">
                <div className="text-xs font-bold text-rose-800">
                  انتخاب‌های اقلیت و خاص
                </div>
                <div
                  data-testid="taste-minority-count"
                  className="mt-0.5 text-lg font-black text-rose-600 tabular-nums"
                >
                  {toPersianDigits(summary.minorityCount)} مورد
                </div>
              </div>
            </div>
          </div>

          {/* Most Controversial / Rare Pick Highlight */}
          {summary.mostControversial && (
            <div
              data-testid="most-controversial-box"
              className="mt-4 rounded-2xl bg-purple-50/90 border-2 border-purple-200 p-4"
            >
              <div className="flex items-center gap-1.5 text-xs sm:text-sm font-black text-purple-800">
                <Flame className="w-4 h-4 text-orange-500 shrink-0" />
                جنجالی‌ترین / خاص‌ترین انتخاب تو:
              </div>
              <div className="mt-2 flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2.5">
                  <span className="text-2xl" aria-hidden="true">
                    {summary.mostControversial.pickedOption.emoji}
                  </span>
                  <div>
                    <div className="text-base font-black text-[#111827]">
                      {summary.mostControversial.pickedOption.label}
                    </div>
                    <div className="text-xs font-semibold text-[#4B5563]">
                      در برابر: {summary.mostControversial.otherOption.label}
                    </div>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-xl bg-purple-100 border border-purple-300 text-purple-900 text-xs font-black tabular-nums">
                  فقط {toPersianDigits(summary.mostControversial.userPercent)}٪ هم‌نظر!
                </span>
              </div>
            </div>
          )}

          {/* Tilted Official Stamp + Signature */}
          <div className="mt-5 pt-4 border-t border-emerald-200/70 flex items-center justify-between gap-3 flex-wrap">
            <div className="text-xs text-[#4B5563] font-semibold">
              صادرشده برای <span className="font-black text-[#111827]">{displayName}</span> در سایت بیکاری
            </div>
            <div className="-rotate-6 inline-flex flex-col items-center px-3.5 py-1.5 rounded-xl border-2 border-emerald-600 bg-emerald-50/80 text-emerald-800 select-none">
              <span className="text-xs font-black">مهر رسمی سلیقه</span>
              <span className="text-[10px] font-bold">تاییدشده در بیکاری</span>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={handleDownloadPng}
          disabled={downloading}
          data-testid="download-taste-cert-btn"
          className="tactile-btn w-full min-h-[48px] px-4 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm sm:text-base inline-flex items-center justify-center gap-2 shadow-[0_4px_0_0_#065F46] cursor-pointer disabled:opacity-60"
        >
          <Download className="w-5 h-5 shrink-0" />
          {downloading ? 'در حال ساخت تصویر...' : 'دانلود عکس کارنامه سلیقه (PNG)'}
        </button>

        <button
          type="button"
          onClick={handleCopyShareText}
          data-testid="copy-taste-share-btn"
          className="tactile-btn w-full min-h-[48px] px-4 py-3 rounded-2xl bg-white hover:bg-slate-50 border-2 border-[#111827]/15 text-[#111827] font-black text-sm sm:text-base inline-flex items-center justify-center gap-2 shadow-[0_4px_0_0_rgba(17,24,39,0.08)] cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-5 h-5 text-emerald-600 shrink-0" />
              متن اشتراک‌گذاری کپی شد!
            </>
          ) : (
            <>
              <Copy className="w-5 h-5 text-emerald-600 shrink-0" />
              کپی متن اشتراک‌گذاری
            </>
          )}
        </button>
      </div>

      <div className="mt-3 flex items-center justify-center gap-3 flex-wrap">
        <button
          type="button"
          onClick={() => {
            playPress();
            onReplay();
          }}
          data-testid="replay-settle-btn"
          className="tactile-btn min-h-[44px] px-5 py-2.5 rounded-2xl bg-amber-50 hover:bg-amber-100 border-2 border-amber-300 text-amber-950 font-extrabold text-sm inline-flex items-center gap-2 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          دوباره رأی بدم
        </button>

        <button
          type="button"
          onClick={() => {
            playPress();
            onBackHome();
          }}
          data-testid="cert-back-home-btn"
          className="tactile-btn min-h-[44px] px-5 py-2.5 rounded-2xl bg-white hover:bg-slate-50 border-2 border-[#111827]/15 text-[#111827] font-extrabold text-sm inline-flex items-center gap-2 cursor-pointer"
        >
          <Home className="w-4 h-4" />
          بازگشت به بیکاری
        </button>
      </div>
    </motion.section>
  );
}
