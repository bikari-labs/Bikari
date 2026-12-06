export const RED_BUTTON_COMPLETED_KEY = 'bikar_red_button_completed';
export const RED_BUTTON_ENDINGS_KEY = 'bikari_red_button_endings_v2';

export type RedButtonEndingId =
  | 'obedient'
  | 'wise'
  | 'destroyer'
  | 'hacker'
  | 'petter';

export interface RedButtonEndingMeta {
  id: RedButtonEndingId;
  number: number;
  title: string;
  subtitle: string;
  emoji: string;
  stampText: string;
  /** Vague mysterious clue shown when locked (never spoils exact solution) */
  hint: string;
  accentBg: string;
  accentBorder: string;
  accentText: string;
}

export const RED_BUTTON_ENDINGS: readonly RedButtonEndingMeta[] = [
  {
    id: 'obedient',
    number: 1,
    title: 'انسان حرف‌گوش‌کن',
    subtitle: '۱۵ ثانیه کامل جلو وسوسه کلیک رو گرفتی و واقعاً به حرف دکمه گوش دادی!',
    emoji: '🧘',
    stampText: 'تایید شد: اعصابِ فولادی!',
    hint: 'گاهی بهترین حرکت در شروع، هیچ کاری نکردن و کمی صبر است...',
    accentBg: '#ECFDF5',
    accentBorder: '#34D399',
    accentText: '#065F46',
  },
  {
    id: 'wise',
    number: 2,
    title: 'عاقل‌ترین آدم سایت',
    subtitle: 'وسط جنگ با دکمه قرمز پیشنهاد صلح رو قبول کردی و برگشتی سر زندگیت!',
    emoji: '🧠',
    stampText: 'تایید شد: خردمندِ بیکاری!',
    hint: 'اگر دکمه بالاخره دست از جنگ برداشت و پیشنهادی داد، جدی بگیرش...',
    accentBg: '#EFF6FF',
    accentBorder: '#60A5FA',
    accentText: '#1E40AF',
  },
  {
    id: 'destroyer',
    number: 3,
    title: 'ویرانگر اعظم',
    subtitle: 'تمام معماها رو رد کردی، سپر باس‌فایت نهایی رو شکوندی و دکمه رو منفجر کردی!',
    emoji: '💥',
    stampText: 'تایید شد: فوق‌العاده لجباز!',
    hint: 'تا آخرین نبرد جلو برو و دفاع چرخان نهایی را در هم بشکن...',
    accentBg: '#FEF2F2',
    accentBorder: '#F87171',
    accentText: '#991B1B',
  },
  {
    id: 'hacker',
    number: 4,
    title: 'هکرِ شمارنده',
    subtitle: 'شمارنده کلیک‌های بالای صفحه رو تا مرز انفجار دستکاری کردی و سیستم رو هک کردی!',
    emoji: '💻',
    stampText: 'تایید شد: هکرِ بیکاری!',
    hint: 'آیا مطمئنی عددهای نوار بالای صفحه فقط برای تماشا هستن؟...',
    accentBg: '#F5F3FF',
    accentBorder: '#A78BFA',
    accentText: '#5B21B6',
  },
  {
    id: 'petter',
    number: 5,
    title: 'صلح‌طلب مهربان',
    subtitle: 'به جای کوبیدن روی دکمه قرمز، آروم نوازشش کردی و دلِ سنگی‌ش رو آب کردی!',
    emoji: '💖',
    stampText: 'تایید شد: دلِ مهربون!',
    hint: 'همیشه ضربه زدن راه حل نیست؛ شاید دکمه فقط کمی مهربونی و مکث می‌خواد...',
    accentBg: '#FDF2F8',
    accentBorder: '#F472B6',
    accentText: '#9D174D',
  },
] as const;

export const OBEDIENT_PATIENCE_SECONDS = 15;
export const BOSS_SHIELD_GAP_DEGREES = 108;
export const COUNTER_HACK_CLICKS_REQUIRED = 7;
export const PET_HOLD_DURATION_MS = 3000;
export const SAFE_LOCK_GREEN_ZONE_DEG = 42;
export const SIMON_SEQUENCE_LENGTH = 4;

export type WireColor = 'red' | 'blue' | 'green' | 'yellow';

export interface WireOption {
  color: WireColor;
  label: string;
  hex: string;
  glowHex: string;
  isSafe: boolean;
}

export const BOMB_WIRES: readonly WireOption[] = [
  { color: 'red', label: 'سیم ۱ — قرمز', hex: '#EF4444', glowHex: '#FCA5A5', isSafe: false },
  { color: 'blue', label: 'سیم ۲ — آبی', hex: '#3B82F6', glowHex: '#93C5FD', isSafe: false },
  { color: 'green', label: 'سیم ۳ — سبز', hex: '#22C55E', glowHex: '#86EFAC', isSafe: true },
  { color: 'yellow', label: 'سیم ۴ — زرد', hex: '#EAB308', glowHex: '#FEF08A', isSafe: false },
] as const;

export const SAFE_WIRE_COLOR: WireColor = 'green';

export type SimonColor = 'red' | 'blue' | 'green' | 'yellow';

export const SIMON_LAMPS: readonly {
  color: SimonColor;
  label: string;
  baseClass: string;
  litClass: string;
  pitch: number;
}[] = [
  {
    color: 'red',
    label: 'قرمز',
    baseClass: 'bg-red-900/70 border-red-700',
    litClass: 'bg-red-400 border-red-200 shadow-[0_0_26px_#F87171]',
    pitch: 0.9,
  },
  {
    color: 'blue',
    label: 'آبی',
    baseClass: 'bg-sky-900/70 border-sky-700',
    litClass: 'bg-sky-400 border-sky-200 shadow-[0_0_26px_#38BDF8]',
    pitch: 1.25,
  },
  {
    color: 'green',
    label: 'سبز',
    baseClass: 'bg-emerald-900/70 border-emerald-700',
    litClass: 'bg-emerald-400 border-emerald-200 shadow-[0_0_26px_#34D399]',
    pitch: 1.6,
  },
  {
    color: 'yellow',
    label: 'زرد',
    baseClass: 'bg-amber-900/70 border-amber-700',
    litClass: 'bg-amber-300 border-amber-100 shadow-[0_0_26px_#FDE047]',
    pitch: 1.95,
  },
] as const;

/**
 * Red Button 2.0 Extended 16-Stage Progression:
 *  1: Calm living start (15s 0-click -> Ending 1: obedient | 3s long press -> Ending 5: petter)
 *  2: Annoyed warning
 *  3: Ping-Pong physics (rAF wall bounces; 2 catches)
 *  4: Stunning Blue & Orange SVG Portals + Energy Beam + Shockwave (3 jumps)
 *  5: Bulletproof Glass Protector & 4 Corner Screws (ZERO hints!)
 *  6: Logic Wire Cut Puzzle (4 wires; only green is safe)
 *  7: Screen Spiderweb Cracks (2 hits) + 1.2s Retro CRT TV Power-Off
 *  8: True 100% Pitch-Black Lights Out (90px Flashlight, zero glow)
 *  9: Serious Zero-Hint Fake 404 (no bottom peek button, click red ۰)
 * 10: Safe Timing Lockpicking Ring (3 pins; miss closes 1 pin back!)
 * 11: 24-Button Subtle Odd-One-Out (no gold dot; typo + mischievous eyebrow)
 * 12: Simon Light & Sound Memory Sequence (4-step random pattern)
 * 13: Real Bargain (Accept -> Ending 2: wise | Fight -> Stage 14 Boss!)
 * 14: Final Boss Fight — Rotating Arc Shield (3 hits through open gap)
 * 15: Dramatic Boss Explosion & Confetti (or Special Ending Reaction Moment)
 * 16: Ending Certificate (displays X of 5 secret endings unlocked)
 */
export type RedButtonStage =
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6
  | 7
  | 8
  | 9
  | 10
  | 11
  | 12
  | 13
  | 14
  | 15
  | 16;

export type ButtonMood =
  | 'calm'
  | 'surprised'
  | 'annoyed'
  | 'sweating'
  | 'angry'
  | 'cool'
  | 'scared'
  | 'dizzy'
  | 'love'
  | 'rage'
  | 'sleeping'
  | 'mischievous';

export interface SafePoint {
  x: number;
  y: number;
}

export interface PingPongBody {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export interface DecoyItem {
  id: number;
  isReal: boolean;
  popped: boolean;
  label: string;
  taunt: string;
}

export const DECOY_TAUNTS = [
  'من نبودم!',
  'تقلبیه!',
  'دوباره بگرد!',
  'این پوچ بود!',
  'نزدیک بود!',
  'گول خوردی!',
  'سراب بود!',
  'دقت کن!',
] as const;

export const REAL_DECOY_TYPOS = ['کلیک نکم', 'کیلیک نکن'] as const;

/**
 * Steps a 2D ping-pong body inside [pad, width - size - pad] x [pad, height - size - pad],
 * reflecting velocity cleanly on wall contact.
 */
export function stepPingPongBody(
  body: PingPongBody,
  dtSec: number,
  arenaWidth: number,
  arenaHeight: number,
  buttonSize: number,
  padding = 14
): { body: PingPongBody; bounced: boolean } {
  const safeDt = Math.max(0, Math.min(0.05, dtSec));
  const minX = padding;
  const maxX = Math.max(minX, arenaWidth - buttonSize - padding);
  const minY = padding;
  const maxY = Math.max(minY, arenaHeight - buttonSize - padding);

  let nextX = body.x + body.vx * safeDt;
  let nextY = body.y + body.vy * safeDt;
  let nextVx = body.vx;
  let nextVy = body.vy;
  let bounced = false;

  if (nextX <= minX) {
    nextX = minX;
    nextVx = Math.abs(nextVx);
    bounced = true;
  } else if (nextX >= maxX) {
    nextX = maxX;
    nextVx = -Math.abs(nextVx);
    bounced = true;
  }

  if (nextY <= minY) {
    nextY = minY;
    nextVy = Math.abs(nextVy);
    bounced = true;
  } else if (nextY >= maxY) {
    nextY = maxY;
    nextVy = -Math.abs(nextVy);
    bounced = true;
  }

  return {
    body: { x: nextX, y: nextY, vx: nextVx, vy: nextVy },
    bounced,
  };
}

/**
 * Checks whether an angular value `angleDeg` falls within `zoneWidthDeg` centered at `targetDeg`
 * with wrap-around across 0°/360°. Used for both Boss Shield gap and Safe Lockpicking green zone.
 */
export function isAngleWithinArc(
  angleDeg: number,
  targetDeg: number,
  zoneWidthDeg: number
): boolean {
  const diff = ((((angleDeg - targetDeg) % 360) + 540) % 360) - 180;
  return Math.abs(diff) <= zoneWidthDeg / 2;
}

export function isBossShieldGapAligned(
  gapCenterDeg: number,
  gapWidthDeg = BOSS_SHIELD_GAP_DEGREES,
  targetDeg = 0
): boolean {
  return isAngleWithinArc(gapCenterDeg, targetDeg, gapWidthDeg);
}

export function computeSafeButtonPosition(
  arenaWidth: number,
  arenaHeight: number,
  buttonSize: number,
  previous?: SafePoint,
  padding = 16,
  rng: () => number = Math.random,
  minDistanceOverride?: number
): SafePoint {
  const safeW = Math.max(arenaWidth, buttonSize + padding * 2);
  const safeH = Math.max(arenaHeight, buttonSize + padding * 2);

  const minX = padding;
  const maxX = Math.max(minX, safeW - buttonSize - padding);
  const minY = padding;
  const maxY = Math.max(minY, safeH - buttonSize - padding);

  const spanX = maxX - minX;
  const spanY = maxY - minY;
  const minDistance =
    minDistanceOverride ?? Math.min(125, Math.hypot(spanX, spanY) * 0.44);

  let best: SafePoint = {
    x: minX + rng() * spanX,
    y: minY + rng() * spanY,
  };

  if (previous) {
    let bestDist = Math.hypot(
      best.x + buttonSize / 2 - previous.x,
      best.y + buttonSize / 2 - previous.y
    );
    for (let attempt = 0; attempt < 24; attempt++) {
      const candidate: SafePoint = {
        x: minX + rng() * spanX,
        y: minY + rng() * spanY,
      };
      const dist = Math.hypot(
        candidate.x + buttonSize / 2 - previous.x,
        candidate.y + buttonSize / 2 - previous.y
      );
      if (dist >= minDistance) {
        best = candidate;
        break;
      }
      if (dist > bestDist) {
        best = candidate;
        bestDist = dist;
      }
    }
  }

  return {
    x: Math.round(Math.max(minX, Math.min(maxX, best.x))),
    y: Math.round(Math.max(minY, Math.min(maxY, best.y))),
  };
}

/**
 * Generates 24 buttons (4×6 mobile, 6×4 desktop): 23 identical "کلیک نکن" decoys
 * and 1 subtle real button with a tiny typo ("کلیک نکم" or "کیلیک نکن").
 */
export function createDecoyArmy(rng: () => number = Math.random): DecoyItem[] {
  const realIndex = Math.floor(rng() * 24);
  const typoLabel = REAL_DECOY_TYPOS[Math.floor(rng() * REAL_DECOY_TYPOS.length)];
  return Array.from({ length: 24 }, (_, idx) => ({
    id: idx,
    isReal: idx === realIndex,
    popped: false,
    label: idx === realIndex ? typoLabel : 'کلیک نکن',
    taunt: DECOY_TAUNTS[idx % DECOY_TAUNTS.length],
  }));
}

export function generateSimonSequence(
  length = SIMON_SEQUENCE_LENGTH,
  rng: () => number = Math.random
): SimonColor[] {
  const colors: SimonColor[] = ['red', 'blue', 'green', 'yellow'];
  const seq: SimonColor[] = [];
  for (let i = 0; i < length; i++) {
    let next = colors[Math.floor(rng() * colors.length)];
    // Avoid 3 identical consecutive flashes for a fairer, livelier pattern
    if (i >= 2 && seq[i - 1] === next && seq[i - 2] === next) {
      next = colors[(colors.indexOf(next) + 1) % colors.length];
    }
    seq.push(next);
  }
  return seq;
}

export interface RedButtonState {
  stage: RedButtonStage;
  totalClicks: number;
  pingPongHits: number; // 0..2 in stage 3
  portalStep: number; // 0..3 in stage 4
  screwsRemoved: boolean[]; // 4 corner screws in stage 5
  wireWrongCount: number; // wrong wire cuts in stage 6
  crackHits: number; // 0..2 in stage 7
  crtShuttingDown: boolean; // stage 7 CRT 1.2s blackout
  lockPinsUnlocked: number; // 0..3 in stage 10
  lockMissCount: number; // missed timing strikes in stage 10
  bossHp: number; // 3..0 in stage 14
  bossBlockedCount: number; // feedback when hitting boss shield
  ending: RedButtonEndingId | null;
}

export function createInitialRedButtonState(): RedButtonState {
  return {
    stage: 1,
    totalClicks: 0,
    pingPongHits: 0,
    portalStep: 0,
    screwsRemoved: [false, false, false, false],
    wireWrongCount: 0,
    crackHits: 0,
    crtShuttingDown: false,
    lockPinsUnlocked: 0,
    lockMissCount: 0,
    bossHp: 3,
    bossBlockedCount: 0,
    ending: null,
  };
}

export type RedButtonAction =
  | { type: 'PRIMARY_CLICK' }
  | { type: 'REGISTER_EXTRA_CLICK' }
  | { type: 'TRIGGER_OBEDIENT_ENDING' }
  | { type: 'TRIGGER_HACKER_ENDING' }
  | { type: 'TRIGGER_PETTER_ENDING' }
  | { type: 'PING_PONG_CATCH' }
  | { type: 'PORTAL_CATCH' }
  | { type: 'UNSCREW_BOLT'; index: number }
  | { type: 'CUT_WIRE'; color: WireColor }
  | { type: 'CRACK_HIT' }
  | { type: 'CRT_RECOVER' }
  | { type: 'ESCAPE_404' }
  | { type: 'LOCK_PIN_HIT' }
  | { type: 'LOCK_PIN_MISS' }
  | { type: 'DECOY_REAL_CLICK' }
  | { type: 'SIMON_COMPLETE' }
  | { type: 'BARGAIN_ACCEPT' }
  | { type: 'BARGAIN_FIGHT' }
  | { type: 'BOSS_HIT_SUCCESS' }
  | { type: 'BOSS_HIT_BLOCKED' }
  | { type: 'EXPLOSION_DONE' }
  | { type: 'RESET' };

export function reduceRedButtonState(
  state: RedButtonState,
  action: RedButtonAction
): RedButtonState {
  switch (action.type) {
    case 'RESET':
      return createInitialRedButtonState();

    case 'REGISTER_EXTRA_CLICK':
      return { ...state, totalClicks: state.totalClicks + 1 };

    case 'TRIGGER_OBEDIENT_ENDING':
      if (state.stage !== 1 || state.totalClicks !== 0) return state;
      return {
        ...state,
        stage: 16,
        ending: 'obedient',
      };

    case 'TRIGGER_HACKER_ENDING':
      if (state.stage >= 15) return state;
      return {
        ...state,
        totalClicks: 9999,
        stage: 15,
        ending: 'hacker',
      };

    case 'TRIGGER_PETTER_ENDING':
      if (state.stage >= 15) return state;
      return {
        ...state,
        stage: 15,
        ending: 'petter',
      };

    case 'PRIMARY_CLICK': {
      const nextClicks = state.totalClicks + 1;
      if (state.stage === 1) {
        return { ...state, totalClicks: nextClicks, stage: 2 };
      }
      if (state.stage === 2) {
        return { ...state, totalClicks: nextClicks, stage: 3, pingPongHits: 0 };
      }
      if (state.stage === 5) {
        const allRemoved = state.screwsRemoved.every(Boolean);
        if (!allRemoved) {
          return { ...state, totalClicks: nextClicks };
        }
        return { ...state, totalClicks: nextClicks, stage: 6, wireWrongCount: 0 };
      }
      if (state.stage === 8) {
        return { ...state, totalClicks: nextClicks, stage: 9 };
      }
      return { ...state, totalClicks: nextClicks };
    }

    case 'PING_PONG_CATCH': {
      if (state.stage !== 3) return state;
      const nextHits = state.pingPongHits + 1;
      if (nextHits >= 2) {
        return {
          ...state,
          totalClicks: state.totalClicks + 1,
          pingPongHits: 2,
          stage: 4,
          portalStep: 0,
        };
      }
      return {
        ...state,
        totalClicks: state.totalClicks + 1,
        pingPongHits: nextHits,
      };
    }

    case 'PORTAL_CATCH': {
      if (state.stage !== 4) return state;
      const nextStep = state.portalStep + 1;
      if (nextStep >= 3) {
        return {
          ...state,
          totalClicks: state.totalClicks + 1,
          portalStep: 3,
          stage: 5,
          screwsRemoved: [false, false, false, false],
        };
      }
      return {
        ...state,
        totalClicks: state.totalClicks + 1,
        portalStep: nextStep,
      };
    }

    case 'UNSCREW_BOLT': {
      if (state.stage !== 5) return state;
      if (action.index < 0 || action.index > 3) return state;
      if (state.screwsRemoved[action.index]) return state;
      const nextScrews = state.screwsRemoved.map((v, i) =>
        i === action.index ? true : v
      );
      return {
        ...state,
        totalClicks: state.totalClicks + 1,
        screwsRemoved: nextScrews,
      };
    }

    case 'CUT_WIRE': {
      if (state.stage !== 6) return state;
      if (action.color === SAFE_WIRE_COLOR) {
        return {
          ...state,
          totalClicks: state.totalClicks + 1,
          stage: 7,
          crackHits: 0,
          crtShuttingDown: false,
        };
      }
      return {
        ...state,
        totalClicks: state.totalClicks + 1,
        wireWrongCount: state.wireWrongCount + 1,
      };
    }

    case 'CRACK_HIT': {
      if (state.stage !== 7 || state.crtShuttingDown) return state;
      const nextHits = state.crackHits + 1;
      if (nextHits >= 2) {
        return {
          ...state,
          totalClicks: state.totalClicks + 1,
          crackHits: 2,
          crtShuttingDown: true,
        };
      }
      return {
        ...state,
        totalClicks: state.totalClicks + 1,
        crackHits: nextHits,
      };
    }

    case 'CRT_RECOVER': {
      if (state.stage !== 7 || !state.crtShuttingDown) return state;
      return {
        ...state,
        stage: 8,
        crtShuttingDown: false,
      };
    }

    case 'ESCAPE_404': {
      if (state.stage !== 9) return state;
      return {
        ...state,
        totalClicks: state.totalClicks + 1,
        stage: 10,
        lockPinsUnlocked: 0,
        lockMissCount: 0,
      };
    }

    case 'LOCK_PIN_HIT': {
      if (state.stage !== 10) return state;
      const nextPins = state.lockPinsUnlocked + 1;
      if (nextPins >= 3) {
        return {
          ...state,
          totalClicks: state.totalClicks + 1,
          lockPinsUnlocked: 3,
          stage: 11,
        };
      }
      return {
        ...state,
        totalClicks: state.totalClicks + 1,
        lockPinsUnlocked: nextPins,
      };
    }

    case 'LOCK_PIN_MISS': {
      if (state.stage !== 10) return state;
      return {
        ...state,
        totalClicks: state.totalClicks + 1,
        lockPinsUnlocked: Math.max(0, state.lockPinsUnlocked - 1),
        lockMissCount: state.lockMissCount + 1,
      };
    }

    case 'DECOY_REAL_CLICK': {
      if (state.stage !== 11) return state;
      return {
        ...state,
        totalClicks: state.totalClicks + 1,
        stage: 12,
      };
    }

    case 'SIMON_COMPLETE': {
      if (state.stage !== 12) return state;
      return {
        ...state,
        totalClicks: state.totalClicks + 1,
        stage: 13,
      };
    }

    case 'BARGAIN_ACCEPT': {
      if (state.stage !== 13) return state;
      return {
        ...state,
        totalClicks: state.totalClicks + 1,
        stage: 16,
        ending: 'wise',
      };
    }

    case 'BARGAIN_FIGHT': {
      if (state.stage !== 13) return state;
      return {
        ...state,
        totalClicks: state.totalClicks + 1,
        stage: 14,
        bossHp: 3,
        bossBlockedCount: 0,
      };
    }

    case 'BOSS_HIT_BLOCKED': {
      if (state.stage !== 14) return state;
      return {
        ...state,
        totalClicks: state.totalClicks + 1,
        bossBlockedCount: state.bossBlockedCount + 1,
      };
    }

    case 'BOSS_HIT_SUCCESS': {
      if (state.stage !== 14) return state;
      const nextHp = Math.max(0, state.bossHp - 1);
      if (nextHp === 0) {
        return {
          ...state,
          totalClicks: state.totalClicks + 1,
          bossHp: 0,
          stage: 15,
          ending: 'destroyer',
        };
      }
      return {
        ...state,
        totalClicks: state.totalClicks + 1,
        bossHp: nextHp,
      };
    }

    case 'EXPLOSION_DONE': {
      if (state.stage !== 15) return state;
      return {
        ...state,
        stage: 16,
        ending: state.ending ?? 'destroyer',
      };
    }

    default:
      return state;
  }
}

export function getStageMood(
  state: RedButtonState,
  idleSeconds = 0,
  isPetting = false
): ButtonMood {
  if (isPetting) return 'love';
  switch (state.stage) {
    case 1:
      if (idleSeconds >= 10) return 'sweating';
      if (idleSeconds >= 5) return 'surprised';
      if (idleSeconds >= 2) return 'sleeping';
      return 'calm';
    case 2:
      return 'annoyed';
    case 3:
      return state.pingPongHits === 0 ? 'cool' : 'sweating';
    case 4:
      if (state.portalStep >= 2) return 'dizzy';
      return state.portalStep === 1 ? 'scared' : 'cool';
    case 5:
      return state.screwsRemoved.every(Boolean) ? 'scared' : 'cool';
    case 6:
      return state.wireWrongCount > 0 ? 'cool' : 'annoyed';
    case 7:
      return state.crackHits === 0 ? 'angry' : 'surprised';
    case 8:
      return 'scared';
    case 9:
      return 'cool';
    case 10:
      return state.lockPinsUnlocked >= 2 ? 'sweating' : 'cool';
    case 11:
      return 'calm';
    case 12:
      return 'annoyed';
    case 13:
      return 'sweating';
    case 14:
      return state.bossHp <= 2 ? 'rage' : 'angry';
    case 15:
      if (state.ending === 'hacker') return 'surprised';
      if (state.ending === 'petter') return 'love';
      return 'dizzy';
    case 16:
      if (state.ending === 'destroyer') return 'dizzy';
      if (state.ending === 'petter') return 'love';
      return 'sleeping';
  }
}

export function getStagePrompt(state: RedButtonState, idleSeconds = 0): string {
  switch (state.stage) {
    case 1:
      if (idleSeconds >= 10) {
        return 'الان ۱۰ ثانیه‌ست دستت نلرزیده؟! نه... نکنه واقعاً آدم حرف‌گوش‌کنی هستی؟!';
      }
      if (idleSeconds >= 5) {
        return 'عه... هنوز کلیک نکردی؟! تا حالا کسی این‌قدر به حرفم گوش نداده بود...';
      }
      return 'یک دکمه قرمز کاملاً زنده! لطفاً تحت هیچ شرایطی روش کلیک نکن.';
    case 2:
      return 'آخ! دیدی چشماش چپ شد؟ فارسی نوشتم «کلیک نکن» — یه بار دیگه بزنی فرار می‌کنم!';
    case 3:
      return state.pingPongHits === 0
        ? 'گرفتی چی شد؟ رفتم رو حالت توپ پینگ‌پنگ! اگه می‌تونی ۲ بار وسط حرکت شکارم کن!'
        : 'شانسی گرفتی! سرعتو بردم بالا، یه بار دیگه تو هوا بگیرم!';
    case 4:
      if (state.portalStep === 0) {
        return 'اینجا دیگه علم وارد می‌شه! پورتال آبی و نارنجی باز کردم — هرچی بزنی می‌پرم تو پورتال!';
      }
      if (state.portalStep === 1) {
        return 'بوووم! از پورتال نارنجی شلیک شدم بیرون! هنوز سرت گیج نرفته؟';
      }
      return 'وای پورتال‌ها دارن جرقه می‌زنن و سرم گیج رفت... فقط یه بار دیگه نزن!';
    case 5: {
      const allRemoved = state.screwsRemoved.every(Boolean);
      if (allRemoved) {
        return 'شیشه افتاد!! نه، الان دیگه کاملاً بی‌دفاعم... لطفاً نزن!';
      }
      return 'دیگه دستت بهش نمی‌رسه؛ زیر شیشه ضدگلوله‌ست 😎';
    }
    case 6:
      return state.wireWrongCount > 0
        ? 'جرقه زد! اون سیم تله داشت! متن یادداشت رو دوباره با دقت بخون!'
        : 'دکمه رفت داخل محفظه بمب! یادداشت منطقی رو بخون و فقط سیم امن رو قطع کن.';
    case 7:
      if (state.crtShuttingDown) {
        return 'سیستم در حال خاموشی اضطراری...';
      }
      return state.crackHits === 0
        ? 'خیلی خب! این‌قدر محکم می‌زنی؟ بزن ببینم صفحه رو می‌شکونی یا نه!'
        : 'یا خدا!! شیشه صفحه ترک برداشت! یه ضربه دیگه بزنی تلویزیون سایت می‌سوزه!';
    case 8:
      return 'برق سایت کاملاً قطع شد! تو این تاریکی مطلق فقط با نور چراغ‌قوه شاید پیدام کنی...';
    case 9:
      return 'دکمه قرمز از دست شما قهر کرد و برای همیشه این صفحه را ترک نمود.';
    case 10:
      if (state.lockMissCount > 0 && state.lockPinsUnlocked === 0) {
        return 'تق! اشتباه زدی و قفل برگشت! صبر کن عقربه دقیقاً بیفته رو بخش سبز!';
      }
      return state.lockPinsUnlocked === 0
        ? 'رفتم توی گاوصندوق! ۳ تا پین قفل رو فقط وقتی عقربه روی بخش سبزه باز کن.'
        : `ایول! ${3 - state.lockPinsUnlocked} پین دیگه مونده — سرعت عقربه رفت بالا!`;
    case 11:
      return 'بین این ۲۴ تا دکمه، فقط یکیشون واقعی و مشکوکه! خوب چشماتو باز کن.';
    case 12:
      return 'قفل حافظه فعال شد! ترتیب روشن شدن ۴ چراغ رو دقیق به خاطر بسپار و تکرار کن.';
    case 13:
      return 'صبر کن رفیق! بیا یه معامله واقعی کنیم: می‌تونی همین الان عاقلانه تسلیم شی و برگردی به کارت، یا بری تو باس‌فایت نهایی!';
    case 14:
      if (state.bossHp === 3) {
        return state.bossBlockedCount > 0
          ? 'کلنگ! خورد به سپرم! صبر کن شکاف بازِ سپر برسه بالای نشونه‌گیر، بعد بزن!'
          : 'باس‌فایت نهایی! سپر دفاعی فعاله — فقط وقتی شکاف باز بالا قرار گرفت ۳ ضربه بزن!';
      }
      if (state.bossHp === 2) {
        return 'آخ! سپرم ترک برداشت! سرعتشو بردم بالا — ۲ ضربه دیگه مونده!';
      }
      return 'فقط ۱ جون برام مونده! سپر داره می‌لرزه... بزن تمومش کن!';
    case 15:
      if (state.ending === 'hacker') {
        return 'هی! تو بازی رو هک کردی!! شمارنده ترکید!! 💻💥';
      }
      if (state.ending === 'petter') {
        return 'داری... نوازشم می‌کنی؟ تا حالا کسی باهام مهربون نبود! 💖';
      }
      return 'بووووم! سپر منفجر شد و دکمه قرمز به تاریخ پیوست!';
    case 16:
      return 'گواهی رسمی پایان مخفی شما صادر شد!';
  }
}

export function getEndingMeta(endingId: RedButtonEndingId): RedButtonEndingMeta {
  return (
    RED_BUTTON_ENDINGS.find((e) => e.id === endingId) ?? RED_BUTTON_ENDINGS[2]
  );
}

export function loadDiscoveredRedEndings(): RedButtonEndingId[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(RED_BUTTON_ENDINGS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid = new Set<string>(RED_BUTTON_ENDINGS.map((e) => e.id));
    const unique: RedButtonEndingId[] = [];
    for (const item of parsed) {
      if (
        typeof item === 'string' &&
        valid.has(item) &&
        !unique.includes(item as RedButtonEndingId)
      ) {
        unique.push(item as RedButtonEndingId);
      }
    }
    return unique;
  } catch {
    return [];
  }
}

export function unlockRedButtonEnding(
  endingId: RedButtonEndingId
): RedButtonEndingId[] {
  const current = loadDiscoveredRedEndings();
  const next = current.includes(endingId) ? current : [...current, endingId];
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(RED_BUTTON_ENDINGS_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  }
  return next;
}

export function isRedButtonCompleted(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(RED_BUTTON_COMPLETED_KEY) === 'true';
  } catch {
    return false;
  }
}

export function markRedButtonCompleted(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(RED_BUTTON_COMPLETED_KEY, 'true');
  } catch {
    // Ignore storage errors
  }
}
