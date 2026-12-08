import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, RotateCcw, Sparkles, Trophy, Volume2, VolumeX } from 'lucide-react';
import {
  DINO_COMPLETED_SCORE,
  DINO_THEMES,
  GROUND_Y,
  PLAYER_X,
  POWERUP_DURATION_SEC,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  createInitialDinoState,
  getTimeOfDayForScore,
  loadIranDinoBestScore,
  markIranDinoCompleted,
  saveIranDinoBestScore,
  stepDinoSimulation,
  type DinoInput,
  type DinoSimulationState,
  type DinoThemeId,
  type TimeOfDay,
} from './iranDinoEngine';
import { renderDinoScene, type RenderParticle } from './iranDinoRenderer';
import { toPersianDigits } from '../utils/persian';
import {
  playCrack,
  playError,
  playFanfare,
  playPop,
  playPress,
  playSwitch,
  playWhoosh,
} from '../utils/sound';

interface IranDinoGameProps {
  muted: boolean;
  onToggleMute: () => void;
  onBackHome: () => void;
  onComplete: () => void;
}

const MAX_PARTICLES = 56;
const MOBILE_VIEW_WIDTH = 550;
const MOBILE_CAMERA_X = 48;

function getInitialQueryConfig(): { autostart: boolean; theme: DinoThemeId } {
  if (typeof window === 'undefined') {
    return { autostart: false, theme: 'home' };
  }
  try {
    const params = new URLSearchParams(window.location.search);
    const themeParam = params.get('theme');
    const autoParam = params.get('autostart');
    const theme: DinoThemeId = themeParam === 'school' ? 'school' : 'home';
    const autostart = autoParam === '1' || autoParam === 'iran-dino';
    return { autostart, theme };
  } catch {
    return { autostart: false, theme: 'home' };
  }
}

function drawThemeMiniPreview({ theme }: { theme: DinoThemeId }) {
  if (theme === 'home') {
    return (
      <svg viewBox="0 0 120 72" className="w-20 h-12 sm:w-24 sm:h-14 shrink-0" aria-hidden="true">
        <rect x="4" y="6" width="112" height="60" rx="12" fill="#FCF6EB" stroke="#E5D5BF" strokeWidth="2" />
        <rect x="8" y="51" width="104" height="10" rx="3" fill="#BE123C" />
        <path d="M16 55 H104" stroke="#FDE68A" strokeWidth="1.6" strokeDasharray="5 4" />
        <path d="M6 51 H114" stroke="#242933" strokeWidth="2" />
        {/* Bald Dad with warm skin & crisp specular highlight */}
        <rect x="78" y="39" width="19" height="12" rx="4" fill="#38BDF8" stroke="#1E293B" strokeWidth="1.6" />
        <circle cx="87.5" cy="30" r="9.5" fill="#FDBA74" stroke="#1E293B" strokeWidth="1.6" />
        <ellipse cx="84.5" cy="24.5" rx="3" ry="1.3" transform="rotate(-18 84.5 24.5)" fill="#FFFFFF" />
        <path d="M80 33 Q87.5 29 95 33 Q87.5 36 80 33 Z" fill="#0F172A" />
        {/* Flying Mom Cloud Slipper */}
        <g transform="translate(36 24) rotate(-18)">
          <ellipse cx="0" cy="2" rx="14" ry="5.5" fill="#F43F5E" stroke="#1E293B" strokeWidth="1.6" />
          <path d="M-7 0 C-6 -8 6 -8 7 0 Z" fill="#FECDD3" stroke="#1E293B" strokeWidth="1.5" />
        </g>
        <path d="M53 18 L64 16 M55 23 L67 22" stroke="#E11D48" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 120 72" className="w-20 h-12 sm:w-24 sm:h-14 shrink-0" aria-hidden="true">
      <rect x="4" y="6" width="112" height="60" rx="12" fill="#ECF7FE" stroke="#BAE6FD" strokeWidth="2" />
      <path d="M6 51 L28 33 L48 44 L74 26 L98 42 L114 35 L114 51 Z" fill="#C5E0F8" />
      <rect x="8" y="51" width="104" height="10" rx="3" fill="#E2E8F0" />
      <path d="M6 51 H114" stroke="#242933" strokeWidth="2" />
      {/* Student with Orange Backpack */}
      <rect x="21" y="28" width="9" height="15" rx="3" fill="#F97316" stroke="#1E293B" strokeWidth="1.5" />
      <rect x="29" y="28" width="13" height="19" rx="4" fill="#1D4ED8" stroke="#1E293B" strokeWidth="1.6" />
      <circle cx="35.5" cy="20" r="7" fill="#FDBA74" stroke="#1E293B" strokeWidth="1.6" />
      <path d="M29 18 A7 7 0 0 1 42 18 Z" fill="#1E293B" />
      {/* Classic Two-Tone Plastic Ball */}
      <circle cx="88" cy="28" r="10.5" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.6" />
      <path d="M77.5 28 A10.5 10.5 0 0 1 98.5 28 Z" fill="#EF4444" />
    </svg>
  );
}

export function IranDinoGame({
  muted,
  onToggleMute,
  onBackHome,
  onComplete,
}: IranDinoGameProps) {
  const initialConfigRef = useRef(getInitialQueryConfig());
  const [selectedTheme, setSelectedTheme] = useState<DinoThemeId>(
    initialConfigRef.current.theme
  );
  const [phase, setPhase] = useState<'select' | 'playing' | 'gameover'>(() =>
    initialConfigRef.current.autostart ? 'playing' : 'select'
  );
  const [hudScore, setHudScore] = useState(0);
  const [bestScore, setBestScore] = useState(() => loadIranDinoBestScore());
  const [newRecord, setNewRecord] = useState(false);
  const [lossMessage, setLossMessage] = useState('');
  const [activePowerupRemaining, setActivePowerupRemaining] = useState(0);
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('day');
  const [milestoneBanner, setMilestoneBanner] = useState<string | null>(null);
  const [completedThisRun, setCompletedThisRun] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasPointerRef = useRef<{ active: boolean; startY: number; swipedDuck: boolean }>({
    active: false,
    startY: 0,
    swipedDuck: false,
  });
  const simRef = useRef<DinoSimulationState>(
    createInitialDinoState(initialConfigRef.current.theme)
  );
  const inputRef = useRef<DinoInput>({
    jumpHeld: false,
    duckHeld: false,
    jumpJustPressed: false,
  });
  const particlesRef = useRef<RenderParticle[]>(
    Array.from({ length: MAX_PARTICLES }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      size: 3,
      life: 0,
      maxLife: 1,
      color: '#FFFFFF',
    }))
  );
  const shakeTimerRef = useRef(0);
  const lightingBlendRef = useRef<{ sunset: number; night: number }>({
    sunset: 0,
    night: 0,
  });
  const completedSentRef = useRef(false);
  const lastHudScoreRef = useRef(-1);
  const lastTimeOfDayRef = useRef<TimeOfDay>('day');
  const lastPowerupSecRef = useRef(0);
  const milestoneTimeoutRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const canvasSizeRef = useRef<{
    cssW: number;
    cssH: number;
    dpr: number;
    viewW: number;
    cameraX: number;
  }>({
    cssW: WORLD_WIDTH,
    cssH: WORLD_HEIGHT,
    dpr: 1,
    viewW: WORLD_WIDTH,
    cameraX: 0,
  });

  const spawnBurst = useCallback(
    (x: number, y: number, count: number, color: string, speedScale = 1) => {
      const pool = particlesRef.current;
      let spawned = 0;
      for (let i = 0; i < pool.length && spawned < count; i++) {
        if (!pool[i].active) {
          const angle = -Math.PI + Math.random() * Math.PI * 1.4;
          const speed = (60 + Math.random() * 170) * speedScale;
          pool[i].active = true;
          pool[i].x = x;
          pool[i].y = y;
          pool[i].vx = Math.cos(angle) * speed;
          pool[i].vy = Math.sin(angle) * speed - 40;
          pool[i].size = 2.5 + Math.random() * 3.5;
          pool[i].maxLife = 0.3 + Math.random() * 0.35;
          pool[i].life = pool[i].maxLife;
          pool[i].color = color;
          spawned++;
        }
      }
    },
    []
  );

  useEffect(() => {
    const stateVal = phase === 'select' ? 'title' : phase;
    document.body.dataset.state = stateVal;
    return () => {
      delete document.body.dataset.state;
    };
  }, [phase]);

  const startRun = useCallback((themeToPlay: DinoThemeId) => {
    playSwitch();
    setSelectedTheme(themeToPlay);
    simRef.current = createInitialDinoState(themeToPlay);
    inputRef.current = { jumpHeld: false, duckHeld: false, jumpJustPressed: false };
    shakeTimerRef.current = 0;
    lightingBlendRef.current = { sunset: 0, night: 0 };
    lastHudScoreRef.current = 0;
    lastTimeOfDayRef.current = 'day';
    lastPowerupSecRef.current = 0;
    completedSentRef.current = false;
    for (const pt of particlesRef.current) {
      pt.active = false;
    }
    setHudScore(0);
    setNewRecord(false);
    setLossMessage('');
    setActivePowerupRemaining(0);
    setTimeOfDay('day');
    setMilestoneBanner(null);
    setCompletedThisRun(false);
    setPhase('playing');
  }, []);

  const triggerJumpDown = useCallback(() => {
    if (phase !== 'playing') return;
    if (!inputRef.current.jumpHeld) {
      inputRef.current.jumpJustPressed = true;
    }
    inputRef.current.jumpHeld = true;
  }, [phase]);

  const triggerJumpUp = useCallback(() => {
    inputRef.current.jumpHeld = false;
  }, []);

  const triggerDuckDown = useCallback(() => {
    if (phase !== 'playing') return;
    inputRef.current.duckHeld = true;
  }, [phase]);

  const triggerDuckUp = useCallback(() => {
    inputRef.current.duckHeld = false;
  }, []);

  useEffect(() => {
    const isJumpKey = (code: string) =>
      code === 'Space' || code === 'ArrowUp' || code === 'KeyW';
    const isDuckKey = (code: string) => code === 'ArrowDown' || code === 'KeyS';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'ArrowDown') {
        e.preventDefault();
      }
      if (phase === 'select' || phase === 'gameover') {
        if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat) {
          startRun(selectedTheme);
        }
        return;
      }
      if (isJumpKey(e.code)) {
        if (!e.repeat) {
          inputRef.current.jumpJustPressed = true;
        }
        inputRef.current.jumpHeld = true;
      } else if (isDuckKey(e.code)) {
        inputRef.current.duckHeld = true;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (isJumpKey(e.code)) {
        inputRef.current.jumpHeld = false;
      } else if (isDuckKey(e.code)) {
        inputRef.current.duckHeld = false;
      }
    };

    const resetHeldInputs = () => {
      inputRef.current.jumpHeld = false;
      inputRef.current.duckHeld = false;
      inputRef.current.jumpJustPressed = false;
    };

    const onVisibilityChange = () => {
      if (document.hidden) resetHeldInputs();
    };

    window.addEventListener('keydown', onKeyDown, { passive: false });
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', resetHeldInputs);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', resetHeldInputs);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [phase, selectedTheme, startRun]);

  useEffect(() => {
    const syncSize = () => {
      const canvas = canvasRef.current;
      const box = containerRef.current;
      if (!canvas || !box) return;
      const rect = box.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = Math.max(280, Math.round(rect.width));
      const isPortraitMobile = window.innerWidth < 640;
      const viewW = isPortraitMobile ? MOBILE_VIEW_WIDTH : WORLD_WIDTH;
      const cameraX = isPortraitMobile ? MOBILE_CAMERA_X : 0;
      const cssH = Math.round((cssW * WORLD_HEIGHT) / viewW);
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      canvasSizeRef.current = { cssW, cssH, dpr, viewW, cameraX };
    };

    syncSize();
    const ro =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncSize) : null;
    if (ro && containerRef.current) {
      ro.observe(containerRef.current);
    }
    window.addEventListener('resize', syncSize);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', syncSize);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (milestoneTimeoutRef.current !== null) {
        window.clearTimeout(milestoneTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    let lastTimeMs = performance.now();
    let dustAccumulator = 0;

    const tick = (nowMs: number) => {
      const rawDt = (nowMs - lastTimeMs) / 1000;
      lastTimeMs = nowMs;
      const dt = Math.max(0, Math.min(0.05, rawDt));
      const timeSec = nowMs / 1000;
      const sim = simRef.current;

      if (phase === 'playing' && sim.status === 'playing') {
        const res = stepDinoSimulation(sim, inputRef.current, dt);
        inputRef.current.jumpJustPressed = false;

        if (res.justJumped) {
          playPress();
          spawnBurst(PLAYER_X + 20, GROUND_Y - 2, 7, '#FDE68A', 0.85);
        }
        if (res.justLanded) {
          playPop();
          spawnBurst(PLAYER_X + 20, GROUND_Y - 2, 6, '#CBD5E1', 0.75);
        }
        if (res.pickedPowerup) {
          playFanfare();
          spawnBurst(
            PLAYER_X + 24,
            sim.player.y - 28,
            16,
            sim.theme === 'home' ? '#FACC15' : '#38BDF8',
            1.35
          );
        }
        if (res.smashedObstacle) {
          playCrack();
          spawnBurst(PLAYER_X + 42, sim.player.y - 24, 14, '#FB7185', 1.45);
        }
        if (res.milestoneReached !== null) {
          playWhoosh();
          playFanfare();
          const tod = getTimeOfDayForScore(res.milestoneReached);
          const label =
            tod === 'sunset'
              ? `امتیاز ${toPersianDigits(res.milestoneReached)}! هوا غروبی شد 🌅`
              : tod === 'night'
                ? `امتیاز ${toPersianDigits(res.milestoneReached)}! شب پرستاره 🌙`
                : `امتیاز ${toPersianDigits(res.milestoneReached)}! صبح شد ☀️`;
          setMilestoneBanner(label);
          if (milestoneTimeoutRef.current !== null) {
            window.clearTimeout(milestoneTimeoutRef.current);
          }
          milestoneTimeoutRef.current = window.setTimeout(() => {
            setMilestoneBanner(null);
          }, 2600);
        }

        if (sim.player.grounded) {
          dustAccumulator += dt;
          if (dustAccumulator >= (sim.player.isDucking ? 0.045 : 0.11)) {
            dustAccumulator = 0;
            spawnBurst(
              PLAYER_X + 8,
              GROUND_Y - 2,
              sim.player.isDucking ? 2 : 1,
              sim.theme === 'home' ? '#FDE68A' : '#E2E8F0',
              0.42
            );
          }
        }

        const intScore = Math.floor(sim.score);
        if (intScore !== lastHudScoreRef.current) {
          lastHudScoreRef.current = intScore;
          setHudScore(intScore);
          if (intScore >= DINO_COMPLETED_SCORE && !completedSentRef.current) {
            completedSentRef.current = true;
            markIranDinoCompleted();
            setCompletedThisRun(true);
            onComplete();
          }
        }

        const tod = getTimeOfDayForScore(intScore);
        if (tod !== lastTimeOfDayRef.current) {
          lastTimeOfDayRef.current = tod;
          setTimeOfDay(tod);
        }

        const roundedPower = Math.ceil(sim.powerupTimer * 10) / 10;
        if (Math.abs(roundedPower - lastPowerupSecRef.current) >= 0.1) {
          lastPowerupSecRef.current = roundedPower;
          setActivePowerupRemaining(roundedPower);
        }

        if (res.crashed) {
          playCrack();
          playError();
          shakeTimerRef.current = 0.34;
          spawnBurst(PLAYER_X + 24, sim.player.y - 26, 20, '#F43F5E', 1.6);

          const prevBest = loadIranDinoBestScore();
          const nextBest = saveIranDinoBestScore(intScore);
          setBestScore(nextBest);
          setNewRecord(intScore > 0 && intScore > prevBest);
          setLossMessage(sim.lossMessage);
          setPhase('gameover');
        }
      } else if (phase === 'select') {
        sim.theme = selectedTheme;
        sim.distancePx += 65 * dt;
        sim.player.runPhase += 4.8 * dt;
      }

      const targetSunset = lastTimeOfDayRef.current === 'sunset' ? 1 : 0;
      const targetNight = lastTimeOfDayRef.current === 'night' ? 1 : 0;
      lightingBlendRef.current.sunset +=
        (targetSunset - lightingBlendRef.current.sunset) * Math.min(1, dt * 2.4);
      lightingBlendRef.current.night +=
        (targetNight - lightingBlendRef.current.night) * Math.min(1, dt * 2.4);

      if (shakeTimerRef.current > 0) {
        shakeTimerRef.current = Math.max(0, shakeTimerRef.current - dt);
      }

      for (const pt of particlesRef.current) {
        if (!pt.active) continue;
        pt.life -= dt;
        if (pt.life <= 0) {
          pt.active = false;
          continue;
        }
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += 460 * dt;
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const { cssW, dpr, viewW, cameraX } = canvasSizeRef.current;
          const scale = (cssW * dpr) / viewW;
          ctx.save();
          ctx.setTransform(scale, 0, 0, scale, 0, 0);
          const shakeAmp =
            shakeTimerRef.current > 0 ? (shakeTimerRef.current / 0.34) * 7 : 0;
          renderDinoScene(
            ctx,
            sim,
            lightingBlendRef.current.sunset,
            lightingBlendRef.current.night,
            timeSec,
            particlesRef.current,
            shakeAmp,
            cameraX,
            viewW
          );
          ctx.restore();
        }
      }

      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, [onComplete, phase, selectedTheme, spawnBurst]);

  const displayBest = Math.max(bestScore, hudScore);
  const activeConfig = DINO_THEMES[selectedTheme];
  const powerupPercent = Math.max(
    0,
    Math.min(100, (activePowerupRemaining / POWERUP_DURATION_SEC) * 100)
  );
  const timeLabel =
    timeOfDay === 'night' ? 'شب پرستاره' : timeOfDay === 'sunset' ? 'غروب' : 'روز';

  return (
    <div
      dir="rtl"
      className="min-h-[100dvh] bg-[#FAF8F5] text-[#111827] flex flex-col selection:bg-rose-200"
    >
      {/* Clean 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-[#FAF8F5]/95 border-b border-gray-200/80">
        <div className="max-w-5xl mx-auto px-3 sm:px-6 h-14 sm:h-16 [@media(max-height:500px)]:h-11 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBackHome}
            className="tactile-btn inline-flex items-center gap-1.5 min-h-[40px] sm:min-h-[44px] [@media(max-height:500px)]:min-h-[34px] px-2.5 sm:px-3.5 rounded-xl sm:rounded-2xl bg-white border-2 border-gray-200 hover:border-gray-300 text-xs sm:text-sm font-extrabold text-gray-800 cursor-pointer shrink-0"
          >
            <ArrowRight className="w-4 h-4" />
            <span>بازگشت</span>
          </button>

          <span className="text-sm sm:text-lg font-black text-gray-900 truncate">
            دویدنِ ایرانی
          </span>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {phase !== 'select' && (
              <button
                type="button"
                onClick={() => {
                  playPop();
                  setPhase('select');
                }}
                className="tactile-btn min-h-[40px] sm:min-h-[44px] [@media(max-height:500px)]:min-h-[34px] px-2.5 sm:px-3 rounded-xl sm:rounded-2xl bg-white border-2 border-gray-200 hover:border-gray-300 text-xs sm:text-sm font-extrabold text-gray-700 cursor-pointer"
              >
                تعویض تم
              </button>
            )}
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'روشن کردن صدا' : 'قطع کردن صدا'}
              className="tactile-btn inline-flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 [@media(max-height:500px)]:w-9 [@media(max-height:500px)]:h-9 rounded-xl sm:rounded-2xl bg-white border-2 border-gray-200 hover:border-gray-300 text-gray-700 cursor-pointer"
            >
              {muted ? <VolumeX className="w-4 h-4 sm:w-5 sm:h-5" /> : <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" />}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl [@media(max-height:500px)]:max-w-[520px] mx-auto px-2.5 sm:px-6 py-2.5 sm:py-6 [@media(max-height:500px)]:py-1.5 flex flex-col gap-2.5 sm:gap-4 [@media(max-height:500px)]:gap-1.5">
        {/* Unified Shared Score & Active Powerup HUD */}
        <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 bg-white rounded-2xl border-2 border-gray-200/90 px-3 py-2 sm:px-4 sm:py-2.5 [@media(max-height:500px)]:py-1 shadow-sm">
          <div className="flex items-center gap-3.5 sm:gap-6">
            <div>
              <div className="text-[10px] sm:text-[11px] font-bold text-gray-500">امتیاز فعلی</div>
              <div
                data-testid="dino-score"
                className="text-lg sm:text-2xl font-black text-gray-900 tabular-nums leading-tight"
              >
                {toPersianDigits(hudScore)}
              </div>
            </div>

            <div className="h-7 sm:h-8 w-px bg-gray-200" />

            <div>
              <div className="text-[10px] sm:text-[11px] font-bold text-gray-500 inline-flex items-center gap-1">
                <Trophy className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-500" />
                <span>بهترین رکورد</span>
              </div>
              <div
                data-testid="dino-best"
                className="text-base sm:text-xl font-black text-amber-600 tabular-nums leading-tight"
              >
                {toPersianDigits(displayBest)}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 text-[11px] sm:text-xs font-bold text-gray-600">
            {activePowerupRemaining > 0 && (
              <div className="flex items-center gap-1.5 sm:gap-2 bg-amber-50 border border-amber-300 rounded-xl px-2.5 py-1 sm:px-3 sm:py-1.5">
                <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-600 shrink-0" />
                <div className="flex flex-col min-w-[84px] sm:min-w-[110px]">
                  <span className="text-[10px] sm:text-[11px] font-black text-amber-900 leading-tight">
                    {activeConfig.powerupEffectText}
                  </span>
                  <div className="w-full h-1.5 bg-amber-200 rounded-full overflow-hidden mt-1">
                    <div
                      className="h-full bg-amber-500 transition-[width] duration-75"
                      style={{ width: `${powerupPercent}%` }}
                    />
                  </div>
                </div>
              </div>
            )}

            <span className="truncate max-w-[155px] sm:max-w-none">
              {selectedTheme === 'home' ? '🏠 ' : '🎒 '}
              {activeConfig.shortTitle} · {timeLabel}
              {completedThisRun ? ' · ✓' : ''}
            </span>
          </div>
        </div>

        {/* Minimal Chrome-Dino Canvas Stage + Responsive Overlays */}
        <div className="relative w-full flex flex-col gap-2.5 sm:block">
          <div
            ref={containerRef}
            className="relative w-full rounded-2xl overflow-hidden border-2 border-[#242933] bg-[#FBF8F3] shadow-sm"
          >
            <canvas
              ref={canvasRef}
              data-testid="iran-dino-canvas"
              onPointerDown={(e) => {
                if (phase === 'playing') {
                  e.preventDefault();
                  canvasPointerRef.current = {
                    active: true,
                    startY: e.clientY,
                    swipedDuck: false,
                  };
                  triggerJumpDown();
                }
              }}
              onPointerMove={(e) => {
                if (
                  phase === 'playing' &&
                  canvasPointerRef.current.active &&
                  !canvasPointerRef.current.swipedDuck &&
                  e.clientY - canvasPointerRef.current.startY > 24
                ) {
                  canvasPointerRef.current.swipedDuck = true;
                  triggerJumpUp();
                  triggerDuckDown();
                }
              }}
              onPointerUp={() => {
                if (canvasPointerRef.current.swipedDuck) {
                  triggerDuckUp();
                }
                canvasPointerRef.current.active = false;
                canvasPointerRef.current.swipedDuck = false;
                triggerJumpUp();
              }}
              onPointerCancel={() => {
                if (canvasPointerRef.current.swipedDuck) {
                  triggerDuckUp();
                }
                canvasPointerRef.current.active = false;
                canvasPointerRef.current.swipedDuck = false;
                triggerJumpUp();
              }}
              className="block w-full h-auto touch-none select-none cursor-pointer"
            />

            {/* Minimal Chrome-Dino Corner Readout inside Canvas */}
            {phase === 'playing' && (
              <div
                dir="ltr"
                className={`pointer-events-none absolute top-2.5 left-3 sm:top-3 sm:left-4 z-10 font-mono text-[11px] sm:text-sm font-bold tracking-wider sm:tracking-widest tabular-nums ${
                  timeOfDay === 'night' ? 'text-slate-200/90' : 'text-slate-700/80'
                }`}
              >
                HI {toPersianDigits(String(displayBest).padStart(5, '0'))}{' '}
                <span className={timeOfDay === 'night' ? 'text-white' : 'text-slate-900'}>
                  {toPersianDigits(String(hudScore).padStart(5, '0'))}
                </span>
              </div>
            )}

            {milestoneBanner && phase === 'playing' && (
              <div className="pointer-events-none absolute top-2.5 sm:top-3 left-1/2 -translate-x-1/2 z-10 max-w-[90%] truncate px-3 py-1 rounded-full bg-slate-900/90 text-amber-300 text-[11px] sm:text-xs font-black">
                {milestoneBanner}
              </div>
            )}
          </div>

          {/* Theme Selector Start Overlay */}
          {phase === 'select' && (
            <div
              data-testid="theme-selector-overlay"
              className="sm:absolute sm:inset-0 [@media(min-width:640px)_and_(max-height:539px)]:fixed [@media(min-width:640px)_and_(max-height:539px)]:inset-0 [@media(min-width:640px)_and_(max-height:539px)]:overflow-y-auto z-20 [@media(min-width:640px)_and_(max-height:539px)]:z-40 flex flex-col items-center justify-center sm:p-5 sm:rounded-3xl [@media(min-width:640px)_and_(max-height:539px)]:rounded-none sm:bg-slate-900/55"
            >
              <div className="w-full max-w-2xl bg-[#FAF8F5] rounded-2xl sm:rounded-3xl border-[2.5px] sm:border-[3px] border-[#1F2937] p-3.5 sm:p-6 shadow-lg sm:shadow-2xl">
                <div className="text-center mb-2.5 sm:mb-4">
                  <h1 className="text-base sm:text-2xl font-black text-gray-900">
                    کجا بدویم؟ تم بازیت رو انتخاب کن!
                  </h1>
                  <p className="text-[11px] sm:text-sm font-semibold text-gray-600 mt-0.5 sm:mt-1">
                    امتیاز و رکورد در هر دو تم مشترک است · با {toPersianDigits(DINO_COMPLETED_SCORE)} تکمیل می‌شه
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-4 mb-3 sm:mb-4">
                  {(['home', 'school'] as DinoThemeId[]).map((tid) => {
                    const cfg = DINO_THEMES[tid];
                    const isSelected = selectedTheme === tid;
                    return (
                      <button
                        key={tid}
                        type="button"
                        data-testid={`theme-card-${tid}`}
                        onClick={() => {
                          playPop();
                          setSelectedTheme(tid);
                        }}
                        className={`tactile-btn text-right rounded-2xl border-[2.5px] p-2.5 sm:p-3.5 transition-all cursor-pointer flex flex-col justify-between gap-1.5 sm:gap-2 ${
                          isSelected
                            ? 'border-[#1F2937] shadow-[0_3px_0_0_#1F2937] sm:shadow-[0_4px_0_0_#1F2937] bg-white ring-2 ring-offset-1 ring-amber-400'
                            : 'border-gray-300 bg-white/95 hover:border-gray-400 opacity-90'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-sm sm:text-lg font-black text-gray-900">
                              {tid === 'home' ? '🏠 ' : '🎒 '}
                              {cfg.title}
                            </div>
                            <p className="text-[11px] sm:text-xs font-semibold text-gray-600 mt-0.5 leading-snug">
                              {cfg.subtitle}
                            </p>
                          </div>
                          {drawThemeMiniPreview({ theme: tid })}
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-1 border-t border-gray-100 text-[10px] sm:text-[11px] font-extrabold">
                          <span style={{ color: cfg.accentColor }}>{cfg.powerupName}</span>
                          <span className={isSelected ? 'text-emerald-700' : 'text-gray-400'}>
                            {isSelected ? '✓ انتخاب‌شده' : 'انتخاب'}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  data-start="true"
                  data-testid="start-dino-btn"
                  onClick={() => startRun(selectedTheme)}
                  className="tactile-btn w-full min-h-[46px] sm:min-h-[48px] rounded-2xl bg-[#1F2937] hover:bg-slate-800 text-white font-black text-sm sm:text-lg shadow-[0_4px_0_0_#0F172A] cursor-pointer active:translate-y-[2px] active:shadow-none"
                >
                  شروع دویدن در «{activeConfig.shortTitle}» 🚀
                </button>
              </div>
            </div>
          )}

          {/* Game Over Overlay */}
          {phase === 'gameover' && (
            <div
              data-testid="dino-gameover-overlay"
              className="sm:absolute sm:inset-0 [@media(min-width:640px)_and_(max-height:539px)]:fixed [@media(min-width:640px)_and_(max-height:539px)]:inset-0 [@media(min-width:640px)_and_(max-height:539px)]:overflow-y-auto z-20 [@media(min-width:640px)_and_(max-height:539px)]:z-40 flex flex-col items-center justify-center sm:p-5 sm:rounded-3xl [@media(min-width:640px)_and_(max-height:539px)]:rounded-none sm:bg-slate-900/60"
            >
              <div className="w-full max-w-xl bg-[#FAF8F5] rounded-2xl sm:rounded-3xl border-[2.5px] sm:border-[3px] border-[#1F2937] p-3.5 sm:p-5 shadow-lg sm:shadow-2xl text-center">
                {newRecord && (
                  <div className="text-xs font-black text-amber-700 mb-1">
                    👑 رکورد جدید ثبت شد!
                  </div>
                )}

                <h2 className="text-base sm:text-2xl font-black text-rose-700 leading-snug">
                  {lossMessage || 'باختی که! دوباره امتحان کن!'}
                </h2>

                <div className="mt-2 flex items-center justify-center gap-3 sm:gap-4 text-xs sm:text-base font-black text-gray-800">
                  <span>امتیاز: {toPersianDigits(hudScore)}</span>
                  <span className="text-gray-300">|</span>
                  <span className="text-amber-700">
                    بهترین رکورد: {toPersianDigits(bestScore)}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 sm:gap-2.5 mt-3 mb-3 text-right">
                  {(['home', 'school'] as DinoThemeId[]).map((tid) => {
                    const cfg = DINO_THEMES[tid];
                    const isSelected = selectedTheme === tid;
                    return (
                      <button
                        key={tid}
                        type="button"
                        data-testid={`gameover-theme-${tid}`}
                        onClick={() => startRun(tid)}
                        className={`tactile-btn rounded-2xl border-2 p-2.5 cursor-pointer transition-all ${
                          isSelected
                            ? 'bg-white border-[#1F2937] shadow-[0_3px_0_0_#1F2937]'
                            : 'bg-white/90 border-gray-300 hover:border-gray-500'
                        }`}
                      >
                        <div className="text-xs sm:text-sm font-black text-gray-900">
                          {tid === 'home' ? '🏠 ' : '🎒 '}
                          {cfg.shortTitle}
                        </div>
                        <div className="text-[10px] sm:text-[11px] font-bold text-gray-500 mt-0.5">
                          شروع با این تم
                        </div>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  data-start="true"
                  data-testid="restart-dino-btn"
                  onClick={() => startRun(selectedTheme)}
                  className="tactile-btn w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm sm:text-base shadow-[0_4px_0_0_#065F46] cursor-pointer active:translate-y-[2px] active:shadow-none"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>شروع دوباره</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Tactile Mobile Controls (Duck LEFT, Jump RIGHT) — visible during active mobile play & always on sm+ */}
        <div
          dir="ltr"
          className={`${phase === 'playing' ? 'grid' : 'hidden sm:grid'} grid-cols-2 gap-2.5 sm:gap-4`}
        >
          <button
            type="button"
            data-testid="btn-duck"
            onPointerDown={(e) => {
              e.preventDefault();
              triggerDuckDown();
            }}
            onPointerUp={triggerDuckUp}
            onPointerLeave={triggerDuckUp}
            onPointerCancel={triggerDuckUp}
            className="tactile-btn touch-none select-none min-h-[76px] sm:min-h-[64px] [@media(max-height:500px)]:min-h-[48px] rounded-2xl bg-amber-100 active:bg-amber-200 border-[2.5px] border-[#1F2937] text-[#1F2937] font-black text-lg [@media(max-height:500px)]:text-base shadow-[0_4px_0_0_#1F2937] active:translate-y-[2px] active:shadow-none cursor-pointer"
          >
            خم شو ⬇️
          </button>

          <button
            type="button"
            data-testid="btn-jump"
            onPointerDown={(e) => {
              e.preventDefault();
              if (phase !== 'playing') {
                startRun(selectedTheme);
              } else {
                triggerJumpDown();
              }
            }}
            onPointerUp={triggerJumpUp}
            onPointerLeave={triggerJumpUp}
            onPointerCancel={triggerJumpUp}
            className="tactile-btn touch-none select-none min-h-[76px] sm:min-h-[64px] [@media(max-height:500px)]:min-h-[48px] rounded-2xl bg-emerald-500 active:bg-emerald-600 border-[2.5px] border-[#1F2937] text-white font-black text-lg [@media(max-height:500px)]:text-base shadow-[0_4px_0_0_#1F2937] active:translate-y-[2px] active:shadow-none cursor-pointer"
          >
            بپر ⬆️
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs font-bold text-gray-500 px-1 [@media(max-height:500px)]:hidden">
          <span className="sm:hidden">لمس صفحه (پرش) · کشیدن رو به پایین (خم شدن) · دکمه‌های بالا</span>
          <span className="hidden sm:inline">دسکتاپ: Space / ↑ / W برای پرش بلندتر • ↓ / S برای خم شدن و فرود سریع</span>
          <span className="hidden sm:inline">هر {toPersianDigits(500)} امتیاز: روز ← غروب ← شب پرستاره!</span>
        </div>
      </main>
    </div>
  );
}
