import {
  useCallback,
  useEffect,
  useReducer,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from 'react';
import {
  Heart,
  Lock,
  LockOpen,
  RotateCcw,
  Scissors,
  Shield,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  BOMB_WIRES,
  BOSS_SHIELD_GAP_DEGREES,
  COUNTER_HACK_CLICKS_REQUIRED,
  OBEDIENT_PATIENCE_SECONDS,
  PET_HOLD_DURATION_MS,
  RED_BUTTON_ENDINGS,
  SAFE_LOCK_GREEN_ZONE_DEG,
  SAFE_WIRE_COLOR,
  SIMON_LAMPS,
  SIMON_SEQUENCE_LENGTH,
  computeSafeButtonPosition,
  createDecoyArmy,
  createInitialRedButtonState,
  generateSimonSequence,
  getStageMood,
  getStagePrompt,
  isAngleWithinArc,
  isBossShieldGapAligned,
  loadDiscoveredRedEndings,
  markRedButtonCompleted,
  reduceRedButtonState,
  stepPingPongBody,
  unlockRedButtonEnding,
  type DecoyItem,
  type PingPongBody,
  type RedButtonEndingId,
  type SafePoint,
  type SimonColor,
  type WireColor,
} from './redButtonEngine';
import { toPersianDigits } from '../utils/persian';
import {
  playCrack,
  playError,
  playFanfare,
  playGlitch,
  playPop,
  playPress,
  playSwitch,
  playTick,
  playWhoosh,
  vibrate,
} from '../utils/sound';
import { RedButton3D } from '../components/RedButton3D';
import { ConfettiCanvas } from '../components/ConfettiCanvas';
import { BoredomCertificate } from '../components/BoredomCertificate';

interface RedButtonGameProps {
  muted: boolean;
  onToggleMute: () => void;
  onBackHome: () => void;
  onComplete: () => void;
}

interface Spark {
  id: number;
  sx: number;
  sy: number;
}

const SCREW_POSITIONS = [
  { id: 0, label: 'پیچ بالا راست', posClass: 'top-3 right-3' },
  { id: 1, label: 'پیچ بالا چپ', posClass: 'top-3 left-3' },
  { id: 2, label: 'پیچ پایین راست', posClass: 'bottom-3 right-3' },
  { id: 3, label: 'پیچ پایین چپ', posClass: 'bottom-3 left-3' },
] as const;

const FLOATING_HEARTS = [
  { id: 0, emoji: '❤️', left: '16%', delay: '0ms' },
  { id: 1, emoji: '💖', left: '36%', delay: '260ms' },
  { id: 2, emoji: '💕', left: '62%', delay: '520ms' },
  { id: 3, emoji: '💗', left: '80%', delay: '140ms' },
  { id: 4, emoji: '❤️', left: '48%', delay: '740ms' },
] as const;

/**
 * Rich animated multi-ring SVG swirling vortex portal (Cyan/Blue Entry or Orange/Gold Exit).
 */
function PortalVortexSvg({
  variant,
  size,
}: {
  variant: 'blue' | 'orange';
  size: number;
}) {
  const uid = variant === 'blue' ? 'portalBlue' : 'portalOrange';
  const colors =
    variant === 'blue'
      ? {
          core: '#0284C7',
          mid: '#22D3EE',
          outer: '#38BDF8',
          bright: '#E0F2FE',
          glow: 'rgba(14, 165, 233, 0.72)',
        }
      : {
          core: '#EA580C',
          mid: '#F59E0B',
          outer: '#FB923C',
          bright: '#FEF3C7',
          glow: 'rgba(249, 115, 22, 0.72)',
        };

  return (
    <svg
      viewBox="0 0 180 180"
      width={size}
      height={size}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full overflow-visible"
      style={{ filter: `drop-shadow(0 0 16px ${colors.glow})` }}
    >
      <defs>
        <radialGradient id={`${uid}-core`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={colors.bright} stopOpacity="0.48" />
          <stop offset="48%" stopColor={colors.mid} stopOpacity="0.34" />
          <stop offset="82%" stopColor={colors.core} stopOpacity="0.22" />
          <stop offset="100%" stopColor={colors.core} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-ring`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={colors.bright} />
          <stop offset="45%" stopColor={colors.mid} />
          <stop offset="100%" stopColor={colors.core} />
        </linearGradient>
      </defs>

      {/* Luminous energy aura core */}
      <circle cx="90" cy="90" r="82" fill={`url(#${uid}-core)`} />

      {/* Outer clockwise spinning energy ring + orbiting particles */}
      <g
        className="animate-portal-spin"
        style={{ transformOrigin: '90px 90px' }}
      >
        <circle
          cx="90"
          cy="90"
          r="76"
          fill="none"
          stroke={`url(#${uid}-ring)`}
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeDasharray="48 16 26 14 62 18"
        />
        <circle cx="90" cy="7" r="4.5" fill={colors.bright} />
        <circle cx="171" cy="78" r="3.8" fill={colors.mid} />
        <circle cx="132" cy="162" r="4.2" fill={colors.bright} />
        <circle cx="24" cy="134" r="3.4" fill={colors.outer} />
        <circle cx="18" cy="48" r="4" fill={colors.bright} />
      </g>

      {/* Inner counter-clockwise swirling plasma arcs */}
      <g
        className="animate-portal-spin-reverse"
        style={{ transformOrigin: '90px 90px' }}
      >
        <circle
          cx="90"
          cy="90"
          r="63"
          fill="none"
          stroke={colors.bright}
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray="34 22 18 20"
          opacity="0.92"
        />
        <circle
          cx="90"
          cy="90"
          r="50"
          fill="none"
          stroke={colors.outer}
          strokeWidth="2.4"
          strokeDasharray="22 18"
          opacity="0.7"
        />
        <circle cx="153" cy="90" r="3" fill={colors.bright} />
        <circle cx="27" cy="90" r="3" fill={colors.bright} />
      </g>
    </svg>
  );
}

/**
 * Generates a jagged SVG polyline path between two portal centers for the lightning beam.
 */
function buildLightningPoints(from: SafePoint, to: SafePoint): string {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const segments = 6;
  const offsets = [0, 14, -16, 18, -12, 10, 0];
  const pts: string[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const off = offsets[i] ?? 0;
    const px = from.x + dx * t + nx * off;
    const py = from.y + dy * t + ny * off;
    pts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
  }
  return pts.join(' ');
}

export function RedButtonGame({
  muted,
  onToggleMute,
  onBackHome,
  onComplete,
}: RedButtonGameProps) {
  const [state, dispatch] = useReducer(
    reduceRedButtonState,
    undefined,
    createInitialRedButtonState
  );

  // Discovered secret endings tracker (persisted in localStorage)
  const [discoveredEndings, setDiscoveredEndings] = useState<RedButtonEndingId[]>(() =>
    loadDiscoveredRedEndings()
  );

  // Global pointer tracking for living eyes
  const [lookTarget, setLookTarget] = useState<SafePoint | null>(null);

  // Stage 1: Real 15-second patience timer for Secret Ending 1 ('obedient')
  const [idleSeconds, setIdleSeconds] = useState(0);

  // Secret Ending 4 ('hacker'): 7 clicks directly on top click counter
  const counterHackClicksRef = useRef(0);
  const [counterGlitch, setCounterGlitch] = useState(false);

  // Secret Ending 5 ('petter'): 3s continuous hold on main clickable button
  const [isPetting, setIsPetting] = useState(false);
  const petBlushTimerRef = useRef<number | null>(null);
  const petUnlockTimerRef = useRef<number | null>(null);
  const suppressNextClickRef = useRef(false);

  // Arena measurement
  const arenaRef = useRef<HTMLDivElement | null>(null);
  const [arenaSize, setArenaSize] = useState({ width: 580, height: 420 });
  const arenaSizeRef = useRef(arenaSize);
  arenaSizeRef.current = arenaSize;

  // Stage 3: Ping-Pong physics (rAF direct DOM transform for smooth 60fps)
  const pingPongElRef = useRef<HTMLDivElement | null>(null);
  const pingPongBodyRef = useRef<PingPongBody>({
    x: 180,
    y: 120,
    vx: 220,
    vy: 175,
  });

  // Stage 4: Animated SVG Blue & Orange Portals + Beam + Shockwave
  const [bluePortalPos, setBluePortalPos] = useState<SafePoint>({ x: 64, y: 120 });
  const [orangePortalPos, setOrangePortalPos] = useState<SafePoint>({ x: 340, y: 140 });
  const [portalPhase, setPortalPhase] = useState<'idle' | 'diving' | 'emerging'>('idle');
  const [portalShockwavePos, setPortalShockwavePos] = useState<SafePoint | null>(null);

  // Stage 5: Glass Protector & 4 Corner Screws (Zero Hints)
  const [spinningScrews, setSpinningScrews] = useState<boolean[]>([false, false, false, false]);
  const [glassDropped, setGlassDropped] = useState(false);

  // Stage 6: Logic Wire Cut Puzzle
  const [wireZapFlash, setWireZapFlash] = useState(false);

  // Stage 7: Cracks & CRT
  const [arenaShake, setArenaShake] = useState(false);

  // Stage 8: True 100% Pitch-Black Lights Out (90px Flashlight)
  const [darkPos, setDarkPos] = useState<SafePoint>({ x: 260, y: 180 });
  const [pointerPos, setPointerPos] = useState<SafePoint>({ x: 28, y: 28 });

  // Stage 10: Safe Timing Lockpicking Ring
  const lockNeedleRef = useRef<SVGGElement | null>(null);
  const lockNeedleAngleRef = useRef(210);
  const [lockTargetAngle, setLockTargetAngle] = useState(90);
  const [lockMissFlash, setLockMissFlash] = useState(false);

  // Stage 11: 24-Button Subtle Odd-One-Out Decoy Army
  const [decoys, setDecoys] = useState<DecoyItem[]>(() => createDecoyArmy());

  // Stage 12: Simon Light & Sound Memory Sequence
  const [simonSequence, setSimonSequence] = useState<SimonColor[]>(() =>
    generateSimonSequence(SIMON_SEQUENCE_LENGTH)
  );
  const [simonInputIndex, setSimonInputIndex] = useState(0);
  const [activeSimonLamp, setActiveSimonLamp] = useState<SimonColor | null>(null);
  const [isSimonPlaying, setIsSimonPlaying] = useState(false);
  const [simonErrorFlash, setSimonErrorFlash] = useState(false);
  const simonTimersRef = useRef<number[]>([]);

  // Stage 14: Final Boss Fight — Rotating Arc Shield (rAF direct DOM rotation)
  const bossShieldRingRef = useRef<SVGGElement | null>(null);
  const bossAngleRef = useRef(180);
  const bossSpeedRef = useRef(105);
  const [bossShieldFlash, setBossShieldFlash] = useState(false);
  const [sparks, setSparks] = useState<Spark[]>([]);

  // Confetti & Timing
  const [confettiActive, setConfettiActive] = useState(false);
  const [counterBumpKey, setCounterBumpKey] = useState(0);
  const startTimeRef = useRef<number>(Date.now());
  const [finalElapsedSec, setFinalElapsedSec] = useState(0);
  const completionNotifiedRef = useRef(false);

  // Managed timeouts for leak-free cleanup
  const timersRef = useRef<number[]>([]);
  const scheduleTimer = useCallback((fn: () => void, delayMs: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, delayMs);
    timersRef.current.push(id);
    return id;
  }, []);

  const clearSimonTimers = useCallback(() => {
    simonTimersRef.current.forEach((id) => window.clearTimeout(id));
    simonTimersRef.current = [];
  }, []);

  const cancelPetHold = useCallback(() => {
    if (petBlushTimerRef.current !== null) {
      window.clearTimeout(petBlushTimerRef.current);
      petBlushTimerRef.current = null;
    }
    if (petUnlockTimerRef.current !== null) {
      window.clearTimeout(petUnlockTimerRef.current);
      petUnlockTimerRef.current = null;
    }
    setIsPetting(false);
  }, []);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    clearSimonTimers();
    cancelPetHold();
  }, [clearSimonTimers, cancelPetHold]);

  useEffect(() => {
    return () => clearAllTimers();
  }, [clearAllTimers]);

  // Cancel active pet hold whenever stage changes
  useEffect(() => {
    cancelPetHold();
  }, [state.stage, cancelPetHold]);

  // Global pointer tracking for RedButton3D living eyes
  useEffect(() => {
    const onPointer = (e: globalThis.PointerEvent) => {
      setLookTarget({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('pointerdown', onPointer, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('pointerdown', onPointer);
    };
  }, []);

  // Mirror game state to body dataset for accessibility & testing
  useEffect(() => {
    document.body.dataset.state = state.stage === 16 ? 'gameover' : 'playing';
    document.body.dataset.stage = String(state.stage);
    return () => {
      delete document.body.dataset.state;
      delete document.body.dataset.stage;
    };
  }, [state.stage]);

  // Live ResizeObserver on PlayArena
  useEffect(() => {
    const el = arenaRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setArenaSize({ width: rect.width, height: rect.height });
      }
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [state.stage]);

  // Counter bump animation
  useEffect(() => {
    if (state.totalClicks > 0) {
      setCounterBumpKey((k) => k + 1);
    }
  }, [state.totalClicks]);

  // Stage 1: Real 15-second patience timer for Secret Ending 1 ('obedient')
  useEffect(() => {
    if (state.stage !== 1 || state.totalClicks !== 0) {
      setIdleSeconds(0);
      return;
    }

    const startedAt = Date.now();
    const intervalId = window.setInterval(() => {
      const elapsed = Math.floor((Date.now() - startedAt) / 1000);
      setIdleSeconds(elapsed);
      if (elapsed === 5 || elapsed === 10) {
        playPop();
      }
      if (elapsed >= OBEDIENT_PATIENCE_SECONDS) {
        window.clearInterval(intervalId);
        playFanfare();
        dispatch({ type: 'TRIGGER_OBEDIENT_ENDING' });
      }
    }, 250);

    return () => window.clearInterval(intervalId);
  }, [state.stage, state.totalClicks]);

  // Helper to spawn particle burst
  const triggerSparks = useCallback(() => {
    const burst: Spark[] = Array.from({ length: 10 }, (_, idx) => {
      const angle = (Math.PI * 2 * idx) / 10 + Math.random() * 0.45;
      const dist = 62 + Math.random() * 68;
      return {
        id: Date.now() + idx + Math.random(),
        sx: Math.round(Math.cos(angle) * dist),
        sy: Math.round(Math.sin(angle) * dist),
      };
    });
    setSparks(burst);
    scheduleTimer(() => setSparks([]), 540);
  }, [scheduleTimer]);

  const triggerShake = useCallback(() => {
    setArenaShake(false);
    window.requestAnimationFrame(() => setArenaShake(true));
    scheduleTimer(() => setArenaShake(false), 380);
  }, [scheduleTimer]);

  // Helper to play Simon light + audio sequence
  const playSimonPattern = useCallback(
    (seq: SimonColor[]) => {
      clearSimonTimers();
      setIsSimonPlaying(true);
      setActiveSimonLamp(null);
      setSimonInputIndex(0);

      seq.forEach((color, idx) => {
        const startDelay = 280 + idx * 600;
        const lampMeta = SIMON_LAMPS.find((l) => l.color === color);

        const onId = window.setTimeout(() => {
          setActiveSimonLamp(color);
          playTick(lampMeta?.pitch ?? 1.2);
        }, startDelay);

        const offId = window.setTimeout(() => {
          setActiveSimonLamp(null);
        }, startDelay + 420);

        simonTimersRef.current.push(onId, offId);
      });

      const doneId = window.setTimeout(() => {
        setActiveSimonLamp(null);
        setIsSimonPlaying(false);
      }, 280 + seq.length * 600 + 80);

      simonTimersRef.current.push(doneId);
    },
    [clearSimonTimers]
  );

  // Stage 3: rAF Ping-Pong Physics Loop
  const pingPongBtnSize = arenaSize.width < 440 ? 114 : 136;
  useEffect(() => {
    if (state.stage !== 3) return;

    const w = arenaSizeRef.current.width;
    const h = arenaSizeRef.current.height;
    const baseSpeed = state.pingPongHits === 0 ? 225 : 275;
    const signX = Math.random() > 0.5 ? 1 : -1;
    const signY = Math.random() > 0.5 ? 1 : -1;

    if (state.pingPongHits === 0) {
      pingPongBodyRef.current = {
        x: Math.max(16, Math.round((w - pingPongBtnSize) / 2)),
        y: Math.max(16, Math.round((h - pingPongBtnSize) / 2)),
        vx: baseSpeed * signX,
        vy: baseSpeed * 0.82 * signY,
      };
    } else {
      const cur = pingPongBodyRef.current;
      const curSpeed = Math.hypot(cur.vx, cur.vy) || baseSpeed;
      const factor = (baseSpeed * 1.18) / curSpeed;
      pingPongBodyRef.current = {
        ...cur,
        vx: -cur.vx * factor,
        vy: cur.vy * factor,
      };
    }

    let rafId = 0;
    let lastTs = performance.now();
    let lastBounceSound = 0;

    const tick = (now: number) => {
      const dtSec = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      const { width, height } = arenaSizeRef.current;
      const size = width < 440 ? 114 : 136;
      const { body, bounced } = stepPingPongBody(
        pingPongBodyRef.current,
        dtSec,
        width,
        height,
        size,
        14
      );
      pingPongBodyRef.current = body;

      if (bounced && now - lastBounceSound > 180) {
        lastBounceSound = now;
        playTick(1.15);
      }

      if (pingPongElRef.current) {
        pingPongElRef.current.style.transform = `translate3d(${body.x.toFixed(1)}px, ${body.y.toFixed(1)}px, 0)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [state.stage, state.pingPongHits, pingPongBtnSize]);

  // Stage 10: Safe Timing Lockpicking Ring rAF Loop
  useEffect(() => {
    if (state.stage !== 10) return;

    const needleSpeed =
      state.lockPinsUnlocked === 0 ? 135 : state.lockPinsUnlocked === 1 ? 175 : 215;
    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dtSec = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      lockNeedleAngleRef.current = (lockNeedleAngleRef.current + needleSpeed * dtSec) % 360;

      if (lockNeedleRef.current) {
        lockNeedleRef.current.setAttribute(
          'transform',
          `rotate(${lockNeedleAngleRef.current.toFixed(1)} 160 160)`
        );
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [state.stage, state.lockPinsUnlocked]);

  // Stage 14: Final Boss Rotating Arc Shield rAF Loop
  useEffect(() => {
    if (state.stage !== 14) return;

    bossSpeedRef.current = state.bossHp === 3 ? 105 : state.bossHp === 2 ? 140 : 175;
    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dtSec = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      bossAngleRef.current = (bossAngleRef.current + bossSpeedRef.current * dtSec) % 360;

      if (bossShieldRingRef.current) {
        bossShieldRingRef.current.setAttribute(
          'transform',
          `rotate(${bossAngleRef.current.toFixed(1)} 160 160)`
        );
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [state.stage, state.bossHp]);

  // Stage-entry side effects
  useEffect(() => {
    const w = arenaSizeRef.current.width;
    const h = arenaSizeRef.current.height;
    const portalOuter = w < 440 ? 136 : 162;
    const darkBtnSize = w < 440 ? 114 : 132;

    if (state.stage === 4 && state.portalStep === 0) {
      playWhoosh();
      const firstBlue = computeSafeButtonPosition(w, h, portalOuter, undefined, 22);
      const firstOrange = computeSafeButtonPosition(
        w,
        h,
        portalOuter,
        { x: firstBlue.x + portalOuter / 2, y: firstBlue.y + portalOuter / 2 },
        22,
        Math.random,
        Math.min(190, w * 0.42)
      );
      setBluePortalPos(firstBlue);
      setOrangePortalPos(firstOrange);
      setPortalPhase('idle');
      setPortalShockwavePos(null);
    }

    if (state.stage === 5) {
      playSwitch();
      setSpinningScrews([false, false, false, false]);
      setGlassDropped(false);
    }

    if (state.stage === 6) {
      playSwitch();
      setWireZapFlash(false);
    }

    if (state.stage === 8) {
      playSwitch();
      const startCorner: SafePoint = { x: 28, y: 28 };
      setPointerPos(startCorner);
      setDarkPos(
        computeSafeButtonPosition(w, h, darkBtnSize, startCorner, 20, Math.random, 160)
      );
    }

    if (state.stage === 9) {
      playGlitch();
    }

    if (state.stage === 10) {
      playSwitch();
      lockNeedleAngleRef.current = 210;
      setLockTargetAngle(90);
      setLockMissFlash(false);
    }

    if (state.stage === 11) {
      setDecoys(createDecoyArmy());
    }

    if (state.stage === 12) {
      const freshSeq = generateSimonSequence(SIMON_SEQUENCE_LENGTH);
      setSimonSequence(freshSeq);
      setSimonInputIndex(0);
      setSimonErrorFlash(false);
      scheduleTimer(() => {
        playSimonPattern(freshSeq);
      }, 420);
    } else {
      clearSimonTimers();
      setIsSimonPlaying(false);
      setActiveSimonLamp(null);
    }

    if (state.stage === 14) {
      bossAngleRef.current = 180;
    }

    if (state.stage === 15) {
      setConfettiActive(true);
      playFanfare();
      vibrate([30, 50, 70]);
      scheduleTimer(() => {
        dispatch({ type: 'EXPLOSION_DONE' });
      }, 1650);
    }

    if (state.stage === 16 && state.ending) {
      const elapsed = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
      setFinalElapsedSec(elapsed);
      const updated = unlockRedButtonEnding(state.ending);
      setDiscoveredEndings(updated);
      markRedButtonCompleted();
      setConfettiActive(true);
      if (!completionNotifiedRef.current) {
        completionNotifiedRef.current = true;
        onComplete();
      }
    }
  }, [state.stage, state.ending, onComplete, scheduleTimer, playSimonPattern, clearSimonTimers]);

  // Stage 7 CRT 1.2s blackout recovery timer
  useEffect(() => {
    if (state.stage !== 7 || !state.crtShuttingDown) return;
    playGlitch();
    const id = scheduleTimer(() => {
      dispatch({ type: 'CRT_RECOVER' });
    }, 1220);
    return () => window.clearTimeout(id);
  }, [state.stage, state.crtShuttingDown, scheduleTimer]);

  // Trigger glass drop animation right when all 4 screws are unscrewed
  const allScrewsRemoved = state.screwsRemoved.every(Boolean);
  useEffect(() => {
    if (state.stage === 5 && allScrewsRemoved && !glassDropped) {
      playCrack();
      setGlassDropped(true);
    }
  }, [state.stage, allScrewsRemoved, glassDropped]);

  const handleReset = () => {
    clearAllTimers();
    playPop();
    startTimeRef.current = Date.now();
    completionNotifiedRef.current = false;
    counterHackClicksRef.current = 0;
    suppressNextClickRef.current = false;
    setCounterGlitch(false);
    setFinalElapsedSec(0);
    setIdleSeconds(0);
    setConfettiActive(false);
    setSparks([]);
    setGlassDropped(false);
    setSpinningScrews([false, false, false, false]);
    setPortalPhase('idle');
    setPortalShockwavePos(null);
    setWireZapFlash(false);
    setLockMissFlash(false);
    setSimonErrorFlash(false);
    dispatch({ type: 'RESET' });
  };

  // Secret Ending 4: Clicking directly on the top header Click Counter 7 times
  const handleCounterHackClick = () => {
    if (state.stage >= 15) return;
    counterHackClicksRef.current += 1;
    const count = counterHackClicksRef.current;

    if (count >= COUNTER_HACK_CLICKS_REQUIRED) {
      counterHackClicksRef.current = 0;
      setCounterGlitch(true);
      playGlitch();
      playFanfare();
      vibrate([25, 45, 65]);
      triggerSparks();
      scheduleTimer(() => setCounterGlitch(false), 600);
      dispatch({ type: 'TRIGGER_HACKER_ENDING' });
      return;
    }

    if (count >= 4) {
      playGlitch();
      setCounterGlitch(true);
      scheduleTimer(() => setCounterGlitch(false), 240);
    } else {
      playTick(1.0 + count * 0.14);
    }
  };

  // Secret Ending 5: 3-second continuous Long Press ("petting") on any clickable main button
  const handlePetPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (state.stage >= 15) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    cancelPetHold();
    petBlushTimerRef.current = window.setTimeout(() => {
      setIsPetting(true);
      playPop();
    }, 650);

    petUnlockTimerRef.current = window.setTimeout(() => {
      suppressNextClickRef.current = true;
      cancelPetHold();
      playFanfare();
      vibrate([20, 35, 55]);
      dispatch({ type: 'TRIGGER_PETTER_ENDING' });
    }, PET_HOLD_DURATION_MS);
  };

  const petHandlers = {
    onPointerDown: handlePetPointerDown,
    onPointerUp: cancelPetHold,
    onPointerLeave: cancelPetHold,
    onPointerCancel: cancelPetHold,
  };

  const consumeSuppressedClick = (): boolean => {
    if (suppressNextClickRef.current) {
      suppressNextClickRef.current = false;
      return true;
    }
    return false;
  };

  const handlePrimaryClick = () => {
    if (consumeSuppressedClick()) return;
    if (state.stage === 5 && !allScrewsRemoved) {
      playTick(2.15);
      triggerShake();
      dispatch({ type: 'PRIMARY_CLICK' });
      return;
    }
    playPress();
    vibrate(14);
    dispatch({ type: 'PRIMARY_CLICK' });
  };

  const handleDarkButtonClick = () => {
    if (consumeSuppressedClick()) return;
    const darkBtnSize = arenaSizeRef.current.width < 440 ? 114 : 132;
    const btnCenterX = darkPos.x + darkBtnSize / 2;
    const btnCenterY = darkPos.y + darkBtnSize / 2;
    const dist = Math.hypot(pointerPos.x - btnCenterX, pointerPos.y - btnCenterY);
    if (dist > 115) {
      // Pitch black — must illuminate button with flashlight first
      return;
    }
    playSwitch();
    vibrate(16);
    dispatch({ type: 'PRIMARY_CLICK' });
  };

  const handlePingPongCatch = () => {
    if (consumeSuppressedClick()) return;
    playPop();
    vibrate(18);
    triggerSparks();
    dispatch({ type: 'PING_PONG_CATCH' });
  };

  const handlePortalClick = () => {
    if (consumeSuppressedClick()) return;
    if (portalPhase !== 'idle') return;
    playWhoosh();
    vibrate(14);

    if (state.portalStep >= 2) {
      playCrack();
      triggerSparks();
      dispatch({ type: 'PORTAL_CATCH' });
      return;
    }

    setPortalPhase('diving');
    const portalOuter = arenaSizeRef.current.width < 440 ? 136 : 162;

    scheduleTimer(() => {
      const emergedAt = orangePortalPos;
      const nextOrange = computeSafeButtonPosition(
        arenaSizeRef.current.width,
        arenaSizeRef.current.height,
        portalOuter,
        { x: emergedAt.x + portalOuter / 2, y: emergedAt.y + portalOuter / 2 },
        22,
        Math.random,
        Math.min(185, arenaSizeRef.current.width * 0.4)
      );
      setBluePortalPos(emergedAt);
      setOrangePortalPos(nextOrange);
      setPortalPhase('emerging');
      setPortalShockwavePos(emergedAt);
      playPop();
      dispatch({ type: 'PORTAL_CATCH' });

      scheduleTimer(() => {
        setPortalPhase('idle');
      }, 280);
      scheduleTimer(() => {
        setPortalShockwavePos(null);
      }, 500);
    }, 320);
  };

  const handleGlassKnock = () => {
    if (allScrewsRemoved) return;
    playTick(2.15);
    vibrate(10);
    triggerShake();
    dispatch({ type: 'REGISTER_EXTRA_CLICK' });
  };

  const handleUnscrewBolt = (index: number) => {
    if (state.screwsRemoved[index] || spinningScrews[index]) return;
    playCrack();
    vibrate(12);
    setSpinningScrews((prev) => prev.map((v, i) => (i === index ? true : v)));
    scheduleTimer(() => {
      dispatch({ type: 'UNSCREW_BOLT', index });
    }, 240);
  };

  const handleCutWire = (color: WireColor) => {
    if (color === SAFE_WIRE_COLOR) {
      playSwitch();
      playPop();
      vibrate(18);
      triggerSparks();
      dispatch({ type: 'CUT_WIRE', color });
      return;
    }
    playError();
    vibrate([22, 30, 22]);
    triggerShake();
    triggerSparks();
    setWireZapFlash(true);
    scheduleTimer(() => setWireZapFlash(false), 360);
    dispatch({ type: 'CUT_WIRE', color });
  };

  const handleCrackHit = () => {
    if (consumeSuppressedClick()) return;
    if (state.crtShuttingDown) return;
    playCrack();
    vibrate(25);
    triggerShake();
    dispatch({ type: 'CRACK_HIT' });
  };

  const handleEscape404 = () => {
    playPop();
    dispatch({ type: 'ESCAPE_404' });
  };

  const handleSafeLockStrike = () => {
    const insideGreen = isAngleWithinArc(
      lockNeedleAngleRef.current,
      lockTargetAngle,
      SAFE_LOCK_GREEN_ZONE_DEG
    );
    if (insideGreen) {
      playCrack();
      vibrate(20);
      triggerSparks();
      setLockTargetAngle((prev) => Math.round((prev + 115 + Math.random() * 125) % 360));
      dispatch({ type: 'LOCK_PIN_HIT' });
    } else {
      playError();
      vibrate(14);
      triggerShake();
      setLockMissFlash(true);
      scheduleTimer(() => setLockMissFlash(false), 280);
      dispatch({ type: 'LOCK_PIN_MISS' });
    }
  };

  const handleDecoyClick = (item: DecoyItem) => {
    if (item.isReal) {
      playPress();
      dispatch({ type: 'DECOY_REAL_CLICK' });
      return;
    }
    if (item.popped) return;
    playPop();
    dispatch({ type: 'REGISTER_EXTRA_CLICK' });
    setDecoys((prev) =>
      prev.map((d) => (d.id === item.id ? { ...d, popped: true } : d))
    );
  };

  const handleSimonLampClick = (color: SimonColor) => {
    if (isSimonPlaying || state.stage !== 12) return;
    const lampMeta = SIMON_LAMPS.find((l) => l.color === color);
    setActiveSimonLamp(color);
    playTick(lampMeta?.pitch ?? 1.2);
    scheduleTimer(() => {
      setActiveSimonLamp((curr) => (curr === color ? null : curr));
    }, 220);

    const expected = simonSequence[simonInputIndex];
    if (color === expected) {
      const nextIdx = simonInputIndex + 1;
      if (nextIdx >= simonSequence.length) {
        setSimonInputIndex(nextIdx);
        playFanfare();
        vibrate(22);
        triggerSparks();
        scheduleTimer(() => {
          dispatch({ type: 'SIMON_COMPLETE' });
        }, 280);
      } else {
        setSimonInputIndex(nextIdx);
        dispatch({ type: 'REGISTER_EXTRA_CLICK' });
      }
      return;
    }

    // Wrong lamp -> error feedback & replay sequence
    playError();
    vibrate([20, 30, 20]);
    triggerShake();
    setSimonErrorFlash(true);
    setSimonInputIndex(0);
    dispatch({ type: 'REGISTER_EXTRA_CLICK' });
    scheduleTimer(() => {
      setSimonErrorFlash(false);
      playSimonPattern(simonSequence);
    }, 680);
  };

  const handleBossStrike = () => {
    if (consumeSuppressedClick()) return;
    const gapOpen = isBossShieldGapAligned(bossAngleRef.current, BOSS_SHIELD_GAP_DEGREES, 0);
    if (gapOpen) {
      playCrack();
      vibrate(28);
      triggerShake();
      triggerSparks();
      dispatch({ type: 'BOSS_HIT_SUCCESS' });
    } else {
      playError();
      vibrate(12);
      setBossShieldFlash(true);
      scheduleTimer(() => setBossShieldFlash(false), 260);
      dispatch({ type: 'BOSS_HIT_BLOCKED' });
    }
  };

  const handleDarkPointer = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setPointerPos({
      x: Math.max(0, Math.min(rect.width, e.clientX - rect.left)),
      y: Math.max(0, Math.min(rect.height, e.clientY - rect.top)),
    });
  };

  const isLightsOut = state.stage === 8;
  const isFake404 = state.stage === 9;
  const isDarkTechStage = state.stage === 6 || state.stage === 10 || state.stage === 12 || state.stage === 14;
  const mood = getStageMood(state, idleSeconds, isPetting);
  const promptText = isPetting
    ? 'عه... صبر کن... داری نوازشم می‌کنی؟ دستت رو برندار... 🥺💖'
    : getStagePrompt(state, idleSeconds);

  const darkBtnSize = arenaSize.width < 440 ? 114 : 132;
  const portalBtnSize = arenaSize.width < 440 ? 96 : 114;
  const portalOuterSize = portalBtnSize + 44;

  // Stage 4 lightning beam coordinates between portal centers
  const blueCenter: SafePoint = {
    x: bluePortalPos.x + portalOuterSize / 2,
    y: bluePortalPos.y + portalOuterSize / 2,
  };
  const orangeCenter: SafePoint = {
    x: orangePortalPos.x + portalOuterSize / 2,
    y: orangePortalPos.y + portalOuterSize / 2,
  };

  // Stage 10 Safe Lock SVG geometry (radius = 128)
  const lockRadius = 128;
  const lockCirc = 2 * Math.PI * lockRadius;
  const lockZoneFrac = SAFE_LOCK_GREEN_ZONE_DEG / 360;
  const lockZoneLen = lockCirc * lockZoneFrac;
  const lockRestLen = lockCirc - lockZoneLen;
  // SVG circle starts at 3 o'clock (0°); our angles have 0° at 12 o'clock (-90° SVG)
  const lockArcStartDeg = lockTargetAngle - 90 - SAFE_LOCK_GREEN_ZONE_DEG / 2;

  // Stage 14 Boss Shield SVG geometry (radius = 128)
  const shieldRadius = 128;
  const shieldCirc = 2 * Math.PI * shieldRadius;
  const gapFraction = BOSS_SHIELD_GAP_DEGREES / 360;
  const solidLength = shieldCirc * (1 - gapFraction);
  const gapLength = shieldCirc * gapFraction;
  const arcStartDeg = -90 + BOSS_SHIELD_GAP_DEGREES / 2;

  const decoyBtnSize = arenaSize.width < 460 ? 64 : 78;

  return (
    <div
      data-testid="red-button-game"
      className={`min-h-screen flex flex-col transition-colors duration-300 ${
        isLightsOut
          ? 'bg-black text-gray-200'
          : 'bikar-dot-grid text-[#111827]'
      }`}
    >
      <ConfettiCanvas active={confettiActive} />

      {/* Minimal Game Top Bar */}
      <header
        className={`sticky top-0 z-40 border-b transition-colors duration-300 ${
          isLightsOut
            ? 'bg-black/95 border-white/10'
            : 'bg-[#F8F8F6]/90 backdrop-blur-md border-[#111827]/10'
        }`}
      >
        <div className="max-w-5xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
          <button
            type="button"
            onClick={() => {
              playPop();
              onBackHome();
            }}
            data-testid="red-back-btn"
            className={`min-h-[42px] px-3 sm:px-4 py-2 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              isLightsOut
                ? 'bg-white/10 text-gray-100 hover:bg-white/15'
                : 'bg-white border-2 border-[#111827]/12 text-[#111827] hover:border-[#111827]/35'
            }`}
          >
            ← بازگشت به بیکاری
          </button>

          {/* Click Counter (Secret Ending 4: click 7 times!) + Secret Endings Counter */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCounterHackClick}
              aria-live="polite"
              data-testid="click-counter"
              className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 rounded-2xl border-2 text-xs sm:text-sm font-extrabold tabular-nums transition-transform select-none cursor-pointer ${
                counterGlitch ? 'animate-bikar-shake border-violet-500 bg-violet-50 text-violet-900' : ''
              } ${
                isLightsOut
                  ? 'bg-white/5 border-white/15 text-gray-200'
                  : 'bg-white border-[#111827]/12 text-[#111827]'
              }`}
            >
              <span className={isLightsOut ? 'text-gray-400' : 'text-[#4B5563]'}>
                تعداد کلیک:
              </span>
              <span
                key={counterBumpKey}
                className={`inline-block text-base sm:text-lg font-black animate-counter-bump ${
                  counterGlitch ? 'text-violet-600' : 'text-red-500'
                }`}
              >
                {toPersianDigits(state.totalClicks)}
              </span>
            </button>

            {discoveredEndings.length > 0 && (
              <div
                data-testid="header-endings-pill"
                className={`hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-2xl border-2 text-xs font-extrabold tabular-nums ${
                  isLightsOut
                    ? 'bg-white/5 border-white/15 text-amber-300'
                    : 'bg-amber-50 border-amber-200 text-amber-900'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>
                  پایان‌ها: {toPersianDigits(discoveredEndings.length)} از {toPersianDigits(RED_BUTTON_ENDINGS.length)}
                </span>
              </div>
            )}
          </div>

          {/* Quick Reset & Sound */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleReset}
              aria-label="شروع مجدد بازی"
              title="شروع مجدد"
              data-testid="red-reset-btn"
              className={`min-w-[42px] min-h-[42px] inline-flex items-center justify-center rounded-xl border-2 transition-colors cursor-pointer ${
                isLightsOut
                  ? 'bg-white/10 border-white/15 text-gray-100 hover:bg-white/20'
                  : 'bg-white border-[#111827]/12 text-[#111827] hover:border-[#111827]/35'
              }`}
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'وصل کردن صدا' : 'قطع کردن صدا'}
              className={`min-w-[42px] min-h-[42px] inline-flex items-center justify-center rounded-xl border-2 transition-colors cursor-pointer ${
                isLightsOut
                  ? 'bg-white/10 border-white/15 text-gray-100 hover:bg-white/20'
                  : 'bg-white border-[#111827]/12 text-[#111827] hover:border-[#111827]/35'
              }`}
            >
              {muted ? (
                <VolumeX className="w-4 h-4 text-red-500" />
              ) : (
                <Volume2 className="w-4 h-4 text-emerald-500" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Play Space */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-5 sm:py-8 flex flex-col items-center justify-center">
        {state.stage === 16 && state.ending ? (
          <BoredomCertificate
            endingId={state.ending}
            discoveredEndings={discoveredEndings}
            totalClicks={state.totalClicks}
            elapsedSeconds={finalElapsedSec}
            onRestart={handleReset}
            onBackHome={onBackHome}
          />
        ) : isFake404 ? (
          /* Stage 9: Pure Zero-Hint Serious Fake 404 Page */
          <section
            data-testid="fake-404-stage"
            className="relative w-full max-w-2xl bg-white border-2 border-[#111827]/15 rounded-3xl p-8 sm:p-12 text-center shadow-[0_8px_0_0_rgba(17,24,39,0.08)] animate-bikar-pop"
          >
            <div className="flex items-center justify-center gap-2 sm:gap-3 text-7xl sm:text-9xl font-black tracking-tight select-none leading-none">
              <span className="text-[#111827]">۴</span>
              <button
                type="button"
                onClick={handleEscape404}
                aria-label="۰"
                data-testid="fake-404-zero-btn"
                className="relative inline-flex items-center justify-center w-20 h-20 sm:w-28 sm:h-28 rounded-full bg-red-500 text-white shadow-[0_6px_0_0_#991B1B] active:translate-y-1 active:shadow-[0_2px_0_0_#991B1B] transition-transform cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-red-400"
              >
                <span className="text-5xl sm:text-7xl font-black">۰</span>
              </button>
              <span className="text-[#111827]">۴</span>
            </div>

            <h1 className="mt-6 text-2xl sm:text-3xl font-black text-[#111827]">
              ۴۰۴ — دکمه پیدا نشد
            </h1>
            <p className="mt-3 text-base sm:text-lg text-[#4B5563] leading-relaxed max-w-md mx-auto">
              دکمه قرمز از دست شما قهر کرد و برای همیشه این صفحه را ترک نمود.
            </p>
            <p className="mt-5 text-xs text-gray-400 font-mono">
              ERR_BUTTON_NOT_FOUND
            </p>
          </section>
        ) : (
          /* Standard PlayArena Wrapper */
          <div className="w-full flex flex-col items-center">
            {/* Dialogue Box */}
            <div
              key={`${state.stage}-${state.pingPongHits}-${state.portalStep}-${state.screwsRemoved.filter(Boolean).length}-${state.wireWrongCount}-${state.crackHits}-${state.lockPinsUnlocked}-${state.lockMissCount}-${state.bossHp}-${isPetting ? 'pet' : 'no'}-${idleSeconds >= 10 ? 2 : idleSeconds >= 5 ? 1 : 0}`}
              data-testid="stage-message"
              className={`animate-bikar-pop w-full max-w-2xl text-center px-5 py-4 sm:px-7 sm:py-5 rounded-3xl mb-5 sm:mb-7 transition-colors ${
                isLightsOut
                  ? 'bg-white/5 border border-white/10 text-gray-300'
                  : 'bg-white border-2 border-[#111827]/12 shadow-[0_4px_0_0_rgba(17,24,39,0.06)] text-[#111827]'
              }`}
            >
              <p className="text-base sm:text-2xl font-extrabold leading-relaxed [text-wrap:balance]">
                {promptText}
              </p>

              {/* Boss Fight HP Bar on Stage 14 */}
              {state.stage === 14 && (
                <div
                  data-testid="boss-hp-bar"
                  className="mt-3 flex items-center justify-center gap-2"
                >
                  <span className="text-xs font-black text-red-600 ml-1">جون باس:</span>
                  {[0, 1, 2].map((idx) => (
                    <Heart
                      key={idx}
                      className={`w-5 h-5 transition-all duration-300 ${
                        idx < state.bossHp
                          ? 'text-red-500 fill-red-500 scale-100'
                          : 'text-gray-300 scale-75'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Controlled PlayArena */}
            <div
              ref={arenaRef}
              onPointerMove={isLightsOut ? handleDarkPointer : undefined}
              onPointerDown={isLightsOut ? handleDarkPointer : undefined}
              data-testid="play-arena"
              className={`relative w-full max-w-3xl min-h-[400px] sm:min-h-[450px] rounded-3xl flex items-center justify-center p-4 sm:p-6 overflow-hidden ${
                isLightsOut
                  ? 'bg-black border border-white/10 touch-none'
                  : isDarkTechStage
                  ? state.stage === 14
                    ? 'bg-slate-950 bg-gradient-to-b from-slate-900 via-slate-900 to-red-950/95 border-2 border-red-500/40 shadow-xl'
                    : 'bg-slate-950 bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-2 border-slate-700 shadow-xl'
                  : 'bg-white/85 border-2 border-[#111827]/10 shadow-inner'
              } ${arenaShake ? 'animate-bikar-shake' : ''}`}
            >
              {/* Floating Hearts Overlay during Gentle Petting (Ending 5) */}
              {isPetting && (
                <div
                  aria-hidden="true"
                  data-testid="petting-hearts-overlay"
                  className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
                >
                  {FLOATING_HEARTS.map((heart) => (
                    <span
                      key={heart.id}
                      style={{
                        left: heart.left,
                        bottom: '34%',
                        animationDelay: heart.delay,
                      }}
                      className="absolute text-2xl sm:text-3xl animate-heart-float"
                    >
                      {heart.emoji}
                    </span>
                  ))}
                </div>
              )}

              {/* Global Spark Particles Layer */}
              {sparks.length > 0 && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 flex items-center justify-center z-30"
                >
                  {sparks.map((sp) => (
                    <span
                      key={sp.id}
                      style={
                        {
                          '--sx': `${sp.sx}px`,
                          '--sy': `${sp.sy}px`,
                        } as CSSProperties
                      }
                      className="absolute w-3.5 h-3.5 rounded-full bg-amber-300 shadow-[0_0_10px_#F97316] animate-spark"
                    />
                  ))}
                </div>
              )}

              {/* Stage 1 & 2: Living Button (Wait 15s for Ending 1 | Hold 3s for Ending 5) */}
              {(state.stage === 1 || state.stage === 2) && (
                <div className="flex flex-col items-center gap-4">
                  <RedButton3D
                    label="کلیک نکن!"
                    size={206}
                    mood={mood}
                    lookTarget={lookTarget}
                    onClick={handlePrimaryClick}
                    {...petHandlers}
                    dataTestId="main-red-button"
                  />
                  {state.stage === 1 && idleSeconds >= 5 && !isPetting && (
                    <span
                      data-testid="obedient-countdown-hint"
                      className="text-xs font-extrabold px-3 py-1 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 animate-bikar-pop tabular-nums"
                    >
                      صبر فوق‌العاده: {toPersianDigits(idleSeconds)} ثانیه...
                    </span>
                  )}
                </div>
              )}

              {/* Stage 3: Ping-Pong Physics (rAF bouncing off walls) */}
              {state.stage === 3 && (
                <>
                  <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 z-10 px-3 py-1 rounded-xl bg-amber-50/90 border border-amber-200 text-amber-900 text-xs font-black tabular-nums">
                    شکار توپ پینگ‌پنگ: {toPersianDigits(state.pingPongHits)} از ۲
                  </div>
                  <div
                    ref={pingPongElRef}
                    data-testid="ping-pong-wrapper"
                    className="absolute top-0 left-0 will-change-transform z-20"
                  >
                    <RedButton3D
                      label="بگیرم!"
                      size={pingPongBtnSize}
                      mood={mood}
                      lookTarget={lookTarget}
                      onClick={handlePingPongCatch}
                      {...petHandlers}
                      dataTestId="main-red-button"
                    />
                  </div>
                </>
              )}

              {/* Stage 4: Animated Multi-Ring SVG Blue & Orange Portals + Lightning Beam + Shockwave */}
              {state.stage === 4 && (
                <>
                  <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 z-20 px-3 py-1 rounded-xl bg-sky-50/95 border border-sky-200 text-sky-900 text-xs font-black tabular-nums">
                    پرش پورتال: {toPersianDigits(state.portalStep)} از ۳
                  </div>

                  {/* SVG Energy Lightning Beam connecting Blue -> Orange Portal during warp */}
                  {portalPhase === 'diving' && (
                    <svg
                      aria-hidden="true"
                      data-testid="portal-energy-beam"
                      className="pointer-events-none absolute inset-0 w-full h-full z-20 overflow-visible"
                    >
                      <defs>
                        <linearGradient id="portalBeamGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#38BDF8" />
                          <stop offset="50%" stopColor="#FFFFFF" />
                          <stop offset="100%" stopColor="#FB923C" />
                        </linearGradient>
                      </defs>
                      <polyline
                        points={buildLightningPoints(blueCenter, orangeCenter)}
                        fill="none"
                        stroke="url(#portalBeamGrad)"
                        strokeWidth="8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        opacity="0.45"
                        style={{ filter: 'blur(4px)' }}
                      />
                      <polyline
                        points={buildLightningPoints(blueCenter, orangeCenter)}
                        fill="none"
                        stroke="#FFFFFF"
                        strokeWidth="3.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}

                  {/* Expanding Orange Shockwave Ring on emergence */}
                  {portalShockwavePos && (
                    <div
                      aria-hidden="true"
                      data-testid="portal-shockwave"
                      style={{
                        left: `${portalShockwavePos.x}px`,
                        top: `${portalShockwavePos.y}px`,
                        width: portalOuterSize,
                        height: portalOuterSize,
                      }}
                      className="pointer-events-none absolute z-20 rounded-full border-[5px] border-amber-400 shadow-[0_0_24px_#F59E0B] animate-portal-shockwave"
                    />
                  )}

                  {/* Orange/Gold Exit Portal */}
                  <div
                    aria-hidden="true"
                    data-testid="orange-portal"
                    style={{
                      left: `${orangePortalPos.x}px`,
                      top: `${orangePortalPos.y}px`,
                      width: portalOuterSize,
                      height: portalOuterSize,
                    }}
                    className="pointer-events-none absolute flex items-center justify-center transition-all duration-300"
                  >
                    <PortalVortexSvg variant="orange" size={portalOuterSize} />
                    <span className="absolute -bottom-5 text-[11px] font-black text-orange-800 bg-orange-50/95 px-2.5 py-0.5 rounded-lg border border-orange-200 shadow-xs">
                      پورتال خروجی
                    </span>
                  </div>

                  {/* Blue/Cyan Entry Portal + Living Button */}
                  <div
                    data-testid="blue-portal"
                    style={{
                      left: `${bluePortalPos.x}px`,
                      top: `${bluePortalPos.y}px`,
                      width: portalOuterSize,
                      height: portalOuterSize,
                    }}
                    className="absolute flex items-center justify-center z-10 transition-all duration-300"
                  >
                    <PortalVortexSvg variant="blue" size={portalOuterSize} />
                    <div
                      className={`relative z-10 transition-all duration-300 spring-transition ${
                        portalPhase === 'diving'
                          ? 'scale-0 rotate-[360deg] opacity-0'
                          : portalPhase === 'emerging'
                          ? 'scale-110 opacity-100'
                          : 'scale-100 opacity-100'
                      }`}
                    >
                      <RedButton3D
                        label="پورتال!"
                        size={portalBtnSize}
                        mood={mood}
                        lookTarget={lookTarget}
                        onClick={handlePortalClick}
                        {...petHandlers}
                        dataTestId="main-red-button"
                      />
                    </div>
                  </div>
                </>
              )}

              {/* Stage 5: Zero-Hint Bulletproof Glass Protector & 4 Corner Metallic Screws */}
              {state.stage === 5 && (
                <div className="relative flex items-center justify-center p-9 sm:p-11">
                  <RedButton3D
                    label={allScrewsRemoved ? 'بی‌دفاعم!' : 'پشت شیشه‌ام!'}
                    size={196}
                    mood={mood}
                    lookTarget={lookTarget}
                    onClick={handlePrimaryClick}
                    {...(allScrewsRemoved ? petHandlers : {})}
                    dataTestId="main-red-button"
                  />

                  {/* Thick Translucent Bulletproof Glass Box (ZERO Hints!) */}
                  <div
                    data-testid="glass-protector"
                    onClick={handleGlassKnock}
                    className={`absolute inset-0 rounded-3xl border-[4px] border-sky-200/90 bg-gradient-to-br from-white/55 via-sky-100/25 to-slate-200/35 backdrop-blur-[2px] shadow-[0_14px_32px_rgba(14,165,233,0.18),inset_0_3px_12px_rgba(255,255,255,0.85),inset_0_-3px_10px_rgba(56,189,248,0.2)] transition-all duration-700 cursor-not-allowed ${
                      glassDropped
                        ? 'translate-y-[340px] rotate-12 opacity-0 pointer-events-none'
                        : 'translate-y-0 opacity-100'
                    }`}
                  >
                    {/* Diagonal glass light glare streaks */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-3xl overflow-hidden"
                    >
                      <div className="absolute -top-10 -left-8 w-20 h-[165%] rotate-[24deg] bg-white/45" />
                      <div className="absolute -top-10 left-16 w-6 h-[165%] rotate-[24deg] bg-white/25" />
                      <div className="absolute inset-2 rounded-2xl border border-white/45" />
                    </div>

                    {/* 4 Realistic Metallic Slotted Corner Screws (No Text Hints!) */}
                    {SCREW_POSITIONS.map((screw) => {
                      const removed = state.screwsRemoved[screw.id];
                      const spinning = spinningScrews[screw.id];
                      if (removed) return null;

                      return (
                        <button
                          key={screw.id}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleUnscrewBolt(screw.id);
                          }}
                          data-testid={`glass-screw-${screw.id}`}
                          aria-label={screw.label}
                          className={`absolute ${screw.posClass} w-11 h-11 rounded-full bg-gradient-to-br from-slate-100 via-slate-300 to-slate-500 border-2 border-slate-600 shadow-[0_3px_0_0_#334155,inset_0_2px_2px_rgba(255,255,255,0.85)] flex items-center justify-center cursor-pointer hover:scale-110 active:scale-95 transition-all duration-300 z-20 ${
                            spinning ? 'rotate-[360deg] scale-50 opacity-0' : ''
                          }`}
                        >
                          {/* Metallic slotted head */}
                          <span className="relative w-6 h-1.5 rounded-full bg-slate-700 shadow-inner -rotate-[22deg]" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Stage 6: Logic Wire Cut Puzzle (4 Horizontal Wires + Logic Note) */}
              {state.stage === 6 && (
                <div
                  data-testid="wire-cut-stage"
                  className={`w-full max-w-2xl flex flex-col gap-4 z-10 transition-all ${
                    wireZapFlash ? 'ring-4 ring-red-500/80 rounded-2xl' : ''
                  }`}
                >
                  {/* Top Row: Locked Button + Logic Riddle Note */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                    <div className="md:col-span-5 flex flex-col items-center justify-center rounded-2xl bg-slate-800/80 border-2 border-slate-700 p-4 relative">
                      <span className="inline-flex items-center gap-1 text-[11px] font-black text-amber-300 mb-2">
                        <Lock className="w-3.5 h-3.5" />
                        <span>محفظه قفل‌شده</span>
                      </span>
                      <div className="pointer-events-none opacity-90">
                        <RedButton3D
                          label="ببر ببینم!"
                          size={128}
                          mood={mood}
                          lookTarget={lookTarget}
                          onClick={() => undefined}
                          dataTestId="locked-wire-button"
                        />
                      </div>
                    </div>

                    {/* Crisp Persian Logic Note */}
                    <div
                      data-testid="wire-logic-note"
                      className="md:col-span-7 rounded-2xl bg-amber-50 border-2 border-amber-300 p-4 text-right text-[#111827] shadow-md"
                    >
                      <p className="text-sm sm:text-base font-black text-amber-950 mb-2">
                        برای باز کردن قفل، فقط سیم امن را ببر:
                      </p>
                      <ul className="space-y-1.5 text-xs sm:text-sm font-bold text-slate-800 leading-relaxed">
                        <li>• سیم هم‌رنگ خود دکمه را قطع نکن!</li>
                        <li>• سیمی که دقیقاً چسبیده به سیم قرمز است تله دارد!</li>
                        <li>• آخرین سیم پایینی به بمب وصل است!</li>
                      </ul>
                    </div>
                  </div>

                  {/* 4 Horizontal Colored Wires (Top to Bottom: Red, Blue, Green, Yellow) */}
                  <div className="rounded-2xl bg-slate-950/90 border-2 border-slate-700 p-3.5 sm:p-4 space-y-2.5">
                    {BOMB_WIRES.map((wire) => (
                      <button
                        key={wire.color}
                        type="button"
                        onClick={() => handleCutWire(wire.color)}
                        data-testid={`bomb-wire-${wire.color}`}
                        aria-label={`بریدن ${wire.label}`}
                        className="group w-full min-h-[48px] px-3 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700 hover:border-slate-400 flex items-center gap-3 transition-all cursor-pointer active:scale-[0.99]"
                      >
                        {/* Right terminal clamp */}
                        <span className="w-4 h-7 rounded-md bg-gradient-to-b from-slate-300 to-slate-600 border border-slate-500 shrink-0" />

                        {/* Colored insulated cable with glossy specular line */}
                        <span className="relative flex-1 h-4 rounded-full overflow-hidden shadow-inner">
                          <span
                            className="absolute inset-0 rounded-full transition-transform group-hover:scale-y-110"
                            style={{
                              backgroundColor: wire.hex,
                              boxShadow: `0 0 12px ${wire.glowHex}55`,
                            }}
                          />
                          <span
                            aria-hidden="true"
                            className="absolute top-[2px] inset-x-1 h-1 rounded-full bg-white/40"
                          />
                        </span>

                        {/* Wire label & scissor hover cue */}
                        <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-black text-slate-100 whitespace-nowrap shrink-0">
                          <span>{wire.label}</span>
                          <Scissors className="w-4 h-4 text-slate-400 group-hover:text-amber-300 transition-colors" />
                        </span>

                        {/* Left terminal clamp */}
                        <span className="w-4 h-7 rounded-md bg-gradient-to-b from-slate-300 to-slate-600 border border-slate-500 shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Stage 7: Spiderweb Glass Cracks + 1.2s Retro CRT TV Shutdown */}
              {state.stage === 7 && (
                <>
                  <RedButton3D
                    label={state.crackHits === 0 ? 'محکم بزن!' : 'می‌شکنه!'}
                    size={200}
                    mood={mood}
                    lookTarget={lookTarget}
                    onClick={handleCrackHit}
                    {...petHandlers}
                    dataTestId="main-red-button"
                  />

                  {state.crackHits >= 1 && (
                    <svg
                      viewBox="0 0 800 440"
                      aria-hidden="true"
                      data-testid="screen-cracks-svg"
                      className="pointer-events-none absolute inset-0 w-full h-full z-20"
                    >
                      <g
                        stroke="#1E293B"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        fill="none"
                        opacity="0.82"
                      >
                        <path d="M400 220 L310 140 L210 95 L90 40" />
                        <path d="M400 220 L480 130 L600 75 L730 30" />
                        <path d="M400 220 L330 300 L220 355 L110 415" />
                        <path d="M400 220 L495 295 L615 360 L740 420" />
                        <path d="M400 220 L250 225 L110 210" />
                        <path d="M400 220 L555 215 L710 230" />
                        <path d="M352 178 Q400 156 445 174 Q472 218 450 260 Q402 284 356 262 Q332 220 352 178 Z" />
                        {state.crackHits >= 2 && (
                          <>
                            <path d="M292 132 Q400 92 508 130 Q568 218 518 312 Q402 356 290 310 Q238 220 292 132 Z" />
                            <path d="M400 220 L410 75 L395 10" />
                            <path d="M400 220 L388 350 L405 432" />
                            <path d="M310 140 L290 45" />
                            <path d="M495 295 L530 415" />
                          </>
                        )}
                      </g>
                    </svg>
                  )}

                  {state.crtShuttingDown && (
                    <div
                      data-testid="crt-shutdown-overlay"
                      className="absolute inset-0 z-40 bg-black flex items-center justify-center"
                    >
                      <div className="w-full h-full bg-white animate-crt-off shadow-[0_0_45px_#FFFFFF]" />
                    </div>
                  )}
                </>
              )}

              {/* Stage 8: True 100% Pitch-Black Lights Out (90px Flashlight TOP Overlay, ZERO Glow) */}
              {state.stage === 8 && (
                <>
                  {/* Hidden Button UNDER the pitch-black flashlight mask (zero glow!) */}
                  <div
                    className="absolute z-10"
                    style={{
                      left: `${darkPos.x}px`,
                      top: `${darkPos.y}px`,
                    }}
                  >
                    <RedButton3D
                      label="اینجام"
                      size={darkBtnSize}
                      mood={mood}
                      lookTarget={lookTarget}
                      onClick={handleDarkButtonClick}
                      {...petHandlers}
                      ariaLabel="دکمه قرمز در تاریکی مطلق"
                      dataTestId="main-red-button"
                    />
                  </div>

                  {/* TOP #000000 Pitch-Black Mask with ONLY a 90px Transparent Flashlight Cutout */}
                  <div
                    aria-hidden="true"
                    data-testid="pitch-black-flashlight-mask"
                    className="pointer-events-none absolute inset-0 z-30"
                    style={{
                      background: `radial-gradient(circle 90px at ${pointerPos.x}px ${pointerPos.y}px, transparent 0%, rgba(0,0,0,0.92) 72%, #000000 100%)`,
                    }}
                  />
                </>
              )}

              {/* Stage 10: Safe Timing Lockpicking Ring (3 Pins) */}
              {state.stage === 10 && (
                <div
                  data-testid="safe-lock-stage"
                  className="relative flex flex-col items-center justify-center w-full gap-3 z-10"
                >
                  {/* 3 Lock Pin Status Indicators */}
                  <div className="flex items-center justify-center gap-2.5">
                    {[0, 1, 2].map((pinIdx) => {
                      const unlocked = pinIdx < state.lockPinsUnlocked;
                      return (
                        <div
                          key={pinIdx}
                          data-testid={`lock-pin-${pinIdx}`}
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl border text-xs font-black transition-all ${
                            unlocked
                              ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 shadow-[0_0_12px_rgba(52,211,153,0.35)]'
                              : 'bg-slate-800/90 border-slate-600 text-slate-400'
                          }`}
                        >
                          {unlocked ? (
                            <LockOpen className="w-3.5 h-3.5 text-emerald-300" />
                          ) : (
                            <Lock className="w-3.5 h-3.5 text-slate-400" />
                          )}
                          <span>پین {toPersianDigits(pinIdx + 1)}</span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Safe Dial SVG + Center Button */}
                  <div className="relative w-[290px] h-[290px] sm:w-[320px] sm:h-[320px] flex items-center justify-center">
                    <svg
                      viewBox="0 0 320 320"
                      aria-hidden="true"
                      data-testid="safe-lock-dial-svg"
                      className="pointer-events-none absolute inset-0 w-full h-full z-20"
                    >
                      {/* Outer metallic dial ring */}
                      <circle
                        cx="160"
                        cy="160"
                        r={lockRadius}
                        fill="none"
                        stroke={lockMissFlash ? '#EF4444' : '#334155'}
                        strokeWidth="22"
                      />
                      <circle
                        cx="160"
                        cy="160"
                        r={lockRadius}
                        fill="none"
                        stroke="#64748B"
                        strokeWidth="2"
                        strokeDasharray="4 10"
                        opacity="0.65"
                      />

                      {/* Emerald Green Target Zone Arc (42 deg) */}
                      <circle
                        cx="160"
                        cy="160"
                        r={lockRadius}
                        fill="none"
                        stroke="#10B981"
                        strokeWidth="22"
                        strokeLinecap="butt"
                        strokeDasharray={`${lockZoneLen.toFixed(1)} ${lockRestLen.toFixed(1)}`}
                        transform={`rotate(${lockArcStartDeg} 160 160)`}
                        style={{ filter: 'drop-shadow(0 0 10px rgba(16,185,129,0.85))' }}
                      />

                      {/* Fast Rotating Safe Needle */}
                      <g ref={lockNeedleRef} transform="rotate(210 160 160)">
                        <line
                          x1="160"
                          y1="50"
                          x2="160"
                          y2="16"
                          stroke="#FDE047"
                          strokeWidth="7"
                          strokeLinecap="round"
                          style={{ filter: 'drop-shadow(0 0 8px #FDE047)' }}
                        />
                        <polygon points="160,12 152,28 168,28" fill="#FFFFFF" />
                      </g>
                    </svg>

                    <div className="relative z-10">
                      <RedButton3D
                        label="باز کن!"
                        size={164}
                        mood={mood}
                        lookTarget={lookTarget}
                        onClick={handleSafeLockStrike}
                        dataTestId="main-red-button"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Stage 11: Harder 24-Button Subtle Odd-One-Out (Typo + Mischievous Eyebrow, ZERO Gold Dot!) */}
              {state.stage === 11 && (
                <div
                  data-testid="decoy-army-grid"
                  className="grid grid-cols-4 sm:grid-cols-6 gap-2 sm:gap-3 w-full max-w-2xl mx-auto place-items-center"
                >
                  {decoys.map((item) =>
                    item.popped ? (
                      <div
                        key={item.id}
                        style={{ width: decoyBtnSize, height: decoyBtnSize }}
                        className="rounded-2xl bg-red-50/85 border border-dashed border-red-200 flex items-center justify-center p-1 text-center animate-bikar-pop"
                      >
                        <span className="text-[10px] sm:text-[11px] font-extrabold text-red-700 leading-tight">
                          {item.taunt}
                        </span>
                      </div>
                    ) : (
                      <RedButton3D
                        key={item.id}
                        label={item.label}
                        size={decoyBtnSize}
                        showEyes={true}
                        mood={item.isReal ? 'mischievous' : 'calm'}
                        lookTarget={lookTarget}
                        dataRealButton={item.isReal}
                        dataTestId={item.isReal ? 'real-decoy-button' : `fake-decoy-${item.id}`}
                        ariaLabel={
                          item.isReal
                            ? item.label
                            : `دکمه قرمز شماره ${toPersianDigits(item.id + 1)}`
                        }
                        onClick={() => handleDecoyClick(item)}
                      />
                    )
                  )}
                </div>
              )}

              {/* Stage 12: Simon Light & Sound Memory Sequence (4 Colored Lamps) */}
              {state.stage === 12 && (
                <div
                  data-testid="simon-stage"
                  className="w-full max-w-lg flex flex-col items-center gap-5 z-10"
                >
                  {/* 4 Colored Simon Lamps */}
                  <div
                    className={`w-full rounded-3xl bg-slate-800/90 border-2 p-4 sm:p-5 transition-colors ${
                      simonErrorFlash ? 'border-red-500' : 'border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <div className="flex items-center gap-1.5">
                        {Array.from({ length: SIMON_SEQUENCE_LENGTH }, (_, idx) => (
                          <span
                            key={idx}
                            data-testid={`simon-progress-${idx}`}
                            className={`w-3.5 h-3.5 rounded-full border transition-all ${
                              idx < simonInputIndex
                                ? 'bg-emerald-400 border-emerald-200 shadow-[0_0_8px_#34D399]'
                                : 'bg-slate-700 border-slate-500'
                            }`}
                          />
                        ))}
                      </div>

                      <button
                        type="button"
                        disabled={isSimonPlaying}
                        onClick={() => playSimonPattern(simonSequence)}
                        data-testid="simon-replay-btn"
                        className="min-h-[36px] px-3 py-1 rounded-xl bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-slate-100 text-xs font-extrabold cursor-pointer transition-colors"
                      >
                        {isSimonPlaying ? 'در حال پخش...' : 'پخش دوباره الگو 🔊'}
                      </button>
                    </div>

                    <div className="grid grid-cols-4 gap-3">
                      {SIMON_LAMPS.map((lamp) => {
                        const isLit = activeSimonLamp === lamp.color;
                        return (
                          <button
                            key={lamp.color}
                            type="button"
                            disabled={isSimonPlaying}
                            onClick={() => handleSimonLampClick(lamp.color)}
                            data-testid={`simon-lamp-${lamp.color}`}
                            data-lit={isLit ? 'true' : 'false'}
                            aria-label={`چراغ ${lamp.label}`}
                            className={`h-20 sm:h-24 rounded-2xl border-2 flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer disabled:cursor-wait active:scale-95 ${
                              isLit ? `${lamp.litClass} scale-105` : lamp.baseClass
                            }`}
                          >
                            <span
                              className={`w-5 h-5 rounded-full transition-opacity ${
                                isLit ? 'bg-white opacity-95' : 'bg-white/25 opacity-60'
                              }`}
                            />
                            <span className="text-[11px] font-black text-white/90">
                              {lamp.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Locked Red Button waiting underneath */}
                  <div className="flex items-center gap-3 opacity-85 pointer-events-none">
                    <RedButton3D
                      label="قفل حافظه!"
                      size={112}
                      mood={mood}
                      lookTarget={lookTarget}
                      onClick={() => undefined}
                      dataTestId="simon-locked-button"
                    />
                  </div>
                </div>
              )}

              {/* Stage 13: Real Bargain (Ending 2 'wise' vs. Final Boss Fight) */}
              {state.stage === 13 && (
                <div className="flex flex-col items-center gap-6 w-full max-w-xl animate-bikar-pop">
                  <RedButton3D
                    label="صلح کنیم؟"
                    size={156}
                    mood={mood}
                    lookTarget={lookTarget}
                    onClick={() => {
                      playPop();
                      dispatch({ type: 'REGISTER_EXTRA_CLICK' });
                    }}
                    dataTestId="bargain-button-preview"
                  />

                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 sm:gap-5 w-full">
                    <button
                      type="button"
                      data-testid="bargain-accept-btn"
                      onClick={() => {
                        playFanfare();
                        dispatch({ type: 'BARGAIN_ACCEPT' });
                      }}
                      className="tactile-btn w-full sm:w-auto min-h-[54px] px-6 py-3.5 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-black text-sm sm:text-base cursor-pointer shadow-[0_5px_0_0_#0369A1]"
                    >
                      باشه تسلیم، به کارم می‌رسم 🧠
                    </button>

                    <button
                      type="button"
                      data-testid="bargain-fight-btn"
                      onClick={() => {
                        playPress();
                        dispatch({ type: 'BARGAIN_FIGHT' });
                      }}
                      className="tactile-btn w-full sm:w-auto min-h-[54px] px-7 py-3.5 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-black text-sm sm:text-base cursor-pointer shadow-[0_5px_0_0_#991B1B]"
                    >
                      نه، می‌خوام بجنگم! ⚔️
                    </button>
                  </div>
                </div>
              )}

              {/* Stage 14: Final Boss Fight — Rotating Arc Shield */}
              {state.stage === 14 && (
                <div
                  data-testid="boss-fight-stage"
                  className="relative flex flex-col items-center justify-center w-full"
                >
                  <div className="mb-1 flex flex-col items-center">
                    <span className="inline-flex items-center gap-1 text-[11px] font-black px-2.5 py-0.5 rounded-full bg-emerald-400/20 border border-emerald-400/60 text-emerald-300">
                      <Shield className="w-3 h-3" />
                      <span>وقتی شکاف باز اینجا رسید بزن!</span>
                    </span>
                    <div
                      aria-hidden="true"
                      className="w-0 h-0 border-l-[9px] border-l-transparent border-r-[9px] border-r-transparent border-t-[12px] border-t-emerald-400 mt-1 drop-shadow-[0_0_8px_#34D399]"
                    />
                  </div>

                  <div className="relative w-[300px] h-[300px] sm:w-[320px] sm:h-[320px] flex items-center justify-center">
                    <svg
                      viewBox="0 0 320 320"
                      aria-hidden="true"
                      data-testid="boss-shield-svg"
                      className="pointer-events-none absolute inset-0 w-full h-full z-20"
                    >
                      <circle
                        cx="160"
                        cy="160"
                        r={shieldRadius}
                        fill="none"
                        stroke="rgba(255,255,255,0.12)"
                        strokeWidth="6"
                        strokeDasharray="6 8"
                      />
                      <g ref={bossShieldRingRef} transform="rotate(180 160 160)">
                        <circle
                          cx="160"
                          cy="160"
                          r={shieldRadius}
                          fill="none"
                          stroke={bossShieldFlash ? '#FDE047' : '#38BDF8'}
                          strokeWidth="18"
                          strokeLinecap="round"
                          strokeDasharray={`${solidLength.toFixed(1)} ${gapLength.toFixed(1)}`}
                          transform={`rotate(${arcStartDeg} 160 160)`}
                          style={{
                            filter: bossShieldFlash
                              ? 'drop-shadow(0 0 14px #FDE047)'
                              : 'drop-shadow(0 0 10px rgba(56,189,248,0.75))',
                          }}
                        />
                        <circle
                          cx="160"
                          cy="160"
                          r={shieldRadius}
                          fill="none"
                          stroke="#E0F2FE"
                          strokeWidth="4"
                          strokeLinecap="round"
                          strokeDasharray={`${solidLength.toFixed(1)} ${gapLength.toFixed(1)}`}
                          transform={`rotate(${arcStartDeg} 160 160)`}
                          opacity="0.85"
                        />
                      </g>
                    </svg>

                    <div className="relative z-10">
                      <RedButton3D
                        variant="overheat"
                        label="بزن!"
                        size={176}
                        mood={mood}
                        heatLevel={4 - state.bossHp}
                        lookTarget={lookTarget}
                        onClick={handleBossStrike}
                        {...petHandlers}
                        dataTestId="boss-red-button"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Stage 15: Dramatic Ending Reaction Moment (Hacker / Petter / Destroyer) */}
              {state.stage === 15 && (
                <div
                  data-testid="ending-reaction-stage"
                  className="text-center animate-bikar-pop flex flex-col items-center gap-3.5"
                >
                  {state.ending === 'hacker' ? (
                    <>
                      <span className="text-5xl sm:text-6xl font-black text-violet-600 tabular-nums animate-bikar-shake">
                        ۹۹۹۹ 💻
                      </span>
                      <RedButton3D
                        label="هک شدم!!"
                        size={150}
                        mood="surprised"
                        lookTarget={lookTarget}
                        onClick={() => undefined}
                      />
                      <p className="text-xl sm:text-3xl font-black text-violet-700">
                        هی! تو بازی رو هک کردی!!
                      </p>
                      <p className="text-sm font-bold text-[#4B5563]">
                        در حال صدور گواهی رسمی «هکرِ شمارنده»...
                      </p>
                    </>
                  ) : state.ending === 'petter' ? (
                    <>
                      <div className="relative">
                        {FLOATING_HEARTS.map((heart) => (
                          <span
                            key={heart.id}
                            aria-hidden="true"
                            style={{
                              left: heart.left,
                              bottom: '60%',
                              animationDelay: heart.delay,
                            }}
                            className="pointer-events-none absolute text-2xl sm:text-3xl animate-heart-float z-20"
                          >
                            {heart.emoji}
                          </span>
                        ))}
                        <RedButton3D
                          label="آخیش 💖"
                          size={162}
                          mood="love"
                          lookTarget={lookTarget}
                          onClick={() => undefined}
                        />
                      </div>
                      <p className="text-xl sm:text-2xl font-black text-pink-600 max-w-md">
                        داری... نوازشم می‌کنی؟ تا حالا کسی باهام مهربون نبود!
                      </p>
                      <p className="text-sm font-bold text-[#4B5563]">
                        در حال صدور گواهی رسمی «صلح‌طلب مهربان»...
                      </p>
                    </>
                  ) : (
                    <>
                      <span className="text-6xl sm:text-8xl block">💥</span>
                      <p className="text-2xl sm:text-4xl font-black text-red-600">
                        بووووم! سپر پودر شد!
                      </p>
                      <p className="text-sm sm:text-base font-bold text-[#4B5563]">
                        در حال صدور گواهی رسمی «ویرانگر اعظم»...
                      </p>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
