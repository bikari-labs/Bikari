import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, Copy, Download, Eye, Palette, RotateCcw } from 'lucide-react';
import { toPersianDigits } from '../utils/persian';
import { getArtGalleryRank } from '../data/memoryShapes';
import {
  downloadExhibitionPosterPng,
  type ExhibitionArtworkItem,
} from '../utils/exhibitionPosterCanvas';
import { playPop, playPress } from '../utils/sound';

interface ArtExhibitionGalleryProps {
  artworks: readonly ExhibitionArtworkItem[];
  usedPeek: boolean;
  onRestart: () => void;
  onBackHome: () => void;
}

export function ArtExhibitionGallery({
  artworks,
  usedPeek,
  onRestart,
  onBackHome,
}: ArtExhibitionGalleryProps) {
  const [artistNameInput, setArtistNameInput] = useState('');
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  const averageScore = useMemo(() => {
    if (artworks.length === 0) return 0;
    const sum = artworks.reduce((acc, item) => acc + item.score, 0);
    return Math.round(sum / artworks.length);
  }, [artworks]);

  const rank = useMemo(
    () => getArtGalleryRank(averageScore, usedPeek),
    [averageScore, usedPeek]
  );

  const displayName = artistNameInput.trim() || 'پیکاسوی گمنام';

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleDownloadPoster = async () => {
    playPress();
    setDownloading(true);
    try {
      await downloadExhibitionPosterPng({
        artistName: displayName,
        averageScore,
        rankTitle: rank.title,
        rankSubtitle: rank.subtitle,
        usedPeek,
        artworks,
      });
    } finally {
      setDownloading(false);
    }
  };

  const handleCopyReportCard = async () => {
    playPop();
    const lines = artworks.map(
      (a) => `${a.emoji} ${a.title}: ${toPersianDigits(a.score)}٪`
    );
    const shareText = [
      '🎨 نمایشگاه «نقاشی از حافظه» من در سایت بیکاری!',
      `👤 هنرمند: ${displayName}`,
      ...lines,
      `🏆 معدل کل هنری: ${toPersianDigits(averageScore)}٪ — لقب: ${rank.title}`,
      ...(usedPeek ? ['👀 (اعتراف: از تقلب نیم‌ثانیه‌ای هم استفاده کردم!)'] : []),
      'ببین تو نقشه ایران رو از حافظه چند درصد می‌کشی!',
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
      // Clipboard blocked
    }
  };

  return (
    <div
      data-testid="art-exhibition-gallery"
      className="w-full max-w-4xl mx-auto animate-bikar-pop space-y-5"
    >
      {/* Optional Artist Name Input */}
      <div className="bg-white border-2 border-[#111827]/12 rounded-2xl p-4 shadow-sm">
        <label
          htmlFor="artist-name-input"
          className="block text-sm font-bold text-[#111827] mb-2"
        >
          نام هنرمند برای امضا روی پوستر نمایشگاه:
        </label>
        <input
          id="artist-name-input"
          data-testid="artist-name-input"
          type="text"
          maxLength={36}
          value={artistNameInput}
          onChange={(e) => setArtistNameInput(e.target.value)}
          placeholder="پیکاسوی گمنام"
          className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#F8F8F6] border-2 border-gray-200 focus:border-violet-600 focus:bg-white focus:outline-none text-base font-bold text-[#111827] placeholder:font-normal placeholder:text-gray-400 transition-colors"
        />
      </div>

      {/* Museum Gallery Poster Card */}
      <div className="bg-white rounded-3xl p-4 sm:p-6 shadow-[0_14px_36px_-12px_rgba(17,24,39,0.16)] border-[3px] border-[#111827]">
        <div className="relative rounded-2xl border-2 border-dashed border-violet-500/80 p-4 sm:p-7">
          {/* Gallery Header */}
          <div className="text-center">
            <div className="mx-auto w-13 h-13 rounded-2xl bg-violet-50 border-2 border-violet-300 flex items-center justify-center text-violet-700 mb-3">
              <Palette className="w-7 h-7" />
            </div>

            <p className="text-xs sm:text-sm font-extrabold text-violet-700">
              سایت بیکاری • گالری اختصاصی نقاشی از حافظه
            </p>
            <h2 className="mt-1 text-2xl sm:text-4xl font-black text-[#111827]">
              نمایشگاه آثار هنری من — سایت بیکاری
            </h2>
            <p className="mt-2 text-sm sm:text-base font-bold text-[#4B5563]">
              خالق آثار:{' '}
              <span
                data-testid="gallery-artist-name"
                className="text-violet-700 font-black"
              >
                {displayName}
              </span>
            </p>

            {/* Cheat Tag if used */}
            {usedPeek && (
              <div
                data-testid="gallery-cheat-badge"
                className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-100 border-2 border-amber-400 text-amber-900 text-xs font-black"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>تقلب کرد! (از تقلب نیم‌ثانیه‌ای استفاده شد)</span>
              </div>
            )}
          </div>

          {/* Overall Average & Rank Box */}
          <div className="mt-5 mx-auto max-w-xl rounded-2xl bg-violet-50 border-2 border-violet-200 px-4 py-4 text-center">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4">
              <span
                data-testid="gallery-average-score"
                className="text-2xl sm:text-3xl font-black text-violet-800 tabular-nums"
              >
                معدل کل: {toPersianDigits(averageScore)}٪
              </span>
              <span className="text-violet-300 hidden sm:inline">|</span>
              <span className="text-lg sm:text-xl font-black text-[#111827]">
                لقب: {rank.title}
              </span>
            </div>
            <p className="mt-1.5 text-xs sm:text-sm font-semibold text-violet-900/80">
              {rank.subtitle}
            </p>
          </div>

          {/* 2x3 Artwork Gallery Grid */}
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
            {artworks.map((art) => {
              const scoreClass =
                art.score >= 70
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                  : art.score >= 45
                    ? 'bg-amber-50 border-amber-300 text-amber-800'
                    : 'bg-red-50 border-red-300 text-red-700';

              return (
                <div
                  key={art.id}
                  data-testid={`gallery-item-${art.id}`}
                  className="rounded-2xl bg-[#FAFAF9] border-2 border-[#111827]/10 p-2.5 sm:p-3 flex flex-col items-center text-center shadow-sm"
                >
                  <div className="w-full aspect-square rounded-xl bg-white border border-gray-200 overflow-hidden flex items-center justify-center">
                    {art.dataUrl ? (
                      <img
                        src={art.dataUrl}
                        alt={`نقاشی ${art.title}`}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <span className="text-xs text-gray-400">بدون تصویر</span>
                    )}
                  </div>
                  <p className="mt-2 text-xs sm:text-sm font-black text-[#111827] leading-snug">
                    {art.emoji} {art.title}
                  </p>
                  <span
                    className={`mt-1.5 inline-block px-2.5 py-0.5 rounded-lg border text-xs font-black tabular-nums ${scoreClass}`}
                  >
                    {toPersianDigits(art.score)}٪
                  </span>
                </div>
              );
            })}
          </div>

          {/* Brand Footer */}
          <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between text-xs text-[#4B5563]">
            <span className="font-black text-base text-[#111827]">بیکاری</span>
            <span className="font-semibold">وقتی کارای مهمت می‌تونن منتظر بمونن!</span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => void handleDownloadPoster()}
          disabled={downloading}
          className="tactile-btn min-h-[52px] px-5 py-3 rounded-2xl bg-violet-700 hover:bg-violet-800 text-white font-black text-sm sm:text-base inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>
            {downloading ? 'در حال چاپ پوستر نمایشگاه...' : 'دانلود پوستر نمایشگاه آثارم (PNG)'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => void handleCopyReportCard()}
          className="tactile-btn min-h-[52px] px-5 py-3 rounded-2xl bg-[#111827] hover:bg-gray-800 text-white font-extrabold text-sm sm:text-base inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>کپی شد ✓</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4 shrink-0" />
              <span>کپی کارنامه متنی برای اشتراک‌گذاری</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            playPop();
            onRestart();
          }}
          className="tactile-btn min-h-[48px] px-5 py-3 rounded-2xl bg-white border-2 border-[#111827]/15 hover:border-[#111827]/35 text-[#111827] font-bold text-sm sm:text-base inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4 shrink-0" />
          <span>دوباره نقاشی بکشم</span>
        </button>

        <button
          type="button"
          onClick={() => {
            playPop();
            onBackHome();
          }}
          className="tactile-btn min-h-[48px] px-5 py-3 rounded-2xl bg-white border-2 border-[#111827]/15 hover:border-[#111827]/35 text-[#111827] font-bold text-sm sm:text-base inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <ArrowRight className="w-4 h-4 shrink-0" />
          <span>بازگشت به بیکاری</span>
        </button>
      </div>
    </div>
  );
}
