import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Download,
  Eye,
  RotateCcw,
  Search,
  Sparkles,
  Timer,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  FIND_CROWD_LEVELS,
  TARGET_HIT_RADIUS,
  WRONG_CLICK_PENALTY_SEC,
  computeCrowdSummary,
  computeStageScore,
  createWantedPreviewEntity,
  drawCrowdEntity,
  evaluateCrowdClick,
  markFindCrowdCompleted,
  spawnCrowdForLevel,
  stepCrowdEntities,
  type CrowdEntity,
  type CrowdLevelConfig,
  type StageRecord,
} from './findCrowdEngine';
import { generateCertificateSerial, toPersianDigits } from '../utils/persian';
import { downloadEagleEyeReportPng } from '../utils/eagleEyeCanvas';
import {
  playError,
  playFanfare,
  playPop,
  playPress,
  playTick,
  vibrate,
} from '../utils/sound';
import { ConfettiCanvas } from '../components/ConfettiCanvas';

interface FindCrowdGameProps {
  muted: boolean;
  onToggleMute: () => void;
  onBackHome: () => void;
  onComplete: () => void;
}

type RoundPhase = 'playing' | 'found' | 'timeout' | 'finished';

interface MissMarker {
  x: number;
  y: number;
  createdAt: number;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  isStar: boolean;
  rot: number;
  rotSpeed: number;
}

interface StarDot {
  nx: number;
  ny: number;
  r: number;
  alpha: number;
}

const COSMOS_STARS: readonly StarDot[] = Array.from({ length: 56 }, (_, i) => ({
  nx: ((i * 73 + 19) % 100) / 100,
  ny: ((i * 41 + 31) % 100) / 100,
  r: 0.9 + (i % 3) * 0.65,
  alpha: 0.28 + ((i * 17) % 52) / 100,
}));

const CONFETTI_DECOR = Array.from({ length: 34 }, (_, i) => ({
  nx: ((i * 67 + 13) % 94) / 100 + 0.03,
  ny: ((i * 43 + 23) % 92) / 100 + 0.04,
  angle: ((i * 37) % 180) * (Math.PI / 180),
  color: ['#F472B6', '#38BDF8', '#FACC15', '#34D399', '#A78BFA'][i % 5],
  isStrip: i % 2 === 0,
}));

function getInitialStageIndex(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('stage') ?? params.get('level');
    if (!raw) return 0;
    const parsed = Number.parseInt(raw, 10);
    if (Number.isNaN(parsed)) return 0;
    return Math.max(0, Math.min(FIND_CROWD_LEVELS.length - 1, parsed - 1));
  } catch {
    return 0;
  }
}

function drawStarShape(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  outerR: number,
  rot: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? outerR : outerR * 0.42;
    const a = (i * Math.PI) / 4;
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Large 88x88 Detective Wanted Poster Canvas rendering the EXACT same vector character
 * as the main arena so players instantly recognize every detail.
 */
function WantedTargetCanvas({ level }: { level: CrowdLevelConfig }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const logicalSize = 88;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.width = Math.round(logicalSize * dpr);
    canvas.height = Math.round(logicalSize * dpr);

    const preview = createWantedPreviewEntity(level, logicalSize / 2, logicalSize / 2 + 2);
    let rafId = 0;

    const render = (now: number) => {
      const t = now / 1000;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, logicalSize, logicalSize);

      // Rich stage-matched card backdrop
      ctx.fillStyle = level.bgColor;
      ctx.fillRect(0, 0, logicalSize, logicalSize);

      // Soft inner spotlight disc behind target character
      const spotGrad = ctx.createRadialGradient(
        logicalSize / 2,
        logicalSize / 2,
        6,
        logicalSize / 2,
        logicalSize / 2,
        40
      );
      spotGrad.addColorStop(
        0,
        level.isDarkArena ? 'rgba(56, 189, 248, 0.24)' : 'rgba(255, 255, 255, 0.85)'
      );
      spotGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = spotGrad;
      ctx.beginPath();
      ctx.arc(logicalSize / 2, logicalSize / 2, 40, 0, Math.PI * 2);
      ctx.fill();

      preview.x = logicalSize / 2;
      preview.y = logicalSize / 2 + 1 + Math.sin(t * 3.1) * 2.0;
      if (level.id === 'office-tea') {
        preview.angle = Math.sin(t * 2.1) * 0.14;
      } else if (level.id === 'rocket-chaos') {
        preview.angle = -Math.PI / 6 + Math.sin(t * 3) * 0.07;
      } else {
        preview.angle = 0;
      }

      drawCrowdEntity(ctx, preview, t, 1.44);
      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, [level]);

  return (
    <div className="relative shrink-0">
      <canvas
        ref={canvasRef}
        data-testid="wanted-preview-canvas"
        className="w-[88px] h-[88px] rounded-2xl border-2 border-[#111827] shadow-[0_3px_0_0_rgba(17,24,39,0.16)] block"
      />
      <span className="absolute -top-2 -right-2 px-2 py-0.5 rounded-lg bg-red-600 text-white text-[10px] font-black border border-[#111827] shadow-xs">
        هدف
      </span>
    </div>
  );
}

export function FindCrowdGame({
  muted,
  onToggleMute,
  onBackHome,
  onComplete,
}: FindCrowdGameProps) {
  const [initialStage] = useState<number>(() => getInitialStageIndex());
  const [stageIndex, setStageIndex] = useState(initialStage);
  const [phase, setPhase] = useState<RoundPhase>('playing');
  const [timeLeft, setTimeLeft] = useState<number>(
    FIND_CROWD_LEVELS[initialStage]?.timeLimitSec ?? FIND_CROWD_LEVELS[0].timeLimitSec
  );
  const [totalScore, setTotalScore] = useState(0);
  const [records, setRecords] = useState<StageRecord[]>([]);
  const [lastRoundResult, setLastRoundResult] = useState<{
    found: boolean;
    timeTakenSec: number;
    score: number;
  } | null>(null);
  const [penaltyFlash, setPenaltyFlash] = useState(false);
  const [confettiActive, setConfettiActive] = useState(false);

  const [playerName, setPlayerName] = useState('');
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const serial = useMemo(() => generateCertificateSerial(), []);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const arenaDimsRef = useRef({ width: 760, height: 470 });

  const entitiesRef = useRef<CrowdEntity[]>([]);
  const phaseRef = useRef<RoundPhase>('playing');
  phaseRef.current = phase;
  const stageIndexRef = useRef(initialStage);
  stageIndexRef.current = stageIndex;
  const timeLeftRef = useRef<number>(
    FIND_CROWD_LEVELS[initialStage]?.timeLimitSec ?? FIND_CROWD_LEVELS[0].timeLimitSec
  );
  const stageElapsedRef = useRef(0);
  const wrongClicksStageRef = useRef(0);
  const revealStartRef = useRef(0);
  const missMarkersRef = useRef<MissMarker[]>([]);
  const particlesRef = useRef<BurstParticle[]>([]);
  const flashlightPosRef = useRef<{ x: number; y: number }>({ x: 380, y: 235 });
  const dragOriginRef = useRef<{ x: number; y: number; moved: boolean } | null>(null);

  const timersRef = useRef<number[]>([]);
  const scheduleTimer = useCallback((fn: () => void, delayMs: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, delayMs);
    timersRef.current.push(id);
    return id;
  }, []);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const level = FIND_CROWD_LEVELS[stageIndex] ?? FIND_CROWD_LEVELS[0];

  useEffect(() => {
    document.body.dataset.state = phase === 'finished' ? 'gameover' : 'playing';
    document.body.dataset.stage = String(stageIndex + 1);
    return () => {
      delete document.body.dataset.state;
      delete document.body.dataset.stage;
    };
  }, [phase, stageIndex]);

  const initStage = useCallback(
    (idx: number) => {
      clearTimers();
      const targetLevel = FIND_CROWD_LEVELS[idx];
      if (!targetLevel) return;

      const { width, height } = arenaDimsRef.current;
      entitiesRef.current = spawnCrowdForLevel(targetLevel, width, height);
      timeLeftRef.current = targetLevel.timeLimitSec;
      stageElapsedRef.current = 0;
      wrongClicksStageRef.current = 0;
      missMarkersRef.current = [];
      particlesRef.current = [];
      flashlightPosRef.current = { x: width * 0.5, y: height * 0.5 };
      dragOriginRef.current = null;

      setStageIndex(idx);
      setPhase('playing');
      setTimeLeft(targetLevel.timeLimitSec);
      setLastRoundResult(null);
      setPenaltyFlash(false);
    },
    [clearTimers]
  );

  const initializedRef = useRef(false);
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const measure = () => {
      const rect = container.getBoundingClientRect();
      const w = Math.max(300, Math.round(rect.width));
      const h = w < 520 ? 390 : 470;
      arenaDimsRef.current = { width: w, height: h };

      const canvas = canvasRef.current;
      if (canvas) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        canvas.style.width = `${w}px`;
        canvas.style.height = `${h}px`;
      }

      if (!initializedRef.current) {
        initializedRef.current = true;
        initStage(initialStage);
      } else if (entitiesRef.current.length > 0) {
        const pad = 24;
        for (const e of entitiesRef.current) {
          e.x = Math.max(pad, Math.min(w - pad, e.x));
          e.y = Math.max(pad, Math.min(h - pad, e.y));
        }
      }
    };

    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    return () => observer.disconnect();
  }, [initStage, initialStage, phase]);

  const advanceStage = useCallback(() => {
    clearTimers();
    playPress();
    const nextIdx = stageIndexRef.current + 1;
    if (nextIdx >= FIND_CROWD_LEVELS.length) {
      setPhase('finished');
      setConfettiActive(true);
      markFindCrowdCompleted();
      playFanfare();
      onComplete();
    } else {
      initStage(nextIdx);
    }
  }, [clearTimers, initStage, onComplete]);

  const handleRestartAll = useCallback(() => {
    clearTimers();
    playPop();
    setTotalScore(0);
    setRecords([]);
    setConfettiActive(false);
    setCopied(false);
    if (phaseRef.current === 'finished') {
      initializedRef.current = false;
      setStageIndex(0);
      setTimeLeft(FIND_CROWD_LEVELS[0].timeLimitSec);
      setLastRoundResult(null);
      setPhase('playing');
    } else {
      initializedRef.current = true;
      initStage(0);
    }
  }, [clearTimers, initStage]);

  const triggerTimeout = useCallback(() => {
    if (phaseRef.current !== 'playing') return;
    phaseRef.current = 'timeout';
    revealStartRef.current = performance.now();
    playError();
    vibrate([25, 40, 25]);

    const curIdx = stageIndexRef.current;
    const curLevel = FIND_CROWD_LEVELS[curIdx];
    const rec: StageRecord = {
      stageIndex: curIdx,
      found: false,
      timeTakenSec: curLevel.timeLimitSec,
      remainingSec: 0,
      score: 0,
      wrongClicks: wrongClicksStageRef.current,
    };

    setTimeLeft(0);
    setPhase('timeout');
    setLastRoundResult({ found: false, timeTakenSec: curLevel.timeLimitSec, score: 0 });
    setRecords((prev) => [...prev, rec]);
  }, []);

  const triggerFound = useCallback((target: CrowdEntity) => {
    if (phaseRef.current !== 'playing') return;
    phaseRef.current = 'found';
    revealStartRef.current = performance.now();
    playPop();
    playFanfare();
    vibrate([18, 28, 36]);

    const curIdx = stageIndexRef.current;
    const curLevel = FIND_CROWD_LEVELS[curIdx];
    const rem = Math.max(0, timeLeftRef.current);
    const taken = Number(
      Math.max(0.1, Math.min(curLevel.timeLimitSec, stageElapsedRef.current)).toFixed(1)
    );
    const stageScore = computeStageScore(curIdx, rem);

    // Cinematic burst of golden & emerald 4-point stars + luminous confetti sparks
    const burstColors = ['#FACC15', '#10B981', '#34D399', '#FDE047', '#38BDF8', '#FFFFFF'];
    particlesRef.current = Array.from({ length: 28 }, (_, i) => {
      const angle = (Math.PI * 2 * i) / 28 + Math.random() * 0.22;
      const speed = 65 + Math.random() * 155;
      return {
        x: target.x,
        y: target.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color: burstColors[i % burstColors.length],
        size: i % 2 === 0 ? 7.5 : 4.2,
        life: 1,
        isStar: i % 2 === 0,
        rot: Math.random() * Math.PI,
        rotSpeed: (Math.random() > 0.5 ? 1 : -1) * 5.5,
      };
    });

    const rec: StageRecord = {
      stageIndex: curIdx,
      found: true,
      timeTakenSec: taken,
      remainingSec: rem,
      score: stageScore,
      wrongClicks: wrongClicksStageRef.current,
    };

    setPhase('found');
    setTotalScore((prev) => prev + stageScore);
    setLastRoundResult({ found: true, timeTakenSec: taken, score: stageScore });
    setRecords((prev) => [...prev, rec]);
  }, []);

  // Main 60fps Canvas Render & Simulation Loop
  useEffect(() => {
    if (phase === 'finished') return;

    let rafId = 0;
    let lastTs = performance.now();
    let lastUiSync = 0;

    const drawBackdrop = (
      ctx: CanvasRenderingContext2D,
      curLevel: CrowdLevelConfig,
      w: number,
      h: number,
      t: number
    ) => {
      ctx.fillStyle = curLevel.bgColor;
      ctx.fillRect(0, 0, w, h);

      switch (curLevel.id) {
        case 'alley-cats': {
          // Warm Courtyard Cobblestones + Dappled Corner Foliage Shadows
          const stoneW = 54;
          const stoneH = 38;
          ctx.strokeStyle = 'rgba(180, 130, 60, 0.22)';
          ctx.lineWidth = 1.6;
          for (let row = 0; row * stoneH < h + stoneH; row++) {
            const offset = (row % 2) * (stoneW / 2);
            for (let col = -1; col * stoneW < w + stoneW; col++) {
              const sx = col * stoneW + offset;
              const sy = row * stoneH;
              if ((row + col) % 3 === 0) {
                ctx.fillStyle = 'rgba(245, 158, 11, 0.08)';
                ctx.fillRect(sx + 2, sy + 2, stoneW - 4, stoneH - 4);
              }
              ctx.strokeRect(sx + 1, sy + 1, stoneW - 2, stoneH - 2);
            }
          }
          // Soft corner leafy shadows
          ctx.fillStyle = 'rgba(21, 128, 61, 0.09)';
          for (const [lx, ly, r] of [
            [20, 14, 58],
            [74, 6, 42],
            [w - 24, h - 14, 64],
            [w - 80, h - 8, 44],
          ]) {
            ctx.beginPath();
            ctx.arc(lx, ly, r, 0, Math.PI * 2);
            ctx.fill();
          }
          break;
        }

        case 'hat-faces': {
          // Metro Station Stone Floor Tiles + Tactile Yellow Safety Strips
          const tileSize = 48;
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.34)';
          ctx.lineWidth = 1.4;
          for (let x = 0; x < w; x += tileSize) {
            for (let y = 0; y < h; y += tileSize) {
              if (((x / tileSize + y / tileSize) | 0) % 2 === 0) {
                ctx.fillStyle = 'rgba(226, 232, 240, 0.55)';
                ctx.fillRect(x, y, tileSize, tileSize);
              }
              ctx.strokeRect(x, y, tileSize, tileSize);
            }
          }
          // Subtle metro safety trim bars
          ctx.fillStyle = 'rgba(250, 204, 21, 0.32)';
          ctx.fillRect(0, 0, w, 10);
          ctx.fillRect(0, h - 10, w, 10);
          break;
        }

        case 'office-tea': {
          // Warm Cafe / Office Wooden Tabletop + Subtle Coaster Circles
          ctx.strokeStyle = 'rgba(180, 130, 88, 0.24)';
          ctx.lineWidth = 1.6;
          for (let y = 46; y < h; y += 52) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(w, y);
            ctx.stroke();
          }
          // Subtle woven coaster rings
          ctx.strokeStyle = 'rgba(217, 119, 6, 0.14)';
          ctx.lineWidth = 2;
          for (let cx = 75; cx < w; cx += 155) {
            for (let cy = 75; cy < h; cy += 140) {
              ctx.beginPath();
              ctx.arc(cx, cy, 28, 0, Math.PI * 2);
              ctx.stroke();
            }
          }
          break;
        }

        case 'rush-hour': {
          // Real Asphalt Intersection with Zebra Crosswalks & Yellow Center Dividers
          ctx.fillStyle = '#1E293B';
          ctx.fillRect(0, 0, w, h);
          // Subtle asphalt speckle grain
          ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
          for (let i = 0; i < 90; i++) {
            ctx.fillRect(((i * 97) % w), ((i * 61) % h), 2, 2);
          }
          // Double yellow center lines (horizontal & vertical)
          ctx.strokeStyle = 'rgba(250, 204, 21, 0.52)';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(0, h / 2 - 3);
          ctx.lineTo(w, h / 2 - 3);
          ctx.moveTo(0, h / 2 + 3);
          ctx.lineTo(w, h / 2 + 3);
          ctx.moveTo(w / 2 - 3, 0);
          ctx.lineTo(w / 2 - 3, h);
          ctx.moveTo(w / 2 + 3, 0);
          ctx.lineTo(w / 2 + 3, h);
          ctx.stroke();
          // White zebra crosswalks around center intersection
          ctx.fillStyle = 'rgba(248, 250, 252, 0.24)';
          for (let sy = 20; sy < h - 20; sy += 26) {
            if (Math.abs(sy - h / 2) > 55) {
              ctx.fillRect(w / 2 - 58, sy, 22, 13);
              ctx.fillRect(w / 2 + 36, sy, 22, 13);
            }
          }
          for (let sx = 24; sx < w - 24; sx += 28) {
            if (Math.abs(sx - w / 2) > 65) {
              ctx.fillRect(sx, h / 2 - 58, 14, 22);
              ctx.fillRect(sx, h / 2 + 36, 14, 22);
            }
          }
          break;
        }

        case 'night-patrol': {
          // Dark PCB Circuit Board Backdrop (visible inside flashlight beam!)
          ctx.strokeStyle = 'rgba(16, 185, 129, 0.24)';
          ctx.lineWidth = 2;
          for (let x = 36; x < w; x += 68) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, h * 0.42);
            ctx.lineTo(x + 22, h * 0.52);
            ctx.lineTo(x + 22, h);
            ctx.stroke();
            ctx.fillStyle = 'rgba(56, 189, 248, 0.28)';
            ctx.beginPath();
            ctx.arc(x, h * 0.42, 4, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
          for (let y = 44; y < h; y += 72) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(w, y);
            ctx.stroke();
          }
          break;
        }

        case 'twin-trap': {
          // Chic Geometric Diamond Wallpaper
          ctx.strokeStyle = 'rgba(139, 92, 246, 0.14)';
          ctx.lineWidth = 1.4;
          const step = 42;
          for (let x = -h; x < w + h; x += step) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x + h, h);
            ctx.moveTo(x + h, 0);
            ctx.lineTo(x, h);
            ctx.stroke();
          }
          break;
        }

        case 'rocket-chaos': {
          // Deep Galaxy Nebula + Twinkling Stars + Faint Ringed Planets
          const neb = ctx.createRadialGradient(w * 0.35, h * 0.4, 20, w * 0.5, h * 0.5, w * 0.75);
          neb.addColorStop(0, 'rgba(99, 102, 241, 0.28)');
          neb.addColorStop(0.55, 'rgba(88, 28, 135, 0.18)');
          neb.addColorStop(1, 'rgba(11, 16, 38, 0)');
          ctx.fillStyle = neb;
          ctx.fillRect(0, 0, w, h);

          // Faint ringed Saturn-like planet
          ctx.save();
          ctx.globalAlpha = 0.22;
          ctx.fillStyle = '#F59E0B';
          ctx.beginPath();
          ctx.arc(w * 0.82, h * 0.24, 34, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#FDE68A';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.ellipse(w * 0.82, h * 0.24, 56, 14, -0.25, 0, Math.PI * 2);
          ctx.stroke();
          // Distant moon
          ctx.fillStyle = '#38BDF8';
          ctx.beginPath();
          ctx.arc(w * 0.16, h * 0.76, 22, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          // Twinkling stars
          for (const s of COSMOS_STARS) {
            const twinkle = 0.65 + 0.35 * Math.sin(t * 3.2 + s.nx * 20);
            ctx.fillStyle = `rgba(226, 232, 240, ${(s.alpha * twinkle).toFixed(2)})`;
            ctx.beginPath();
            ctx.arc(s.nx * w, s.ny * h, s.r, 0, Math.PI * 2);
            ctx.fill();
          }
          break;
        }

        case 'crowd-ocean': {
          // Festive Carnival Backdrop with Soft Pastel Floating Confetti
          for (const c of CONFETTI_DECOR) {
            ctx.save();
            ctx.translate(c.nx * w, c.ny * h);
            ctx.rotate(c.angle);
            ctx.globalAlpha = 0.28;
            ctx.fillStyle = c.color;
            if (c.isStrip) {
              ctx.fillRect(-7, -2.5, 14, 5);
            } else {
              ctx.beginPath();
              ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
          }
          break;
        }
      }
    };

    const tick = (now: number) => {
      const dtSec = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      const timeSec = now / 1000;

      const curLevel = FIND_CROWD_LEVELS[stageIndexRef.current];
      const { width: w, height: h } = arenaDimsRef.current;

      if (phaseRef.current === 'playing') {
        stepCrowdEntities(entitiesRef.current, curLevel, dtSec, timeSec, w, h);
        stageElapsedRef.current += dtSec;
        timeLeftRef.current = Math.max(0, timeLeftRef.current - dtSec);

        if (timeLeftRef.current <= 0) {
          triggerTimeout();
        } else if (now - lastUiSync >= 80) {
          lastUiSync = now;
          setTimeLeft(timeLeftRef.current);
        }
      }

      if (particlesRef.current.length > 0) {
        for (const p of particlesRef.current) {
          p.x += p.vx * dtSec;
          p.y += p.vy * dtSec;
          p.vx *= 0.94;
          p.vy *= 0.94;
          p.rot += p.rotSpeed * dtSec;
          p.life = Math.max(0, p.life - dtSec * 1.15);
        }
        particlesRef.current = particlesRef.current.filter((p) => p.life > 0);
      }

      if (missMarkersRef.current.length > 0) {
        missMarkersRef.current = missMarkersRef.current.filter(
          (m) => now - m.createdAt < 950
        );
      }

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        drawBackdrop(ctx, curLevel, w, h, timeSec);

        const isRevealing = phaseRef.current === 'found' || phaseRef.current === 'timeout';
        const revealProgress = isRevealing
          ? Math.min(1, (now - revealStartRef.current) / 380)
          : 0;
        const decoyAlpha = isRevealing ? 1 - revealProgress * 0.88 : 1;

        let targetEntity: CrowdEntity | null = null;

        for (let i = 0; i < entitiesRef.current.length; i++) {
          const ent = entitiesRef.current[i];
          if (ent.isTarget) {
            targetEntity = ent;
            if (!isRevealing) {
              ctx.globalAlpha = 1;
              drawCrowdEntity(ctx, ent, timeSec, 1);
            }
          } else {
            ctx.globalAlpha = decoyAlpha;
            drawCrowdEntity(ctx, ent, timeSec, 1);
          }
        }
        ctx.globalAlpha = 1;

        // Stage 5 Flashlight Mask: Pitch black outside, warm beam inside!
        if (curLevel.isFlashlight && !isRevealing) {
          const fx = flashlightPosRef.current.x;
          const fy = flashlightPosRef.current.y;
          const lightRadius = w < 480 ? 102 : 122;

          // Subtle warm yellow flashlight glow tint inside beam
          const warmTint = ctx.createRadialGradient(fx, fy, 4, fx, fy, lightRadius * 0.9);
          warmTint.addColorStop(0, 'rgba(254, 249, 195, 0.16)');
          warmTint.addColorStop(1, 'rgba(254, 249, 195, 0)');
          ctx.fillStyle = warmTint;
          ctx.beginPath();
          ctx.arc(fx, fy, lightRadius * 0.9, 0, Math.PI * 2);
          ctx.fill();

          const grad = ctx.createRadialGradient(fx, fy, 20, fx, fy, lightRadius);
          grad.addColorStop(0, 'rgba(2, 6, 23, 0)');
          grad.addColorStop(0.65, 'rgba(2, 6, 23, 0.22)');
          grad.addColorStop(0.9, 'rgba(2, 6, 23, 0.96)');
          grad.addColorStop(1, 'rgba(2, 6, 23, 0.99)');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, w, h);

          ctx.strokeStyle = 'rgba(250, 204, 21, 0.35)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(fx, fy, lightRadius * 0.87, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Cinematic Golden-Emerald Closing Highlight Ring on Found / Timeout
        if (isRevealing && targetEntity) {
          const pulse = 1 + 0.08 * Math.sin(timeSec * 8);
          const closingScale = 1 + (1 - revealProgress) * 1.4;
          const isFound = phaseRef.current === 'found';

          ctx.save();
          // Warm outer halo
          ctx.fillStyle = isFound
            ? 'rgba(16, 185, 129, 0.24)'
            : 'rgba(245, 158, 11, 0.26)';
          ctx.beginPath();
          ctx.arc(targetEntity.x, targetEntity.y, 44 * pulse, 0, Math.PI * 2);
          ctx.fill();

          // Closing golden outer lock ring
          ctx.strokeStyle = isFound ? '#FACC15' : '#F59E0B';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.arc(targetEntity.x, targetEntity.y, 38 * closingScale, 0, Math.PI * 2);
          ctx.stroke();

          // Inner crisp emerald ring
          ctx.strokeStyle = isFound ? '#10B981' : '#FBBF24';
          ctx.lineWidth = 4.5;
          ctx.beginPath();
          ctx.arc(targetEntity.x, targetEntity.y, 33 * pulse, 0, Math.PI * 2);
          ctx.stroke();

          // Rotating dashed reticle
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 2;
          ctx.setLineDash([7, 5]);
          ctx.beginPath();
          ctx.arc(targetEntity.x, targetEntity.y, 47, timeSec * 1.6, timeSec * 1.6 + Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();

          drawCrowdEntity(ctx, targetEntity, timeSec, 1.28);
        }

        // Burst Stars & Sparkles around Found Target
        for (const p of particlesRef.current) {
          ctx.save();
          ctx.globalAlpha = p.life;
          ctx.fillStyle = p.color;
          if (p.isStar) {
            drawStarShape(ctx, p.x, p.y, p.size * p.life, p.rot);
          } else {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        // Wrong-click red X + floating "-۳ ثانیه!" feedback
        for (const m of missMarkersRef.current) {
          const age = (now - m.createdAt) / 950;
          const alpha = Math.max(0, 1 - age);
          const riseY = m.y - age * 36;

          ctx.save();
          ctx.globalAlpha = alpha;

          ctx.fillStyle = 'rgba(239, 68, 68, 0.22)';
          ctx.beginPath();
          ctx.arc(m.x, m.y, 18 + age * 8, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = '#EF4444';
          ctx.lineWidth = 4;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(m.x - 8, m.y - 8);
          ctx.lineTo(m.x + 8, m.y + 8);
          ctx.moveTo(m.x + 8, m.y - 8);
          ctx.lineTo(m.x - 8, m.y + 8);
          ctx.stroke();

          ctx.font = '900 15px Vazirmatn, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#FFFFFF';
          ctx.strokeStyle = '#991B1B';
          ctx.lineWidth = 4;
          const label = '۳- ثانیه!';
          ctx.strokeText(label, m.x, riseY - 18);
          ctx.fillText(label, m.x, riseY - 18);
          ctx.restore();
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [phase, triggerTimeout]);

  const getLogicalCanvasCoords = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const { width, height } = arenaDimsRef.current;
    const x = ((e.clientX - rect.left) / rect.width) * width;
    const y = ((e.clientY - rect.top) / rect.height) * height;
    return { x, y };
  };

  const processSelectionAttempt = useCallback(
    (x: number, y: number) => {
      if (phaseRef.current !== 'playing') return;

      const evalResult = evaluateCrowdClick(x, y, entitiesRef.current, TARGET_HIT_RADIUS);
      if (evalResult.hitTarget) {
        const target = entitiesRef.current.find((ent) => ent.isTarget);
        if (target) {
          triggerFound(target);
        }
        return;
      }

      wrongClicksStageRef.current += 1;
      missMarkersRef.current.push({ x, y, createdAt: performance.now() });
      playError();
      vibrate(20);
      setPenaltyFlash(true);
      scheduleTimer(() => setPenaltyFlash(false), 360);

      timeLeftRef.current = Math.max(0, timeLeftRef.current - WRONG_CLICK_PENALTY_SEC);
      setTimeLeft(timeLeftRef.current);
      if (timeLeftRef.current <= 0) {
        triggerTimeout();
      }
    },
    [scheduleTimer, triggerFound, triggerTimeout]
  );

  const handleCanvasPointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const coords = getLogicalCanvasCoords(e);
    if (!coords) return;

    const curLevel = FIND_CROWD_LEVELS[stageIndexRef.current];
    if (curLevel.isFlashlight) {
      flashlightPosRef.current = coords;

      if (phaseRef.current === 'playing') {
        const quickCheck = evaluateCrowdClick(
          coords.x,
          coords.y,
          entitiesRef.current,
          TARGET_HIT_RADIUS
        );
        if (quickCheck.hitTarget) {
          const target = entitiesRef.current.find((ent) => ent.isTarget);
          if (target) triggerFound(target);
          dragOriginRef.current = null;
          return;
        }
      }
      dragOriginRef.current = { x: coords.x, y: coords.y, moved: false };
      return;
    }

    processSelectionAttempt(coords.x, coords.y);
  };

  const handleCanvasPointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const curLevel = FIND_CROWD_LEVELS[stageIndexRef.current];
    if (!curLevel.isFlashlight) return;

    const coords = getLogicalCanvasCoords(e);
    if (!coords) return;
    flashlightPosRef.current = coords;

    if (dragOriginRef.current) {
      const movedDist = Math.hypot(
        coords.x - dragOriginRef.current.x,
        coords.y - dragOriginRef.current.y
      );
      if (movedDist > 12) {
        dragOriginRef.current.moved = true;
      }
    }
  };

  const handleCanvasPointerUp = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const curLevel = FIND_CROWD_LEVELS[stageIndexRef.current];
    if (!curLevel.isFlashlight) return;

    const origin = dragOriginRef.current;
    dragOriginRef.current = null;
    if (!origin || origin.moved) {
      return;
    }

    const coords = getLogicalCanvasCoords(e) ?? origin;
    processSelectionAttempt(coords.x, coords.y);
  };

  const summary = useMemo(() => computeCrowdSummary(records), [records]);
  const displayName = playerName.trim() || 'کارآگاه ناشناس بیکاری';

  const handleDownloadPng = async () => {
    playPress();
    setDownloading(true);
    try {
      await downloadEagleEyeReportPng({
        playerName: displayName,
        grade: summary.rank.grade,
        rankTitle: summary.rank.title,
        rankSubtitle: summary.rank.subtitle,
        stampText: summary.rank.stampText,
        accentColor: summary.rank.accentColor,
        totalScore: summary.totalScore,
        foundCount: summary.foundCount,
        totalStages: summary.totalStages,
        avgSpeedSec: summary.avgSpeedSec,
        accuracyPct: summary.accuracyPct,
        serial,
      });
    } finally {
      setDownloading(false);
    }
  };

  const handleCopyShare = async () => {
    playPop();
    const avgStr =
      summary.foundCount > 0
        ? `${toPersianDigits(summary.avgSpeedSec.toFixed(1))} ثانیه`
        : '—';
    const text = [
      `🦅 کارنامه چشمِ عقاب من در «پیداش کن تو شلوغی» سایت بیکاری:`,
      `👤 نام: ${displayName}`,
      `🏅 لقب: ${summary.rank.title} (رتبه ${summary.rank.grade})`,
      `🎯 پیدا شده: ${toPersianDigits(summary.foundCount)} از ${toPersianDigits(summary.totalStages)} مرحله`,
      `⚡ میانگین سرعت کشف: ${avgStr}`,
      `🎯 دقت کلیک: ${toPersianDigits(summary.accuracyPct)}٪`,
      `🏆 امتیاز کل: ${toPersianDigits(summary.totalScore)}`,
      `می‌تونی وسط ۱۶۰ کاراکتر متحرک تاج طلایی رو پیدا کنی؟`,
    ].join('\n');

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const area = document.createElement('textarea');
        area.value = text;
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        document.body.removeChild(area);
      }
      setCopied(true);
      scheduleTimer(() => setCopied(false), 2600);
    } catch {
      // Clipboard blocked in sandbox
    }
  };

  const timerPct = Math.max(0, Math.min(100, (timeLeft / level.timeLimitSec) * 100));
  const timerBarColor =
    penaltyFlash || timerPct <= 25
      ? 'bg-red-500'
      : timerPct <= 55
      ? 'bg-amber-500'
      : 'bg-emerald-500';

  return (
    <div
      data-testid="find-crowd-game"
      className="min-h-screen flex flex-col bikar-dot-grid text-[#111827]"
    >
      <ConfettiCanvas active={confettiActive} />

      {/* Sticky Compact Game HUD Top Bar */}
      <header className="sticky top-0 z-30 bg-[#F8F8F6]/95 border-b border-[#111827]/10">
        <div className="max-w-5xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
          <button
            type="button"
            onClick={() => {
              playPop();
              onBackHome();
            }}
            data-testid="crowd-back-btn"
            className="min-h-[42px] px-3 sm:px-4 py-2 rounded-xl bg-white border-2 border-[#111827]/12 hover:border-[#111827]/35 text-[#111827] font-bold text-xs sm:text-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            ← بازگشت به بیکاری
          </button>

          {phase !== 'finished' ? (
            <div className="flex-1 max-w-md flex items-center justify-center gap-2 sm:gap-4 min-w-0">
              <div className="hidden sm:flex flex-col items-end shrink-0">
                <span
                  data-testid="crowd-stage-label"
                  className="text-xs font-black text-indigo-700 whitespace-nowrap tabular-nums"
                >
                  مرحله {toPersianDigits(level.stageNumber)} از ۸
                </span>
                <span
                  data-testid="crowd-score-label"
                  className="text-xs font-extrabold text-[#4B5563] whitespace-nowrap tabular-nums"
                >
                  امتیاز: {toPersianDigits(totalScore)}
                </span>
              </div>

              <div className="flex-1 max-w-[200px] sm:max-w-[220px] min-w-[100px]">
                <div className="flex items-center justify-between text-[11px] font-black mb-1 tabular-nums">
                  <span className="inline-flex items-center gap-1 text-[#4B5563]">
                    <Timer className="w-3.5 h-3.5 text-indigo-600" />
                    <span className="sm:hidden">
                      {toPersianDigits(level.stageNumber)}/۸
                    </span>
                    <span className="hidden sm:inline">زمان باقی‌مانده</span>
                  </span>
                  <span
                    data-testid="crowd-timer-text"
                    className={
                      penaltyFlash || timerPct <= 25 ? 'text-red-600' : 'text-[#111827]'
                    }
                  >
                    {toPersianDigits(Math.ceil(timeLeft))} ثانیه
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden border border-slate-300/80">
                  <div
                    className={`h-full rounded-full transition-[width] duration-75 ${timerBarColor}`}
                    style={{ width: `${timerPct}%` }}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="text-sm sm:text-base font-black text-indigo-700 whitespace-nowrap">
              کارنامه چشمِ عقاب 🦅
            </div>
          )}

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleRestartAll}
              aria-label="شروع مجدد بازی"
              title="شروع مجدد"
              data-testid="crowd-reset-btn"
              className="min-w-[42px] min-h-[42px] inline-flex items-center justify-center rounded-xl bg-white border-2 border-[#111827]/12 hover:border-[#111827]/35 text-[#111827] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'وصل کردن صدا' : 'قطع کردن صدا'}
              className="min-w-[42px] min-h-[42px] inline-flex items-center justify-center rounded-xl bg-white border-2 border-[#111827]/12 hover:border-[#111827]/35 text-[#111827] transition-colors cursor-pointer"
            >
              {muted ? (
                <VolumeX className="w-4 h-4 text-red-500" />
              ) : (
                <Volume2 className="w-4 h-4 text-emerald-600" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-3 sm:px-6 py-3.5 sm:py-5 flex flex-col items-center">
        {phase === 'finished' ? (
          <div
            data-testid="eagle-eye-report"
            className="w-full max-w-2xl mx-auto space-y-5"
          >
            <div className="bg-white border-2 border-[#111827]/12 rounded-2xl p-4 shadow-sm">
              <label
                htmlFor="eagle-name-input"
                className="block text-sm font-bold text-[#111827] mb-2"
              >
                اسمت رو بنویس تا توی کارنامه چشمِ عقاب ثبت بشه:
              </label>
              <input
                id="eagle-name-input"
                type="text"
                maxLength={36}
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="مثلاً: کارآگاه تیزبین..."
                className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#F8F8F6] border-2 border-gray-200 focus:border-indigo-500 focus:bg-white focus:outline-none text-base font-bold text-[#111827] placeholder:font-normal placeholder:text-gray-400 transition-colors"
              />
            </div>

            <div className="bg-white rounded-3xl p-3 sm:p-5 border-2 border-[#111827] shadow-[0_10px_30px_-10px_rgba(17,24,39,0.16)]">
              <div
                className="relative rounded-2xl border-2 border-dashed px-5 py-7 sm:px-8 sm:py-8 text-center overflow-hidden"
                style={{ borderColor: summary.rank.accentColor }}
              >
                <div
                  className="mx-auto w-16 h-16 rounded-2xl flex items-center justify-center text-white text-3xl font-black mb-3 shadow-sm"
                  style={{ backgroundColor: summary.rank.accentColor }}
                >
                  {summary.rank.grade}
                </div>

                <p className="text-xs sm:text-sm font-bold text-indigo-700">
                  آکادمی تیزبینی بیکاری • پیداش کن تو شلوغی
                </p>
                <h1 className="mt-1 text-2xl sm:text-3xl font-black text-[#111827]">
                  کارنامه چشمِ عقاب
                </h1>
                <p className="mt-1 text-xs font-bold text-gray-500 tabular-nums">
                  شماره کارنامه:{' '}
                  <span style={{ direction: 'ltr', unicodeBidi: 'bidi-override' }}>
                    {serial}
                  </span>
                </p>

                <hr className="my-4 border-gray-200 max-w-xs mx-auto" />

                <p className="text-xs sm:text-sm font-semibold text-[#4B5563]">
                  نام شکارچی جزئیات:
                </p>
                <p
                  data-testid="report-player-name"
                  className="mt-1 text-2xl sm:text-3xl font-black text-[#111827] break-words"
                >
                  {displayName}
                </p>

                <div
                  className="mt-4 mx-auto max-w-md rounded-2xl border-2 px-4 py-3.5 bg-indigo-50/50"
                  style={{ borderColor: summary.rank.accentColor }}
                >
                  <span className="block text-[11px] font-bold text-[#4B5563]">
                    لقب رسمی تیزبینی
                  </span>
                  <p
                    data-testid="report-rank-title"
                    className="mt-0.5 text-xl sm:text-2xl font-black"
                    style={{ color: summary.rank.accentColor }}
                  >
                    {summary.rank.title}
                  </p>
                  <p className="mt-1 text-xs sm:text-sm font-medium text-[#374151] leading-relaxed">
                    {summary.rank.subtitle}
                  </p>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3 max-w-lg mx-auto">
                  <div className="rounded-2xl bg-[#F8F8F6] border border-gray-200 p-3.5">
                    <span className="block text-xs font-semibold text-[#4B5563]">
                      امتیاز کل
                    </span>
                    <span
                      data-testid="report-total-score"
                      className="block mt-1 text-xl sm:text-2xl font-black text-indigo-700 tabular-nums"
                    >
                      {toPersianDigits(summary.totalScore)}
                    </span>
                  </div>

                  <div className="rounded-2xl bg-[#F8F8F6] border border-gray-200 p-3.5">
                    <span className="block text-xs font-semibold text-[#4B5563]">
                      تعداد پیدا شده
                    </span>
                    <span
                      data-testid="report-found-count"
                      className="block mt-1 text-xl sm:text-2xl font-black text-emerald-700 tabular-nums"
                    >
                      {toPersianDigits(summary.foundCount)} از {toPersianDigits(summary.totalStages)}
                    </span>
                  </div>

                  <div className="rounded-2xl bg-[#F8F8F6] border border-gray-200 p-3.5">
                    <span className="block text-xs font-semibold text-[#4B5563]">
                      میانگین سرعت کشف
                    </span>
                    <span
                      data-testid="report-avg-speed"
                      className="block mt-1 text-lg sm:text-xl font-black text-amber-700 tabular-nums"
                    >
                      {summary.foundCount > 0
                        ? `${toPersianDigits(summary.avgSpeedSec.toFixed(1))} ثانیه`
                        : '—'}
                    </span>
                  </div>

                  <div className="rounded-2xl bg-[#F8F8F6] border border-gray-200 p-3.5">
                    <span className="block text-xs font-semibold text-[#4B5563]">
                      دقت کلیک
                    </span>
                    <span
                      data-testid="report-accuracy"
                      className="block mt-1 text-xl sm:text-2xl font-black text-[#111827] tabular-nums"
                    >
                      {toPersianDigits(summary.accuracyPct)}٪
                    </span>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-center gap-1.5">
                  {FIND_CROWD_LEVELS.map((lvl, idx) => {
                    const rec = records[idx];
                    const ok = rec?.found;
                    return (
                      <span
                        key={lvl.id}
                        title={lvl.title}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-black border tabular-nums ${
                          ok
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                            : 'bg-red-50 border-red-200 text-red-700'
                        }`}
                      >
                        <span>{ok ? '✓' : '✗'}</span>
                        <span>مرحله {toPersianDigits(lvl.stageNumber)}</span>
                      </span>
                    );
                  })}
                </div>

                <div className="mt-6 pt-4 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="text-center sm:text-right">
                    <span className="block text-xl font-black text-[#111827]">بیکاری</span>
                    <span className="text-xs text-[#4B5563]">
                      وقتی کارای مهمت می‌تونن منتظر بمونن!
                    </span>
                  </div>
                  <div
                    className="-rotate-12 border-[3px] rounded-xl px-3.5 py-1.5 font-black text-xs sm:text-sm select-none"
                    style={{
                      borderColor: summary.rank.accentColor,
                      color: summary.rank.accentColor,
                    }}
                  >
                    {summary.rank.stampText}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => void handleDownloadPng()}
                disabled={downloading}
                data-testid="download-report-btn"
                className="tactile-btn min-h-[50px] px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-sm sm:text-base inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>{downloading ? 'در حال ساخت تصویر...' : 'دانلود عکس کارنامه (PNG)'}</span>
              </button>

              <button
                type="button"
                onClick={() => void handleCopyShare()}
                data-testid="copy-report-btn"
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
                onClick={handleRestartAll}
                className="tactile-btn min-h-[48px] px-5 py-3 rounded-2xl bg-white border-2 border-[#111827]/15 hover:border-[#111827]/35 text-[#111827] font-bold text-sm sm:text-base inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 shrink-0" />
                <span>تکرار چالش از اول</span>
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
        ) : (
          /* Active Gameplay Layout: Detective Wanted Poster Card + 60fps Canvas Arena */
          <div className="w-full space-y-3 sm:space-y-4">
            <section
              data-testid="wanted-poster-card"
              className="w-full bg-[#FFFDF7] border-2 border-[#111827] rounded-3xl px-3.5 py-3 sm:px-5 sm:py-3.5 shadow-[0_5px_0_0_rgba(17,24,39,0.1)] flex items-center gap-3.5 sm:gap-5"
            >
              <WantedTargetCanvas level={level} />

              <div className="flex-1 min-w-0 text-right">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-extrabold">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-red-600 text-white shadow-xs">
                    <Search className="w-3 h-3 shrink-0" />
                    <span>تحت تعقیب</span>
                  </span>
                  <span className="text-indigo-800 font-black">
                    مرحله {toPersianDigits(level.stageNumber)}: {level.title}
                  </span>
                  <span aria-hidden="true" className="text-gray-300 hidden sm:inline">
                    ·
                  </span>
                  <span className="text-[#6B7280] hidden sm:inline tabular-nums">
                    {toPersianDigits(level.entityCount)} کاراکتر زنده
                  </span>
                </div>

                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  <h1
                    data-testid="wanted-target-title"
                    className="text-sm sm:text-lg font-black text-[#111827] leading-snug"
                  >
                    {level.wantedTitle}
                  </h1>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg bg-amber-100 border border-amber-300 text-amber-950 text-[11px] sm:text-xs font-black">
                    {level.wantedBadge}
                  </span>
                </div>

                <p className="mt-1 text-[11px] sm:text-sm font-medium text-[#4B5563] leading-relaxed">
                  {level.wantedHint}
                </p>
              </div>

              <div className="sm:hidden flex flex-col items-center shrink-0 text-center pl-0.5">
                <Trophy className="w-4 h-4 text-amber-500" />
                <span className="text-xs font-black text-indigo-700 tabular-nums mt-0.5">
                  {toPersianDigits(totalScore)}
                </span>
              </div>
            </section>

            <div
              ref={containerRef}
              data-testid="crowd-arena-wrapper"
              className="relative w-full rounded-3xl border-[3px] border-[#111827] overflow-hidden shadow-[0_10px_28px_-12px_rgba(15,23,42,0.28)] bg-slate-900 select-none"
            >
              <canvas
                ref={canvasRef}
                data-testid="crowd-canvas"
                onPointerDown={handleCanvasPointerDown}
                onPointerMove={handleCanvasPointerMove}
                onPointerUp={handleCanvasPointerUp}
                onPointerCancel={() => {
                  dragOriginRef.current = null;
                }}
                className="block w-full touch-none cursor-crosshair"
              />

              {(phase === 'found' || phase === 'timeout') && lastRoundResult && (
                <div
                  data-testid="round-result-banner"
                  className="absolute inset-x-3 bottom-3 sm:inset-x-5 sm:bottom-4 z-20 animate-bikar-pop"
                >
                  <div
                    className={`rounded-2xl border-2 px-4 py-3 sm:px-5 sm:py-3.5 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-3 ${
                      phase === 'found'
                        ? 'bg-emerald-950/95 border-emerald-400 text-white'
                        : 'bg-slate-950/95 border-amber-400 text-white'
                    }`}
                  >
                    <div className="flex items-center gap-3 text-center sm:text-right">
                      <span className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                        {phase === 'found' ? (
                          <Sparkles className="w-5 h-5 text-emerald-300" />
                        ) : (
                          <Eye className="w-5 h-5 text-amber-300" />
                        )}
                      </span>
                      <div>
                        <p
                          data-testid="round-result-headline"
                          className="text-sm sm:text-lg font-black leading-snug"
                        >
                          {phase === 'found'
                            ? `پیدا شد در ${toPersianDigits(lastRoundResult.timeTakenSec.toFixed(1))} ثانیه! ⚡`
                            : 'آخ! دقیقاً اینجا بود! 👀'}
                        </p>
                        <p className="text-xs font-bold text-white/80 tabular-nums">
                          {phase === 'found'
                            ? `امتیاز این مرحله: +${toPersianDigits(lastRoundResult.score)} (با بونوس سرعت!)`
                            : 'زمان این مرحله تمام شد — امتیاز این مرحله: ۰'}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        playTick(1.4);
                        advanceStage();
                      }}
                      data-testid="next-stage-btn"
                      className={`tactile-btn w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl font-black text-sm whitespace-nowrap inline-flex items-center justify-center gap-2 cursor-pointer ${
                        phase === 'found'
                          ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                          : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                      }`}
                    >
                      <span>
                        {stageIndex + 1 >= FIND_CROWD_LEVELS.length
                          ? 'مشاهده کارنامه چشمِ عقاب 🏆'
                          : 'مرحله بعدی'}
                      </span>
                      <ArrowLeft className="w-4 h-4 shrink-0" />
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
