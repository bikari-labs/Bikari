import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Columns2,
  Eraser,
  Eye,
  Layers,
  RotateCcw,
  Sparkles,
  Undo2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { toPersianDigits } from '../utils/persian';
import {
  playError,
  playFanfare,
  playPop,
  playPress,
  playSwitch,
  playTick,
} from '../utils/sound';
import { ConfettiCanvas } from '../components/ConfettiCanvas';
import { ArtExhibitionGallery } from '../components/ArtExhibitionGallery';
import type { ExhibitionArtworkItem } from '../utils/exhibitionPosterCanvas';
import {
  MEMORY_SHAPES,
  computeBoundingBox,
  evaluateDrawingAgainstShape,
  markDrawMemoryCompleted,
  type BoundingBox,
  type EvaluationResult,
  type Point2D,
  type StrokePath,
} from '../data/memoryShapes';

interface DrawMemoryGameProps {
  muted: boolean;
  onToggleMute: () => void;
  onBackHome: () => void;
  onComplete: () => void;
}

const INK_COLORS = [
  { id: 'ink', label: 'مشکی جوهری', hex: '#111827' },
  { id: 'red', label: 'قرمز', hex: '#DC2626' },
  { id: 'blue', label: 'آبی', hex: '#2563EB' },
  { id: 'green', label: 'سبز', hex: '#059669' },
] as const;

const BRUSH_WIDTHS = [
  { id: 'thin', label: 'باریک', px: 3.5 },
  { id: 'medium', label: 'متوسط', px: 6.5 },
  { id: 'thick', label: 'ضخیم', px: 11 },
] as const;

/** Render smooth Quadratic Bézier stroke onto Canvas2D */
function drawSmoothStroke(
  ctx: CanvasRenderingContext2D,
  stroke: StrokePath
) {
  const pts = stroke.points;
  if (pts.length === 0) return;

  ctx.save();
  ctx.strokeStyle = stroke.color || '#111827';
  ctx.fillStyle = stroke.color || '#111827';
  ctx.lineWidth = stroke.width || 6.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (pts.length === 1) {
    ctx.beginPath();
    ctx.arc(pts[0].x, pts[0].y, (stroke.width || 6.5) / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length - 1; i++) {
    const midX = (pts[i].x + pts[i + 1].x) / 2;
    const midY = (pts[i].y + pts[i + 1].y) / 2;
    ctx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
  }
  const last = pts[pts.length - 1];
  ctx.lineTo(last.x, last.y);
  ctx.stroke();
  ctx.restore();
}

/** Render subtle graph-paper notebook background */
function drawNotebookPaper(ctx: CanvasRenderingContext2D, width: number, height: number) {
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
  ctx.lineWidth = 1;
  const step = 24;
  ctx.beginPath();
  for (let x = step; x < width; x += step) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
  }
  for (let y = step; y < height; y += step) {
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
  }
  ctx.stroke();
  ctx.restore();
}

/** Draw a reference shape onto Canvas2D inside a target bounding box */
function drawReferenceOnCanvas(
  ctx: CanvasRenderingContext2D,
  referencePaths: readonly (readonly Point2D[])[],
  targetBox: BoundingBox,
  options: { color: string; lineWidth: number; dashed?: boolean; alpha?: number }
) {
  const refBox = computeBoundingBox(referencePaths);
  if (!refBox) return;

  const scale = Math.min(
    targetBox.width / Math.max(1, refBox.width),
    targetBox.height / Math.max(1, refBox.height)
  );
  const drawW = refBox.width * scale;
  const drawH = refBox.height * scale;
  const offsetX = targetBox.minX + (targetBox.width - drawW) / 2;
  const offsetY = targetBox.minY + (targetBox.height - drawH) / 2;

  ctx.save();
  ctx.globalAlpha = options.alpha ?? 1;
  ctx.strokeStyle = options.color;
  ctx.lineWidth = options.lineWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (options.dashed) {
    ctx.setLineDash([9, 7]);
  }

  for (const path of referencePaths) {
    if (path.length < 2) continue;
    ctx.beginPath();
    path.forEach((pt, idx) => {
      const px = offsetX + (pt.x - refBox.minX) * scale;
      const py = offsetY + (pt.y - refBox.minY) * scale;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
  }
  ctx.restore();
}

/** Crisp SVG preview of a reference shape for Side-by-Side comparison mode */
function ReferenceShapeSvg({
  paths,
  className = 'w-full h-full',
}: {
  paths: readonly (readonly Point2D[])[];
  className?: string;
}) {
  return (
    <svg viewBox="0 0 100 100" fill="none" className={className} aria-label="شکل اصلی مرجع">
      {paths.map((path, idx) => {
        const d = path
          .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
          .join(' ');
        return (
          <path
            key={idx}
            d={d}
            stroke="#10B981"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        );
      })}
    </svg>
  );
}

export function DrawMemoryGame({
  muted,
  onToggleMute,
  onBackHome,
  onComplete,
}: DrawMemoryGameProps) {
  const totalChallenges = MEMORY_SHAPES.length;
  const [challengeIdx, setChallengeIdx] = useState<number>(0);
  const [inkColor, setInkColor] = useState<string>(INK_COLORS[0].hex);
  const [brushWidth, setBrushWidth] = useState<number>(BRUSH_WIDTHS[1].px);

  const [strokes, setStrokes] = useState<StrokePath[]>([]);
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);
  const [displayedScore, setDisplayedScore] = useState<number>(0);
  const [currentSnapshotUrl, setCurrentSnapshotUrl] = useState<string>('');
  const [compareMode, setCompareMode] = useState<'overlay' | 'side-by-side'>('overlay');

  // One-time 0.7s Peek Cheat across all 6 rounds
  const [usedPeek, setUsedPeek] = useState<boolean>(false);
  const [peekingNow, setPeekingNow] = useState<boolean>(false);

  // Saved gallery results for all 6 shapes
  const [savedArtworks, setSavedArtworks] = useState<ExhibitionArtworkItem[]>([]);
  const [showGallery, setShowGallery] = useState<boolean>(false);
  const [showConfetti, setShowConfetti] = useState<boolean>(false);

  // Canvas & Pointer Refs
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasSizeRef = useRef<{ width: number; height: number }>({
    width: 480,
    height: 360,
  });
  const isDrawingRef = useRef<boolean>(false);
  const activeStrokeRef = useRef<StrokePath | null>(null);
  const strokesRef = useRef<StrokePath[]>([]);
  const peekTimerRef = useRef<number | null>(null);
  const scoreAnimRafRef = useRef<number | null>(null);

  const currentChallenge = MEMORY_SHAPES[challengeIdx];

  const liveAverage = useMemo(() => {
    const scores = savedArtworks.map((a) => a.score);
    if (evaluation && !savedArtworks.some((a) => a.id === currentChallenge.id)) {
      scores.push(evaluation.score);
    }
    if (scores.length === 0) return null;
    return Math.round(scores.reduce((sum, s) => sum + s, 0) / scores.length);
  }, [savedArtworks, evaluation, currentChallenge.id]);

  // Redraw entire Canvas2D cleanly
  const redrawCanvas = useCallback(
    (
      strokeList: readonly StrokePath[],
      activeStroke: StrokePath | null,
      options?: {
        showPeekGhost?: boolean;
        showEvalOverlay?: EvaluationResult | null;
      }
    ) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const { width, height } = canvasSizeRef.current;
      const dpr = window.devicePixelRatio || 1;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      drawNotebookPaper(ctx, width, height);

      // 1. Optional 0.7s Peek Ghost
      if (options?.showPeekGhost) {
        const pad = Math.min(width, height) * 0.14;
        drawReferenceOnCanvas(
          ctx,
          currentChallenge.referencePaths,
          {
            minX: pad,
            minY: pad,
            maxX: width - pad,
            maxY: height - pad,
            width: width - pad * 2,
            height: height - pad * 2,
          },
          { color: '#7C3AED', lineWidth: 4, dashed: true, alpha: 0.32 }
        );
      }

      // 2. All user freehand strokes
      for (const s of strokeList) {
        drawSmoothStroke(ctx, s);
      }
      if (activeStroke) {
        drawSmoothStroke(ctx, activeStroke);
      }

      // 3. Optional Green Dashed Comparison Overlay after submission
      if (options?.showEvalOverlay) {
        const evalRes = options.showEvalOverlay;
        const pad = Math.min(width, height) * 0.14;
        const targetBox: BoundingBox =
          evalRes.userBox && !evalRes.tooShort
            ? evalRes.userBox
            : {
                minX: pad,
                minY: pad,
                maxX: width - pad,
                maxY: height - pad,
                width: width - pad * 2,
                height: height - pad * 2,
              };

        drawReferenceOnCanvas(ctx, currentChallenge.referencePaths, targetBox, {
          color: '#10B981',
          lineWidth: 4.5,
          dashed: true,
          alpha: 0.92,
        });
      }
    },
    [currentChallenge.referencePaths]
  );

  // Sync canvas high-DPI resolution to container size
  const syncCanvasDimensions = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const rect = container.getBoundingClientRect();
    const width = Math.max(260, Math.round(rect.width));
    const height = Math.max(260, Math.min(400, Math.round(width * 0.74)));
    const dpr = window.devicePixelRatio || 1;

    canvasSizeRef.current = { width, height };
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    redrawCanvas(strokesRef.current, activeStrokeRef.current, {
      showPeekGhost: peekingNow,
      showEvalOverlay: evaluation && compareMode === 'overlay' ? evaluation : null,
    });
  }, [redrawCanvas, peekingNow, evaluation, compareMode]);

  useEffect(() => {
    if (showGallery) return;
    syncCanvasDimensions();
    const handleResize = () => syncCanvasDimensions();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [syncCanvasDimensions, showGallery]);

  useEffect(() => {
    if (showGallery) return;
    strokesRef.current = strokes;
    redrawCanvas(strokes, activeStrokeRef.current, {
      showPeekGhost: peekingNow,
      showEvalOverlay: evaluation && compareMode === 'overlay' ? evaluation : null,
    });
  }, [strokes, peekingNow, evaluation, compareMode, redrawCanvas, showGallery]);

  // Cleanup timers & animations on unmount
  useEffect(() => {
    return () => {
      if (peekTimerRef.current !== null) window.clearTimeout(peekTimerRef.current);
      if (scoreAnimRafRef.current !== null) window.cancelAnimationFrame(scoreAnimRafRef.current);
    };
  }, []);

  const getPointerPoint = (e: React.PointerEvent<HTMLCanvasElement>): Point2D => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (evaluation) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    if (canvas && canvas.setPointerCapture) {
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        // Synthetic pointer events in automated tests may not have active pointerId
      }
    }
    const pt = getPointerPoint(e);
    isDrawingRef.current = true;
    activeStrokeRef.current = {
      points: [pt],
      color: inkColor,
      width: brushWidth,
    };
    redrawCanvas(strokesRef.current, activeStrokeRef.current, {
      showPeekGhost: peekingNow,
    });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !activeStrokeRef.current || evaluation) return;
    e.preventDefault();
    const pt = getPointerPoint(e);
    const pts = activeStrokeRef.current.points;
    const prev = pts[pts.length - 1];
    if (!prev || Math.hypot(pt.x - prev.x, pt.y - prev.y) >= 1.5) {
      pts.push(pt);
      redrawCanvas(strokesRef.current, activeStrokeRef.current, {
        showPeekGhost: peekingNow,
      });
    }
  };

  const finishStroke = () => {
    if (!isDrawingRef.current || !activeStrokeRef.current) return;
    const finished = activeStrokeRef.current;
    isDrawingRef.current = false;
    activeStrokeRef.current = null;
    const next = [...strokesRef.current, finished];
    strokesRef.current = next;
    setStrokes(next);
  };

  const handleUndo = () => {
    if (evaluation || strokes.length === 0) return;
    playPop();
    const next = strokes.slice(0, -1);
    strokesRef.current = next;
    setStrokes(next);
  };

  const handleClear = () => {
    if (evaluation) return;
    playSwitch();
    strokesRef.current = [];
    setStrokes([]);
  };

  const handlePeekCheat = () => {
    if (usedPeek || evaluation) return;
    playPop();
    setUsedPeek(true);
    setPeekingNow(true);
    if (peekTimerRef.current !== null) window.clearTimeout(peekTimerRef.current);
    peekTimerRef.current = window.setTimeout(() => {
      setPeekingNow(false);
    }, 700);
  };

  const handleSubmitDrawing = () => {
    if (evaluation || strokesRef.current.length === 0) return;
    playPress();
    setPeekingNow(false);

    // 1. Capture clean user drawing snapshot BEFORE comparison overlay
    redrawCanvas(strokesRef.current, null, { showPeekGhost: false, showEvalOverlay: null });
    const snapshotUrl = canvasRef.current?.toDataURL('image/png') ?? '';
    setCurrentSnapshotUrl(snapshotUrl);

    // 2. Run fair auto-normalized F1-Score evaluation
    const rawPaths = strokesRef.current.map((s) => s.points);
    const result = evaluateDrawingAgainstShape(rawPaths, currentChallenge.referencePaths);
    setEvaluation(result);
    setCompareMode('overlay');

    // 3. Save artwork entry (replace if retrying same challenge)
    const entry: ExhibitionArtworkItem = {
      id: currentChallenge.id,
      title: currentChallenge.title,
      emoji: currentChallenge.emoji,
      score: result.score,
      dataUrl: snapshotUrl,
    };
    setSavedArtworks((prev) => {
      const filtered = prev.filter((item) => item.id !== entry.id);
      return [...filtered, entry];
    });

    // 4. Animate score from 0% up to result.score with tick sound
    setDisplayedScore(0);
    if (scoreAnimRafRef.current !== null) {
      window.cancelAnimationFrame(scoreAnimRafRef.current);
    }

    if (result.tooShort) {
      setDisplayedScore(0);
      playError();
      return;
    }

    const durationMs = 720;
    const startTs = performance.now();
    let lastTickVal = -10;

    const animateScore = (now: number) => {
      const t = Math.min(1, (now - startTs) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = Math.round(eased * result.score);
      setDisplayedScore(val);

      if (val - lastTickVal >= 12) {
        lastTickVal = val;
        playTick(0.9 + (val / 100) * 1.1);
      }

      if (t < 1) {
        scoreAnimRafRef.current = window.requestAnimationFrame(animateScore);
      } else {
        scoreAnimRafRef.current = null;
        if (result.score >= 70) {
          playFanfare();
        } else if (result.score >= 40) {
          playPop();
        } else {
          playError();
        }
      }
    };

    scoreAnimRafRef.current = window.requestAnimationFrame(animateScore);
  };

  const handleRetryCurrent = () => {
    playPop();
    if (scoreAnimRafRef.current !== null) {
      window.cancelAnimationFrame(scoreAnimRafRef.current);
      scoreAnimRafRef.current = null;
    }
    setEvaluation(null);
    setDisplayedScore(0);
    setCurrentSnapshotUrl('');
    strokesRef.current = [];
    setStrokes([]);
  };

  const handleNextChallenge = () => {
    playPress();
    if (scoreAnimRafRef.current !== null) {
      window.cancelAnimationFrame(scoreAnimRafRef.current);
      scoreAnimRafRef.current = null;
    }

    if (challengeIdx + 1 >= totalChallenges) {
      markDrawMemoryCompleted();
      onComplete();
      playFanfare();
      setShowConfetti(true);
      setShowGallery(true);
      return;
    }

    setChallengeIdx((prev) => prev + 1);
    setEvaluation(null);
    setDisplayedScore(0);
    setCurrentSnapshotUrl('');
    strokesRef.current = [];
    setStrokes([]);
  };

  const handleRestartAll = () => {
    playPop();
    setChallengeIdx(0);
    setEvaluation(null);
    setDisplayedScore(0);
    setCurrentSnapshotUrl('');
    setSavedArtworks([]);
    setUsedPeek(false);
    setPeekingNow(false);
    setShowGallery(false);
    setShowConfetti(false);
    strokesRef.current = [];
    setStrokes([]);
  };

  const progressPct = showGallery
    ? 100
    : Math.round(((challengeIdx + (evaluation ? 1 : 0)) / totalChallenges) * 100);

  return (
    <div className="min-h-screen bikar-dot-grid flex flex-col">
      <ConfettiCanvas active={showConfetti} />

      {/* Top Sticky Studio HUD */}
      <header className="sticky top-0 z-30 bg-white/92 backdrop-blur-md border-b border-[#111827]/12">
        <div className="max-w-5xl mx-auto px-3 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2">
          {/* Row 1 Start: Back to Bikari */}
          <button
            type="button"
            onClick={() => {
              playPop();
              onBackHome();
            }}
            data-testid="draw-back-btn"
            className="tactile-btn order-1 inline-flex items-center gap-1.5 min-h-[38px] sm:min-h-[40px] px-2.5 sm:px-3 py-1 rounded-xl bg-white border-2 border-[#111827]/12 hover:border-[#111827]/35 text-[#111827] text-xs sm:text-sm font-extrabold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowRight className="w-4 h-4 shrink-0" />
            <span>بازگشت به بیکاری</span>
          </button>

          {/* Row 1 End on mobile: Mute */}
          <div className="order-2 sm:order-3 flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'وصل کردن صدا' : 'قطع کردن صدا'}
              aria-pressed={muted}
              className="tactile-btn inline-flex items-center justify-center min-w-[38px] min-h-[38px] sm:min-w-[40px] sm:min-h-[40px] px-2 rounded-xl bg-white border-2 border-[#111827]/12 hover:border-[#111827]/35 text-[#111827] cursor-pointer"
            >
              {muted ? (
                <VolumeX className="w-4 h-4 text-red-600" />
              ) : (
                <Volume2 className="w-4 h-4 text-emerald-600" />
              )}
            </button>
          </div>

          {/* Row 2 on mobile / Center on desktop: Challenge Indicator + Live Average */}
          <div className="order-3 sm:order-2 w-full sm:w-auto flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
            <div
              data-testid="draw-stage-badge"
              className="inline-flex items-center gap-1.5 min-h-[34px] sm:min-h-[40px] px-3 py-1 rounded-xl bg-violet-50 border-2 border-violet-200 text-violet-950 text-xs sm:text-sm font-black tabular-nums whitespace-nowrap"
            >
              <span>
                چالش {toPersianDigits(challengeIdx + 1)} از {toPersianDigits(totalChallenges)}
              </span>
              <span className="text-violet-300">|</span>
              <span>
                {currentChallenge.emoji} {currentChallenge.title}
              </span>
            </div>

            {liveAverage !== null && (
              <div
                data-testid="draw-average-badge"
                className="inline-flex items-center gap-1 min-h-[34px] sm:min-h-[40px] px-2.5 sm:px-3 py-1 rounded-xl bg-amber-50 border-2 border-amber-200 text-amber-900 text-xs sm:text-sm font-black tabular-nums whitespace-nowrap"
              >
                <span>میانگین: {toPersianDigits(liveAverage)}٪</span>
              </div>
            )}
          </div>
        </div>

        {/* Thin Studio Progress Bar */}
        <div className="w-full h-1.5 bg-gray-200/80 overflow-hidden" dir="ltr">
          <div
            className="h-full bg-gradient-to-r from-violet-600 to-fuchsia-500 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-3xl mx-auto px-3 sm:px-6 py-5 sm:py-8 flex flex-col justify-center">
        {showGallery ? (
          <ArtExhibitionGallery
            artworks={savedArtworks}
            usedPeek={usedPeek}
            onRestart={handleRestartAll}
            onBackHome={onBackHome}
          />
        ) : (
          <div className="space-y-4">
            {/* Prompt Card */}
            <div className="bg-white rounded-3xl border-2 border-[#111827]/12 p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-[#111827]">
                  {currentChallenge.emoji} {currentChallenge.title} رو از حافظه بکش!
                </h1>
                <p className="text-xs sm:text-sm font-semibold text-[#4B5563] mt-1">
                  {currentChallenge.subtitle}
                </p>
              </div>

              {/* One-time 0.7s Peek Cheat Button */}
              {!evaluation && (
                <button
                  type="button"
                  onClick={handlePeekCheat}
                  disabled={usedPeek}
                  data-testid="draw-peek-btn"
                  className={`tactile-btn shrink-0 inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-2xl border-2 text-xs sm:text-sm font-black whitespace-nowrap cursor-pointer transition-colors ${
                    usedPeek
                      ? 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed'
                      : 'bg-amber-50 border-amber-400 hover:bg-amber-100 text-amber-900'
                  }`}
                >
                  <Eye className="w-4 h-4 shrink-0" />
                  <span>{usedPeek ? 'تقلب مصرف شد 👀' : 'تقلب نیم‌ثانیه‌ای 👀'}</span>
                </button>
              )}
            </div>

            {/* Canvas Studio OR Side-by-Side Comparison */}
            <div className="bg-white rounded-3xl border-[3px] border-[#111827] p-3 sm:p-4 shadow-[0_12px_30px_-12px_rgba(17,24,39,0.16)]">
              {evaluation && compareMode === 'side-by-side' ? (
                <div
                  data-testid="side-by-side-comparison"
                  className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                >
                  <div className="rounded-2xl border-2 border-gray-200 bg-[#FAFAF9] p-3 text-center">
                    <span className="block text-xs font-black text-[#4B5563] mb-2">
                      نقاشی تو 🎨
                    </span>
                    <div className="aspect-[4/3] rounded-xl bg-white border border-gray-200 overflow-hidden flex items-center justify-center">
                      {currentSnapshotUrl ? (
                        <img
                          src={currentSnapshotUrl}
                          alt="نقاشی شما"
                          className="w-full h-full object-contain"
                        />
                      ) : null}
                    </div>
                  </div>
                  <div className="rounded-2xl border-2 border-emerald-300 bg-emerald-50/40 p-3 text-center">
                    <span className="block text-xs font-black text-emerald-800 mb-2">
                      شکل اصلی ✅
                    </span>
                    <div className="aspect-[4/3] rounded-xl bg-white border border-emerald-200 p-4 flex items-center justify-center">
                      <ReferenceShapeSvg
                        paths={currentChallenge.referencePaths}
                        className="w-full h-full max-w-[220px]"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  ref={containerRef}
                  className="relative w-full rounded-2xl overflow-hidden border-2 border-gray-200 bg-white"
                >
                  <canvas
                    ref={canvasRef}
                    data-testid="draw-memory-canvas"
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={finishStroke}
                    onPointerCancel={finishStroke}
                    className={`block w-full touch-none select-none ${
                      evaluation ? 'cursor-default' : 'cursor-crosshair'
                    }`}
                  />

                  {/* Subtle empty hint before first stroke */}
                  {strokes.length === 0 && !evaluation && !peekingNow && (
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                      <span className="px-4 py-2 rounded-2xl bg-white/85 border border-gray-200 text-xs sm:text-sm font-bold text-gray-400">
                        با انگشت یا ماوس اینجا بکش...
                      </span>
                    </div>
                  )}

                  {/* Active Peek Toast */}
                  {peekingNow && (
                    <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-xl bg-violet-700 text-white text-xs font-black shadow-md">
                      سریع نگاه کن! 👀
                    </div>
                  )}

                  {/* Overlay Legend */}
                  {evaluation && compareMode === 'overlay' && (
                    <div className="pointer-events-none absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-600/95 text-white text-[11px] font-black shadow">
                      <span>خط‌چین سبز = شکل اصلی</span>
                    </div>
                  )}
                </div>
              )}

              {/* Drawing Toolbar (Hidden after submit) */}
              {!evaluation ? (
                <div className="mt-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    {/* 4 Ink Colors */}
                    <div className="flex items-center gap-1.5" role="group" aria-label="انتخاب رنگ قلم">
                      {INK_COLORS.map((c) => {
                        const selected = inkColor === c.hex;
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => {
                              playSwitch();
                              setInkColor(c.hex);
                            }}
                            aria-label={c.label}
                            aria-pressed={selected}
                            className={`w-9 h-9 rounded-xl border-2 flex items-center justify-center cursor-pointer transition-transform ${
                              selected
                                ? 'border-violet-600 scale-110 ring-2 ring-violet-200'
                                : 'border-gray-200 hover:scale-105'
                            }`}
                          >
                            <span
                              className="w-5 h-5 rounded-full"
                              style={{ backgroundColor: c.hex }}
                            />
                          </button>
                        );
                      })}
                    </div>

                    {/* 3 Brush Thicknesses */}
                    <div className="flex items-center gap-1.5" role="group" aria-label="انتخاب ضخامت قلم">
                      {BRUSH_WIDTHS.map((b) => {
                        const selected = brushWidth === b.px;
                        return (
                          <button
                            key={b.id}
                            type="button"
                            onClick={() => {
                              playSwitch();
                              setBrushWidth(b.px);
                            }}
                            aria-pressed={selected}
                            className={`min-h-[36px] px-2.5 rounded-xl border-2 text-xs font-extrabold cursor-pointer transition-colors ${
                              selected
                                ? 'bg-violet-50 border-violet-500 text-violet-900'
                                : 'bg-white border-gray-200 text-[#4B5563] hover:border-gray-300'
                            }`}
                          >
                            {b.label}
                          </button>
                        );
                      })}
                    </div>

                    {/* Undo & Clear */}
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={handleUndo}
                        disabled={strokes.length === 0}
                        data-testid="draw-undo-btn"
                        className="tactile-btn inline-flex items-center gap-1 min-h-[38px] px-3 rounded-xl bg-white border-2 border-gray-200 hover:border-gray-400 text-[#111827] text-xs font-extrabold cursor-pointer disabled:opacity-45"
                      >
                        <Undo2 className="w-3.5 h-3.5" />
                        <span>برگشت</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleClear}
                        disabled={strokes.length === 0}
                        data-testid="draw-clear-btn"
                        className="tactile-btn inline-flex items-center gap-1 min-h-[38px] px-3 rounded-xl bg-white border-2 border-red-200 hover:border-red-400 text-red-700 text-xs font-extrabold cursor-pointer disabled:opacity-45"
                      >
                        <Eraser className="w-3.5 h-3.5" />
                        <span>پاک کردن</span>
                      </button>
                    </div>
                  </div>

                  {/* Primary Submit Button */}
                  <button
                    type="button"
                    onClick={handleSubmitDrawing}
                    disabled={strokes.length === 0}
                    data-testid="draw-submit-btn"
                    className="tactile-btn w-full min-h-[54px] px-6 py-3 rounded-2xl bg-violet-700 hover:bg-violet-800 text-white font-black text-base inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    <Sparkles className="w-5 h-5" />
                    <span>ثبت نقاشی و نمره‌دهی!</span>
                  </button>
                </div>
              ) : (
                /* Evaluation Result & Comparison Controls */
                <div
                  data-testid="draw-evaluation-panel"
                  className="mt-4 space-y-4 animate-bikar-pop"
                >
                  {/* Score + Critique + Mode Switch */}
                  <div className="rounded-2xl bg-[#F8F8F6] border-2 border-[#111827]/10 p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="text-center sm:text-right flex-1">
                      <div className="flex items-center justify-center sm:justify-start gap-2.5">
                        <span
                          data-testid="draw-score-value"
                          className={`text-4xl sm:text-5xl font-black tabular-nums ${
                            evaluation.score >= 70
                              ? 'text-emerald-600'
                              : evaluation.score >= 45
                                ? 'text-amber-600'
                                : 'text-red-600'
                          }`}
                        >
                          {toPersianDigits(displayedScore)}٪
                        </span>
                        <span className="text-xs font-extrabold px-2.5 py-1 rounded-xl bg-white border border-gray-200 text-[#4B5563]">
                          شباهت به اصل
                        </span>
                      </div>
                      <p
                        data-testid="draw-critique-text"
                        className="mt-2 text-sm sm:text-base font-extrabold text-[#111827]"
                      >
                        {evaluation.critique}
                      </p>
                    </div>

                    {/* Compare Mode Switch: Overlay / Side-by-Side */}
                    <div className="inline-flex rounded-2xl bg-white border-2 border-gray-200 p-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          playSwitch();
                          setCompareMode('overlay');
                        }}
                        data-testid="compare-overlay-btn"
                        aria-pressed={compareMode === 'overlay'}
                        className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-xl text-xs font-black cursor-pointer transition-colors ${
                          compareMode === 'overlay'
                            ? 'bg-violet-700 text-white'
                            : 'text-[#4B5563] hover:text-[#111827]'
                        }`}
                      >
                        <Layers className="w-3.5 h-3.5" />
                        <span>روی هم</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          playSwitch();
                          setCompareMode('side-by-side');
                        }}
                        data-testid="compare-side-btn"
                        aria-pressed={compareMode === 'side-by-side'}
                        className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-xl text-xs font-black cursor-pointer transition-colors ${
                          compareMode === 'side-by-side'
                            ? 'bg-violet-700 text-white'
                            : 'text-[#4B5563] hover:text-[#111827]'
                        }`}
                      >
                        <Columns2 className="w-3.5 h-3.5" />
                        <span>کنار هم</span>
                      </button>
                    </div>
                  </div>

                  {/* Retry & Next Challenge Buttons */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={handleRetryCurrent}
                      data-testid="draw-retry-btn"
                      className="tactile-btn min-h-[50px] px-5 py-3 rounded-2xl bg-white border-2 border-[#111827]/15 hover:border-[#111827]/35 text-[#111827] font-extrabold text-sm sm:text-base inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4 shrink-0" />
                      <span>تلاش مجدد این شکل</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleNextChallenge}
                      data-testid="draw-next-btn"
                      className="tactile-btn min-h-[50px] px-5 py-3 rounded-2xl bg-violet-700 hover:bg-violet-800 text-white font-black text-sm sm:text-base inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>
                        {challengeIdx + 1 >= totalChallenges
                          ? 'مشاهده نمایشگاه آثارم 🎨'
                          : 'چالش بعدی'}
                      </span>
                      {challengeIdx + 1 < totalChallenges && (
                        <ArrowLeft className="w-4 h-4 shrink-0" />
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
