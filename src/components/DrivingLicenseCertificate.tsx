import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Car, Check, Copy, Download, RotateCcw } from 'lucide-react';
import {
  formatDurationPersian,
  toPersianDigits,
} from '../utils/persian';
import { downloadDrivingLicensePng } from '../utils/drivingLicenseCanvas';
import { getDrivingRank } from '../games/parallelParkEngine';
import { playPop, playPress } from '../utils/sound';

interface DrivingLicenseCertificateProps {
  totalSeconds: number;
  collisionsCount: number;
  totalDamageMillion: number;
  onRestart: () => void;
  onBackHome: () => void;
}

export function DrivingLicenseCertificate({
  totalSeconds,
  collisionsCount,
  totalDamageMillion,
  onRestart,
  onBackHome,
}: DrivingLicenseCertificateProps) {
  const [nameInput, setNameInput] = useState('');
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  const rank = useMemo(() => getDrivingRank(totalDamageMillion), [totalDamageMillion]);
  const totalTimeFormatted = useMemo(
    () => formatDurationPersian(totalSeconds),
    [totalSeconds]
  );
  const serial = useMemo(() => {
    const num = (Math.floor(Date.now() / 100) % 9000) + 1000;
    return `#PP-${toPersianDigits(1405)}-${toPersianDigits(num)}`;
  }, []);

  const displayName = nameInput.trim() || 'راننده ناشناس کوچه پس‌کوچه';
  const damageText =
    totalDamageMillion === 0
      ? '۰ تومان (بدون خش!)'
      : `${toPersianDigits(totalDamageMillion)} میلیون تومان`;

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
      await downloadDrivingLicensePng({
        driverName: displayName,
        grade: rank.grade,
        rankTitle: rank.title,
        rankSubtitle: rank.subtitle,
        stampText: rank.stampText,
        accentColor: rank.accentColor,
        totalTimeFormatted,
        collisionsCount,
        totalDamageMillion,
        serial,
      });
    } finally {
      setDownloading(false);
    }
  };

  const handleCopy = async () => {
    playPop();
    const shareText = [
      '🚗 من هر ۵ مرحله «پارک دوبلِ غیرممکن» سایت بیکاری رو تموم کردم!',
      `👤 راننده: ${displayName}`,
      `🏅 رتبه رانندگی: ${rank.grade} — ${rank.title}`,
      `💸 فاکتور خسارت: ${damageText}`,
      `💥 تعداد برخوردها: ${toPersianDigits(collisionsCount)} بار`,
      `⏱️ زمان کل ۵ مرحله: ${totalTimeFormatted}`,
      'ببین می‌تونی بدون مالیدن به بنز و لیموزین پارک کنی!',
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
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2600);
    } catch {
      // Clipboard blocked in sandbox
    }
  };

  return (
    <div
      data-testid="driving-license-certificate"
      className="w-full max-w-2xl mx-auto animate-bikar-pop space-y-5"
    >
      {/* Optional Driver Name Input */}
      <div className="bg-white border-2 border-[#111827]/12 rounded-2xl p-4 shadow-sm">
        <label
          htmlFor="driver-license-name"
          className="block text-sm font-bold text-[#111827] mb-2"
        >
          نام راننده (اختیاری — برای چاپ روی گواهینامه):
        </label>
        <input
          id="driver-license-name"
          type="text"
          maxLength={36}
          value={nameInput}
          onChange={(e) => setNameInput(e.target.value)}
          placeholder="اسمت رو بنویس تا روی گواهینامه پارک دوبل چاپ بشه..."
          className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#F8F8F6] border-2 border-gray-200 focus:border-sky-500 focus:bg-white focus:outline-none text-base font-bold text-[#111827] placeholder:font-normal placeholder:text-gray-400 transition-colors"
        />
      </div>

      {/* Official Driving License Card */}
      <div className="bg-white rounded-3xl p-3 sm:p-5 shadow-[0_12px_32px_-10px_rgba(15,23,42,0.18)] border-2 border-[#0F172A]">
        <div
          className="relative rounded-2xl border-2 border-dashed px-5 py-6 sm:px-8 sm:py-8 overflow-hidden"
          style={{ borderColor: rank.accentColor }}
        >
          {/* Mini Street Banner Top */}
          <div className="relative rounded-2xl bg-slate-900 px-4 py-3.5 mb-5 flex items-center justify-between gap-3 overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-4 top-1/2 -translate-y-1/2 border-t-2 border-dashed border-amber-400/45"
            />
            <div className="relative z-10 inline-flex items-center gap-2 text-white">
              <span className="w-9 h-9 rounded-xl bg-sky-500/20 border border-sky-400/40 flex items-center justify-center">
                <Car className="w-5 h-5 text-sky-300" />
              </span>
              <div className="text-right">
                <span className="block text-[11px] font-bold text-sky-300">
                  پلیس راهورِ بیکاری
                </span>
                <h2 className="text-sm sm:text-lg font-black text-white leading-tight">
                  گواهینامه افتخاری پارک دوبل — سایت بیکاری
                </h2>
              </div>
            </div>

            <div
              data-testid="license-grade-badge"
              style={{ backgroundColor: rank.accentColor }}
              className="relative z-10 w-12 h-12 sm:w-14 sm:h-14 rounded-2xl text-white font-black text-2xl sm:text-3xl flex items-center justify-center shadow-md shrink-0"
            >
              {rank.grade}
            </div>
          </div>

          <div className="text-center">
            <p className="text-xs font-bold text-slate-500 tabular-nums">
              شماره گواهینامه:{' '}
              <span style={{ direction: 'ltr', unicodeBidi: 'bidi-override' }}>
                {serial}
              </span>
            </p>

            <p className="mt-3 text-xs sm:text-sm font-semibold text-slate-500">
              نام و نام خانوادگی راننده مجاز:
            </p>
            <p
              data-testid="license-driver-name"
              className="mt-1 text-2xl sm:text-4xl font-black text-slate-900 break-words"
            >
              {displayName}
            </p>

            {/* Funny Driving Rank Box */}
            <div
              style={{
                backgroundColor: rank.badgeBg,
                borderColor: rank.accentColor,
              }}
              className="mt-4 mx-auto max-w-lg rounded-2xl border-2 px-4 py-3.5"
            >
              <p
                data-testid="license-rank-title"
                style={{ color: rank.accentColor }}
                className="text-lg sm:text-xl font-black"
              >
                {rank.title}
              </p>
              <p className="mt-1 text-xs sm:text-sm font-semibold text-slate-700 leading-relaxed">
                {rank.subtitle}
              </p>
            </div>

            {/* 3 Accurate Stats */}
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="rounded-2xl bg-[#F8F8F6] border border-slate-200 p-3">
                <span className="block text-xs font-semibold text-slate-500">
                  زمان کل ۵ مرحله
                </span>
                <span
                  data-testid="license-total-time"
                  className="block mt-1 text-base sm:text-lg font-black text-sky-700 tabular-nums"
                >
                  {totalTimeFormatted}
                </span>
              </div>

              <div className="rounded-2xl bg-[#F8F8F6] border border-slate-200 p-3">
                <span className="block text-xs font-semibold text-slate-500">
                  تعداد برخوردها
                </span>
                <span
                  data-testid="license-collisions"
                  className="block mt-1 text-base sm:text-lg font-black text-slate-900 tabular-nums"
                >
                  {toPersianDigits(collisionsCount)} برخورد
                </span>
              </div>

              <div className="rounded-2xl bg-[#F8F8F6] border border-slate-200 p-3">
                <span className="block text-xs font-semibold text-slate-500">
                  مجموع فاکتور خسارت
                </span>
                <span
                  data-testid="license-damage-total"
                  className={`block mt-1 text-base sm:text-lg font-black tabular-nums ${
                    totalDamageMillion === 0 ? 'text-emerald-700' : 'text-red-600'
                  }`}
                >
                  {damageText}
                </span>
              </div>
            </div>

            {/* Footer Stamp */}
            <div className="mt-6 pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-center sm:text-right">
                <span className="block text-xl font-black text-slate-900">بیکاری</span>
                <span className="text-xs text-slate-500">
                  با آرزوی پارک‌های بی‌خطر کنار ماشین‌های میلیاردی!
                </span>
              </div>

              <div
                style={{
                  borderColor: rank.accentColor,
                  color: rank.accentColor,
                  backgroundColor: rank.badgeBg,
                }}
                className="-rotate-12 border-[3px] rounded-xl px-3.5 py-2 font-black text-xs sm:text-sm select-none shadow-xs"
              >
                {rank.stampText}
              </div>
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
          data-testid="download-license-btn"
          className="tactile-btn min-h-[50px] px-5 py-3 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-extrabold text-sm sm:text-base inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>{downloading ? 'در حال ساخت تصویر...' : 'دانلود عکس گواهینامه (PNG)'}</span>
        </button>

        <button
          type="button"
          onClick={() => void handleCopy()}
          data-testid="copy-license-btn"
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
              <span>کپی نتیجه برای اشتراک‌گذاری</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onRestart}
          className="tactile-btn min-h-[48px] px-5 py-3 rounded-2xl bg-white border-2 border-[#111827]/15 hover:border-[#111827]/35 text-[#111827] font-bold text-sm sm:text-base inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4 shrink-0" />
          <span>شروع مجدد از مرحله ۱</span>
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
