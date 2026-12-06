export const FIND_CROWD_COMPLETED_KEY = 'bikari_find_crowd_completed';

export const TARGET_HIT_RADIUS = 30;
export const WRONG_CLICK_PENALTY_SEC = 3;

export type CrowdThemeId =
  | 'alley-cats'
  | 'hat-faces'
  | 'office-tea'
  | 'rush-hour'
  | 'night-patrol'
  | 'twin-trap'
  | 'rocket-chaos'
  | 'crowd-ocean';

export type MovementMode = 'bounce' | 'lanes' | 'chaos' | 'wave';

export interface CrowdLevelConfig {
  id: CrowdThemeId;
  stageNumber: number;
  title: string;
  wantedTitle: string;
  wantedBadge: string;
  wantedHint: string;
  entityCount: number;
  timeLimitSec: number;
  minSpeed: number;
  maxSpeed: number;
  baseRadius: number;
  movementMode: MovementMode;
  isFlashlight: boolean;
  bgColor: string;
  bgAccent: string;
  isDarkArena: boolean;
}

export const FIND_CROWD_LEVELS: readonly CrowdLevelConfig[] = [
  {
    id: 'alley-cats',
    stageNumber: 1,
    title: 'گربه‌های کوچه',
    wantedTitle: 'گربه با عینک آفتابی مشکی',
    wantedBadge: 'عینک آفتابی مشکی براق',
    wantedHint: 'گربه‌های حیاط دم تکون می‌دن و هیچ‌کدوم عینک ندارن — فقط یکی عینک دودی زده!',
    entityCount: 25,
    timeLimitSec: 20,
    minSpeed: 42,
    maxSpeed: 68,
    baseRadius: 22,
    movementMode: 'bounce',
    isFlashlight: false,
    bgColor: '#FEF3C7',
    bgAccent: '#FDE68A',
    isDarkArena: false,
  },
  {
    id: 'hat-faces',
    stageNumber: 2,
    title: 'کله‌گردهای کلاه‌دار',
    wantedTitle: 'صورتک با کلاه بیسبال قرمزِ برعکس',
    wantedBadge: 'کلاه قرمزِ برعکس 🧢',
    wantedHint: 'بین کلاه‌های شاپو، بافتنی و کلاه جلو، فقط هدف کلاه قرمزش رو برعکس گذاشته!',
    entityCount: 45,
    timeLimitSec: 20,
    minSpeed: 60,
    maxSpeed: 94,
    baseRadius: 20,
    movementMode: 'bounce',
    isFlashlight: false,
    bgColor: '#F1F5F9',
    bgAccent: '#E2E8F0',
    isDarkArena: false,
  },
  {
    id: 'office-tea',
    stageNumber: 3,
    title: 'چایی‌خورهای اداره',
    wantedTitle: 'استکان چای با برش لیمو زرد',
    wantedBadge: 'برش لیمو زرد روی استکان 🍋',
    wantedHint: 'بعضی استکان‌ها قاشق یا برگ نعناع دارن — اونی که برش لیمو زرد داره رو بگیر!',
    entityCount: 65,
    timeLimitSec: 20,
    minSpeed: 68,
    maxSpeed: 108,
    baseRadius: 19,
    movementMode: 'bounce',
    isFlashlight: false,
    bgColor: '#FAF0E6',
    bgAccent: '#EEDCC8',
    isDarkArena: false,
  },
  {
    id: 'rush-hour',
    stageNumber: 4,
    title: 'ساعت شلوغی تقاطع',
    wantedTitle: 'تاکسی زرد با تابلو قرمز سقفی',
    wantedBadge: 'تابلو تاکسی قرمز درخشان 🚕',
    wantedHint: 'توی چهارراه شلوغ، بین ماشین‌های زرد و نارنجی دنبال چراغ تاکسی قرمز روی سقف بگرد!',
    entityCount: 80,
    timeLimitSec: 22,
    minSpeed: 88,
    maxSpeed: 132,
    baseRadius: 19,
    movementMode: 'lanes',
    isFlashlight: false,
    bgColor: '#1E293B',
    bgAccent: '#334155',
    isDarkArena: true,
  },
  {
    id: 'night-patrol',
    stageNumber: 5,
    title: 'گشت شبانه ربات‌ها (چراغ‌قوه)',
    wantedTitle: 'ربات با دو چشم سبز نئونی',
    wantedBadge: 'دو چشم سبز نئونی درخشان 🟢',
    wantedHint: 'چراغ‌قوه رو روی مدار شبانه بچرخون و رباتِ چشم‌سبز نئونی رو پیدا کن!',
    entityCount: 90,
    timeLimitSec: 24,
    minSpeed: 58,
    maxSpeed: 92,
    baseRadius: 19,
    movementMode: 'bounce',
    isFlashlight: true,
    bgColor: '#060D1A',
    bgAccent: '#0F2942',
    isDarkArena: true,
  },
  {
    id: 'twin-trap',
    stageNumber: 6,
    title: 'تله دوقلوها',
    wantedTitle: 'آدمک با عینک مربعی و پاپیون قرمز راه‌راه',
    wantedBadge: 'عینک مربعی + پاپیون قرمز راه‌راه 🎀',
    wantedHint: 'گول دوقلوهای عینک‌گرد یا پاپیون‌آبی رو نخور! هم عینک مربعی ضخیم و هم پاپیون قرمز راه‌راه لازمه!',
    entityCount: 110,
    timeLimitSec: 22,
    minSpeed: 74,
    maxSpeed: 116,
    baseRadius: 18,
    movementMode: 'bounce',
    isFlashlight: false,
    bgColor: '#F5F3FF',
    bgAccent: '#E9D5FF',
    isDarkArena: false,
  },
  {
    id: 'rocket-chaos',
    stageNumber: 7,
    title: 'شتاب فضایی',
    wantedTitle: 'موشک فضایی با شعله آبی پلاسمایی',
    wantedBadge: 'شعله آبی پلاسمایی 🚀',
    wantedHint: 'همه موشک‌ها شعله نارنجی-زرد دارن — فقط موشک هدف با شعله آبی پلاسمایی پرواز می‌کنه!',
    entityCount: 130,
    timeLimitSec: 22,
    minSpeed: 128,
    maxSpeed: 188,
    baseRadius: 17,
    movementMode: 'chaos',
    isFlashlight: false,
    bgColor: '#0B1026',
    bgAccent: '#1E1B4B',
    isDarkArena: true,
  },
  {
    id: 'crowd-ocean',
    stageNumber: 8,
    title: 'اقیانوس جشن و شلوغی (غول آخر!)',
    wantedTitle: 'صورتک سلطنتی با تاج طلایی نگین‌دار',
    wantedBadge: 'تاج طلایی سه‌شاخه نگین‌دار 👑',
    wantedHint: '۱۶۰ کاراکترِ جشنواره‌ای با کلاه و سبیل و عینک! فقط تاج طلایی سه‌شاخه نگین‌دار هدفه!',
    entityCount: 160,
    timeLimitSec: 25,
    minSpeed: 76,
    maxSpeed: 122,
    baseRadius: 16,
    movementMode: 'wave',
    isFlashlight: false,
    bgColor: '#F5F3FF',
    bgAccent: '#E0E7FF',
    isDarkArena: false,
  },
] as const;

export interface CrowdEntity {
  id: number;
  theme: CrowdThemeId;
  isTarget: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  angle: number;
  spinSpeed: number;
  variant: number;
  primaryColor: string;
  secondaryColor: string;
  wavePhase: number;
  waveAmp: number;
  jinkTimer: number;
}

export interface StageRecord {
  stageIndex: number;
  found: boolean;
  timeTakenSec: number;
  remainingSec: number;
  score: number;
  wrongClicks: number;
}

export interface CrowdClickEvaluation {
  hitTarget: boolean;
  distanceToTarget: number;
  penaltySec: number;
}

export interface EagleEyeRank {
  grade: 'S' | 'A' | 'B' | 'C';
  title: string;
  subtitle: string;
  stampText: string;
  accentColor: string;
}

export interface CrowdGameSummary {
  totalScore: number;
  foundCount: number;
  totalStages: number;
  avgSpeedSec: number;
  accuracyPct: number;
  totalWrongClicks: number;
  rank: EagleEyeRank;
}

const CAT_COLORS = ['#F59E0B', '#94A3B8', '#FDBA74', '#F8FAFC', '#D97706', '#CBD5E1'];
const HAT_COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#EF4444'];
const FACE_TONES = ['#FDE68A', '#FED7AA', '#FECACA', '#E9D5FF', '#BFDBFE', '#BBF7D0'];
const HAIR_COLORS = ['#1E293B', '#78350F', '#B45309', '#475569', '#92400E'];
const CAR_COLORS = ['#FACC15', '#FB923C', '#F59E0B', '#FDE047', '#F97316', '#E2E8F0', '#38BDF8', '#EF4444'];
const ROBOT_BODIES = ['#64748B', '#475569', '#94A3B8', '#334155', '#6366F1'];
const ROBOT_DECOY_EYES = ['#EF4444', '#F59E0B', '#38BDF8', '#F8FAFC', '#F472B6'];
const ROCKET_BODIES = ['#F8FAFC', '#E2E8F0', '#CBD5E1', '#FDE68A', '#BAE6FD'];

export function spawnCrowdForLevel(
  level: CrowdLevelConfig,
  arenaWidth: number,
  arenaHeight: number,
  rng: () => number = Math.random
): CrowdEntity[] {
  const safeW = Math.max(240, arenaWidth);
  const safeH = Math.max(220, arenaHeight);
  const pad = Math.max(28, level.baseRadius + 10);

  const entities: CrowdEntity[] = [];

  for (let i = 0; i < level.entityCount; i++) {
    const isTarget = i === level.entityCount - 1;
    const radius = level.baseRadius;
    const x = isTarget
      ? pad + 24 + rng() * Math.max(10, safeW - (pad + 24) * 2)
      : pad + rng() * Math.max(10, safeW - pad * 2);
    const y = isTarget
      ? pad + 24 + rng() * Math.max(10, safeH - (pad + 24) * 2)
      : pad + rng() * Math.max(10, safeH - pad * 2);

    const speed = level.minSpeed + rng() * (level.maxSpeed - level.minSpeed);
    let vx = 0;
    let vy = 0;
    let angle = 0;

    if (level.movementMode === 'lanes') {
      const horizontal = rng() > 0.45;
      const dir = rng() > 0.5 ? 1 : -1;
      if (horizontal) {
        vx = speed * dir;
        vy = 0;
        angle = dir > 0 ? 0 : Math.PI;
      } else {
        vx = 0;
        vy = speed * dir;
        angle = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      }
    } else {
      const heading = rng() * Math.PI * 2;
      vx = Math.cos(heading) * speed;
      vy = Math.sin(heading) * speed;
      angle = level.id === 'rocket-chaos' ? heading : (rng() - 0.5) * 0.4;
    }

    let primaryColor = '#F59E0B';
    let secondaryColor = '#1E293B';
    let variant = Math.floor(rng() * 8);

    switch (level.id) {
      case 'alley-cats':
        primaryColor = isTarget ? '#F59E0B' : CAT_COLORS[i % CAT_COLORS.length];
        secondaryColor = '#FFF7ED';
        // variant 3 = calico/cow spotted coat when primary is cream/white
        variant = isTarget ? 0 : i % 6;
        break;
      case 'hat-faces':
        primaryColor = FACE_TONES[i % FACE_TONES.length];
        secondaryColor = isTarget ? '#DC2626' : HAT_COLORS[i % HAT_COLORS.length];
        variant = isTarget ? 99 : i % 6;
        break;
      case 'office-tea':
        primaryColor = '#B45309';
        secondaryColor = '#FDE047';
        variant = isTarget ? 99 : i % 6;
        break;
      case 'rush-hour':
        primaryColor = isTarget ? '#FACC15' : CAR_COLORS[i % CAR_COLORS.length];
        secondaryColor = isTarget ? '#EF4444' : variant % 3 === 0 ? '#FEF08A' : '#FFFFFF';
        break;
      case 'night-patrol':
        primaryColor = ROBOT_BODIES[i % ROBOT_BODIES.length];
        secondaryColor = isTarget ? '#22C55E' : ROBOT_DECOY_EYES[i % ROBOT_DECOY_EYES.length];
        break;
      case 'twin-trap':
        primaryColor = FACE_TONES[i % 3];
        // Decoy variants: 0..3 round glasses (no bow), 4 round glasses + red bow, 5 square glasses + blue bow
        variant = isTarget ? 99 : i % 6;
        secondaryColor = isTarget ? '#DC2626' : '#2563EB';
        break;
      case 'rocket-chaos':
        primaryColor = ROCKET_BODIES[i % ROCKET_BODIES.length];
        secondaryColor = isTarget ? '#38BDF8' : '#F97316';
        break;
      case 'crowd-ocean':
        primaryColor = FACE_TONES[i % FACE_TONES.length];
        secondaryColor = HAT_COLORS[i % HAT_COLORS.length];
        variant = isTarget ? 99 : i % 8;
        break;
    }

    entities.push({
      id: i,
      theme: level.id,
      isTarget,
      x,
      y,
      vx,
      vy,
      radius,
      angle,
      spinSpeed:
        level.id === 'office-tea'
          ? (rng() > 0.5 ? 1 : -1) * (0.45 + rng() * 0.75)
          : 0,
      variant,
      primaryColor,
      secondaryColor,
      wavePhase: rng() * Math.PI * 2,
      waveAmp: 22 + rng() * 34,
      jinkTimer: 0.7 + rng() * 1.4,
    });
  }

  // Place target in the upper-middle draw layer (~88% index) so it blends naturally
  // while NEVER being unfairly buried beneath 10+ overlapping decoys.
  const target = entities.pop();
  if (target) {
    const insertIdx = Math.max(0, Math.min(entities.length, Math.floor(entities.length * 0.88)));
    entities.splice(insertIdx, 0, target);
  }

  return entities;
}

export function stepCrowdEntities(
  entities: CrowdEntity[],
  level: CrowdLevelConfig,
  dtSec: number,
  timeSec: number,
  arenaWidth: number,
  arenaHeight: number,
  rng: () => number = Math.random
): void {
  const safeDt = Math.max(0, Math.min(0.05, dtSec));
  const pad = level.baseRadius + 6;
  const maxX = Math.max(pad, arenaWidth - pad);
  const maxY = Math.max(pad, arenaHeight - pad);

  for (let i = 0; i < entities.length; i++) {
    const e = entities[i];

    if (level.movementMode === 'chaos') {
      e.jinkTimer -= safeDt;
      if (e.jinkTimer <= 0) {
        e.jinkTimer = 0.75 + rng() * 1.35;
        const speed = Math.hypot(e.vx, e.vy) || level.minSpeed;
        const deltaAngle = (rng() - 0.5) * 2.1;
        const nextHeading = Math.atan2(e.vy, e.vx) + deltaAngle;
        e.vx = Math.cos(nextHeading) * speed;
        e.vy = Math.sin(nextHeading) * speed;
      }
    }

    let dx = e.vx * safeDt;
    let dy = e.vy * safeDt;

    if (level.movementMode === 'wave') {
      const speed = Math.hypot(e.vx, e.vy) || 1;
      const perpX = -e.vy / speed;
      const perpY = e.vx / speed;
      const waveOffset = Math.cos(timeSec * 3.1 + e.wavePhase) * e.waveAmp * safeDt;
      dx += perpX * waveOffset;
      dy += perpY * waveOffset;
    }

    e.x += dx;
    e.y += dy;

    if (e.x < pad) {
      e.x = pad;
      e.vx = Math.abs(e.vx);
    } else if (e.x > maxX) {
      e.x = maxX;
      e.vx = -Math.abs(e.vx);
    }

    if (e.y < pad) {
      e.y = pad;
      e.vy = Math.abs(e.vy);
    } else if (e.y > maxY) {
      e.y = maxY;
      e.vy = -Math.abs(e.vy);
    }

    if (level.id === 'office-tea') {
      e.angle += e.spinSpeed * safeDt;
    } else if (level.id === 'rush-hour' || level.id === 'rocket-chaos') {
      e.angle = Math.atan2(e.vy, e.vx);
    }
  }
}

/**
 * Evaluates a logical canvas click/tap against the crowd.
 * Prioritizes the target within a generous mobile-friendly hitbox (default 30px)
 * so adjacent decoys never steal an accurate tap.
 */
export function evaluateCrowdClick(
  clickX: number,
  clickY: number,
  entities: readonly CrowdEntity[],
  hitRadius = TARGET_HIT_RADIUS
): CrowdClickEvaluation {
  const target = entities.find((e) => e.isTarget);
  if (!target) {
    return {
      hitTarget: false,
      distanceToTarget: Number.POSITIVE_INFINITY,
      penaltySec: WRONG_CLICK_PENALTY_SEC,
    };
  }

  const dist = Math.hypot(clickX - target.x, clickY - target.y);
  if (dist <= hitRadius) {
    return {
      hitTarget: true,
      distanceToTarget: dist,
      penaltySec: 0,
    };
  }

  return {
    hitTarget: false,
    distanceToTarget: dist,
    penaltySec: WRONG_CLICK_PENALTY_SEC,
  };
}

export function computeStageScore(stageIndex: number, remainingSec: number): number {
  const basePoints = 200 + stageIndex * 50;
  const speedBonus = Math.max(0, Math.round(remainingSec * 25));
  return basePoints + speedBonus;
}

export function getEagleEyeRank(
  foundCount: number,
  avgSpeedSec: number,
  accuracyPct: number
): EagleEyeRank {
  if (foundCount === FIND_CROWD_LEVELS.length && avgSpeedSec <= 8.5 && accuracyPct >= 65) {
    return {
      grade: 'S',
      title: 'عقابِ تیزبین 🦅',
      subtitle: 'هیچ جزئیاتی از چشمان رادارگونه‌ات پنهان نمی‌مونه — رکوردشکن واقعی!',
      stampText: 'تایید شد: دیدِ فرابشری!',
      accentColor: '#4F46E5',
    };
  }
  if (foundCount >= 7) {
    return {
      grade: 'A',
      title: 'چشم لیزری ⚡',
      subtitle: 'وسط شلوغ‌ترین اقیانوس‌ها هم هدف رو با سرعت برق شکار کردی!',
      stampText: 'تایید شد: کارآگاه ارشد!',
      accentColor: '#059669',
    };
  }
  if (foundCount >= 5) {
    return {
      grade: 'B',
      title: 'شکارچی جزئیات 🔍',
      subtitle: 'دقت خوبی داری، فقط توی شلوغی‌های آخر کمی چشمات سرگیجه گرفت!',
      stampText: 'تایید شد: تیزبینِ خوش‌ذوق!',
      accentColor: '#D97706',
    };
  }
  return {
    grade: 'C',
    title: 'شاید یه عینک بد نباشه 🤓!',
    subtitle: 'شلوغیِ جمعیت کمی غافلگیرت کرد؛ یه دور دیگه بازی کن و انتقام بگیر!',
    stampText: 'تایید شد: نیازمند ذره‌بین!',
    accentColor: '#DC2626',
  };
}

export function computeCrowdSummary(records: readonly StageRecord[]): CrowdGameSummary {
  const totalStages = FIND_CROWD_LEVELS.length;
  const foundRecords = records.filter((r) => r.found);
  const foundCount = foundRecords.length;
  const totalScore = records.reduce((acc, r) => acc + r.score, 0);
  const totalWrongClicks = records.reduce((acc, r) => acc + r.wrongClicks, 0);
  const totalClicks = foundCount + totalWrongClicks;
  const accuracyPct = totalClicks > 0 ? Math.round((foundCount / totalClicks) * 100) : 0;

  const avgSpeedSec =
    foundCount > 0
      ? Number(
          (
            foundRecords.reduce((acc, r) => acc + r.timeTakenSec, 0) / foundCount
          ).toFixed(1)
        )
      : 0;

  const rank = getEagleEyeRank(foundCount, avgSpeedSec, accuracyPct);

  return {
    totalScore,
    foundCount,
    totalStages,
    avgSpeedSec,
    accuracyPct,
    totalWrongClicks,
    rank,
  };
}

export function isFindCrowdCompleted(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(FIND_CROWD_COMPLETED_KEY) === 'true';
  } catch {
    return false;
  }
}

export function markFindCrowdCompleted(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(FIND_CROWD_COMPLETED_KEY, 'true');
  } catch {
    // Ignore storage quota errors
  }
}

/* ==========================================================================
 * Illustrated Cartoon Vector Canvas 2D Renderers (Bold Ink + Shading + Motion)
 * Shared identically between Wanted Poster Canvas & Main 60fps Arena Canvas
 * ========================================================================== */

function drawRoundedPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawGroundShadow(
  ctx: CanvasRenderingContext2D,
  rx: number,
  ry: number,
  offsetY = 16,
  alpha = 0.2
) {
  ctx.fillStyle = `rgba(15, 23, 42, ${alpha})`;
  ctx.beginPath();
  ctx.ellipse(0, offsetY, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawCrowdEntity(
  ctx: CanvasRenderingContext2D,
  entity: CrowdEntity,
  timeSec: number,
  scaleOverride = 1
): void {
  ctx.save();
  const isArenaAnimated = entity.waveAmp > 0;
  const bounceY =
    isArenaAnimated && entity.theme !== 'rush-hour' && entity.theme !== 'rocket-chaos'
      ? Math.sin(timeSec * 5.2 + entity.wavePhase) * 1.4
      : 0;
  const wobbleAngle =
    isArenaAnimated &&
    entity.theme !== 'rush-hour' &&
    entity.theme !== 'rocket-chaos' &&
    entity.theme !== 'office-tea'
      ? Math.sin(timeSec * 3.4 + entity.wavePhase) * 0.055
      : 0;

  ctx.translate(entity.x, entity.y + bounceY);
  const scale = (entity.radius / 20) * scaleOverride;
  ctx.scale(scale, scale);

  switch (entity.theme) {
    case 'alley-cats':
      ctx.rotate(wobbleAngle);
      drawCatVector(ctx, entity, timeSec);
      break;
    case 'hat-faces':
      ctx.rotate(wobbleAngle);
      drawHatFaceVector(ctx, entity);
      break;
    case 'office-tea':
      ctx.rotate(entity.angle);
      drawTeaCupVector(ctx, entity, timeSec);
      break;
    case 'rush-hour':
      ctx.rotate(entity.angle);
      drawCarVector(ctx, entity);
      break;
    case 'night-patrol':
      ctx.rotate(wobbleAngle);
      drawRobotVector(ctx, entity, timeSec);
      break;
    case 'twin-trap':
      ctx.rotate(wobbleAngle);
      drawTwinVector(ctx, entity);
      break;
    case 'rocket-chaos':
      ctx.rotate(entity.angle);
      drawRocketVector(ctx, entity, timeSec);
      break;
    case 'crowd-ocean':
      ctx.rotate(wobbleAngle);
      drawOceanFaceVector(ctx, entity, timeSec);
      break;
  }

  ctx.restore();
}

/** Stage 1: Cute Plump Street Cats with Wagging Tail — Target wears glossy BLACK SUNGLASSES */
function drawCatVector(ctx: CanvasRenderingContext2D, e: CrowdEntity, timeSec: number) {
  drawGroundShadow(ctx, 16.5, 5.2, 18.5, 0.18);

  // Curved wagging tail tucked behind right side
  const tailWag = Math.sin(timeSec * 5.6 + e.wavePhase) * 3.2;
  ctx.save();
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 6.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(10, 12);
  ctx.quadraticCurveTo(21, 12 + tailWag * 0.4, 20, 2 + tailWag);
  ctx.stroke();
  ctx.strokeStyle = e.primaryColor;
  ctx.lineWidth = 3.2;
  ctx.stroke();
  ctx.restore();

  // Chubby tucked little paws/body base
  ctx.fillStyle = e.primaryColor;
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(0, 13.5, 11.5, 6.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Left & Right pointy ears
  ctx.fillStyle = e.primaryColor;
  ctx.beginPath();
  ctx.moveTo(-14, -5);
  ctx.lineTo(-17.5, -21);
  ctx.lineTo(-4, -13.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(14, -5);
  ctx.lineTo(17.5, -21);
  ctx.lineTo(4, -13.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner pink ears
  ctx.fillStyle = '#FDA4AF';
  ctx.beginPath();
  ctx.moveTo(-12.5, -8.5);
  ctx.lineTo(-14.6, -17);
  ctx.lineTo(-6.8, -12.5);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(12.5, -8.5);
  ctx.lineTo(14.6, -17);
  ctx.lineTo(6.8, -12.5);
  ctx.closePath();
  ctx.fill();

  // Round plump cat head with subtle highlight & lower shade
  ctx.fillStyle = e.primaryColor;
  ctx.beginPath();
  ctx.ellipse(0, 0.5, 16.8, 14.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Bottom warm chin shading
  ctx.fillStyle = 'rgba(15, 23, 42, 0.1)';
  ctx.beginPath();
  ctx.arc(0, 1.5, 14.5, 0.18 * Math.PI, 0.82 * Math.PI);
  ctx.fill();

  // Calico / cow spots on decoys (variants 3 & 4)
  if (!e.isTarget && (e.variant === 3 || e.variant === 4)) {
    ctx.fillStyle = e.primaryColor === '#F8FAFC' ? '#334155' : '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(-9, -6.5, 5.2, 4.2, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(8.5, 4.5, 4.2, 3.4, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Re-stroke head cleanly
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(0, 0.5, 16.8, 14.5, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Tabby forehead stripes
  ctx.strokeStyle = 'rgba(30, 41, 59, 0.3)';
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -12.5);
  ctx.lineTo(0, -7.8);
  ctx.moveTo(-4.8, -11.5);
  ctx.lineTo(-3.8, -7.8);
  ctx.moveTo(4.8, -11.5);
  ctx.lineTo(3.8, -7.8);
  ctx.stroke();

  // Soft cream muzzle pad
  ctx.fillStyle = '#FFF7ED';
  ctx.beginPath();
  ctx.ellipse(-3.2, 5.5, 4.3, 3.2, 0, 0, Math.PI * 2);
  ctx.ellipse(3.2, 5.5, 4.3, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Delicate whiskers
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-10.5, 3);
  ctx.lineTo(-21, 0.5);
  ctx.moveTo(-10.5, 6);
  ctx.lineTo(-20.5, 7.2);
  ctx.moveTo(10.5, 3);
  ctx.lineTo(21, 0.5);
  ctx.moveTo(10.5, 6);
  ctx.lineTo(20.5, 7.2);
  ctx.stroke();

  // Pink nose & :3 mouth
  ctx.fillStyle = '#FB7185';
  ctx.beginPath();
  ctx.moveTo(-2.8, 2.8);
  ctx.lineTo(2.8, 2.8);
  ctx.lineTo(0, 6);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(-2.5, 6.8, 2.4, 0, Math.PI * 0.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(2.5, 6.8, 2.4, Math.PI * 0.15, Math.PI);
  ctx.stroke();

  if (e.isTarget) {
    // Cool Glossy Black Sunglasses with Crisp White Reflection
    ctx.fillStyle = '#0F172A';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 1.6;
    drawRoundedPath(ctx, -14.8, -6.8, 13, 8.8, 2.8);
    ctx.fill();
    ctx.stroke();
    drawRoundedPath(ctx, 1.8, -6.8, 13, 8.8, 2.8);
    ctx.fill();
    ctx.stroke();
    // Bridge & temples
    ctx.beginPath();
    ctx.moveTo(-1.8, -3.5);
    ctx.lineTo(1.8, -3.5);
    ctx.moveTo(-16.5, -3.5);
    ctx.lineTo(-14.8, -3.5);
    ctx.moveTo(14.8, -3.5);
    ctx.lineTo(16.5, -3.5);
    ctx.stroke();
    // Glossy diagonal white reflections
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-11.5, -0.4);
    ctx.lineTo(-6.2, -4.8);
    ctx.moveTo(5.2, -0.4);
    ctx.lineTo(10.5, -4.8);
    ctx.stroke();
  } else {
    // Cute normal eyes with twin catchlights
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(-6, -2.5, 2.7, 0, Math.PI * 2);
    ctx.arc(6, -2.5, 2.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-5.1, -3.4, 1.0, 0, Math.PI * 2);
    ctx.arc(6.9, -3.4, 1.0, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Stage 2: Expressive Metro Round Faces with Diverse Hats — Target wears a RED BACKWARDS CAP */
function drawHatFaceVector(ctx: CanvasRenderingContext2D, e: CrowdEntity) {
  drawGroundShadow(ctx, 14.5, 4.8, 19, 0.18);

  const hairColor = HAIR_COLORS[e.variant % HAIR_COLORS.length];

  // Subtle side hair tufts peeking below hat line
  ctx.fillStyle = hairColor;
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(-13.5, -1, 3.6, 0, Math.PI * 2);
  ctx.arc(13.5, -1, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Face circle with shaded cheek curve
  ctx.fillStyle = e.primaryColor;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 3.5, 14.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.08)';
  ctx.beginPath();
  ctx.arc(0, 3.5, 14.5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.fill();
  ctx.stroke();

  // Rosy cheeks
  ctx.fillStyle = 'rgba(244, 114, 182, 0.45)';
  ctx.beginPath();
  ctx.ellipse(-8, 6.2, 3, 1.9, 0, 0, Math.PI * 2);
  ctx.ellipse(8, 6.2, 3, 1.9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Expressive eyes & smile
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.arc(-5, 2.5, 2.2, 0, Math.PI * 2);
  ctx.arc(5, 2.5, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(-4.3, 1.8, 0.8, 0, Math.PI * 2);
  ctx.arc(5.7, 1.8, 0.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 1.7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, 7, 4.4, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  if (e.isTarget) {
    // RED BACKWARDS CAP: shaded dome + crisp right-facing visor + white snapback arch!
    ctx.fillStyle = '#DC2626';
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 2.1;

    // Backwards visor sticking clearly RIGHT
    drawRoundedPath(ctx, 8.5, -9, 14.5, 5.4, 2.6);
    ctx.fill();
    ctx.stroke();

    // Red dome
    ctx.beginPath();
    ctx.arc(0, -4.5, 13.8, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Highlight arc on dome
    ctx.strokeStyle = 'rgba(254, 202, 202, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-2, -5.5, 9.5, Math.PI * 1.15, Math.PI * 1.65);
    ctx.stroke();

    // Signature white snapback arch cutout on forehead!
    ctx.fillStyle = '#FEF2F2';
    ctx.strokeStyle = '#991B1B';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, -4.5, 4.6, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (e.variant % 3 === 0) {
    // Knitted Beanie with ribbed cuff & pom-pom
    ctx.fillStyle = e.secondaryColor;
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -5.5, 13.2, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Ribbed cuff
    drawRoundedPath(ctx, -14, -7.5, 28, 4.6, 2);
    ctx.fill();
    ctx.stroke();
    // Pom-pom
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(0, -20.5, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (e.variant % 3 === 1) {
    // Classic Fedora (شاپو) with brim & dark band
    ctx.fillStyle = e.secondaryColor;
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 2;
    // Hat crown
    drawRoundedPath(ctx, -10.5, -18, 21, 13, 4);
    ctx.fill();
    ctx.stroke();
    // Ribbon band
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(-10, -8.5, 20, 3);
    // Wide brim
    ctx.fillStyle = e.secondaryColor;
    drawRoundedPath(ctx, -17.5, -6.5, 35, 4.5, 2.2);
    ctx.fill();
    ctx.stroke();
  } else {
    // Forward Baseball Cap (brim pointing LEFT, never backwards red!)
    ctx.fillStyle = e.secondaryColor;
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 2;
    drawRoundedPath(ctx, -22, -9, 14, 5.2, 2.5);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, -4.5, 13.8, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}

/** Stage 3: Rotating Persian Estekan Tea Glass — Target has a bright YELLOW LEMON SLICE */
function drawTeaCupVector(ctx: CanvasRenderingContext2D, e: CrowdEntity, timeSec: number) {
  drawGroundShadow(ctx, 15, 4.8, 17, 0.16);

  // Subtle Rising White Steam Wisps above the tea glass
  const steamOffset = (timeSec * 1.8 + e.wavePhase) % 1;
  ctx.save();
  ctx.strokeStyle = `rgba(255, 255, 255, ${(0.58 * (1 - steamOffset * 0.6)).toFixed(2)})`;
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -15 - steamOffset * 4);
  ctx.quadraticCurveTo(-7, -19 - steamOffset * 4, -3, -23 - steamOffset * 5);
  ctx.moveTo(4, -14 - steamOffset * 3);
  ctx.quadraticCurveTo(7, -18 - steamOffset * 3, 3, -22 - steamOffset * 4);
  ctx.stroke();
  ctx.restore();

  // Crisp White Porcelain Saucer
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(0, 14.5, 15, 4.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.ellipse(0, 14.3, 10.5, 2.6, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Slim-waisted Estekan glass silhouette
  ctx.beginPath();
  ctx.moveTo(-11, -12.5);
  ctx.quadraticCurveTo(-7.2, -0.5, -10.5, 12.8);
  ctx.quadraticCurveTo(0, 15.8, 10.5, 12.8);
  ctx.quadraticCurveTo(7.2, -0.5, 11, -12.5);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.fill();

  // Decoy silver teaspoon tucked inside some glasses
  if (!e.isTarget && e.variant % 3 === 0) {
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-2, 10);
    ctx.lineTo(-9.5, -18.5);
    ctx.stroke();
    ctx.fillStyle = '#CBD5E1';
    ctx.beginPath();
    ctx.arc(-9.8, -19, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rich ruby-gold Persian tea fill
  ctx.beginPath();
  ctx.moveTo(-9.2, -5.2);
  ctx.quadraticCurveTo(-6.6, 1, -9.2, 11.6);
  ctx.quadraticCurveTo(0, 14.2, 9.2, 11.6);
  ctx.quadraticCurveTo(6.6, 1, 9.2, -5.2);
  ctx.closePath();
  const teaGrad = ctx.createLinearGradient(0, -6, 0, 14);
  teaGrad.addColorStop(0, '#F59E0B');
  teaGrad.addColorStop(0.35, '#DC2626');
  teaGrad.addColorStop(1, '#7C2D12');
  ctx.fillStyle = teaGrad;
  ctx.fill();

  // Fresh green mint leaf on some decoy cups
  if (!e.isTarget && e.variant % 3 === 1) {
    ctx.save();
    ctx.translate(-5.5, -9);
    ctx.rotate(-0.45);
    ctx.fillStyle = '#16A34A';
    ctx.strokeStyle = '#14532D';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 4.8, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // TARGET ONLY: Crisp Yellow Lemon Slice with citrus wedge texture!
  if (e.isTarget) {
    ctx.save();
    ctx.translate(5, -7.5);
    ctx.rotate(-0.32);
    ctx.fillStyle = '#FACC15';
    ctx.strokeStyle = '#A16207';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.arc(0, 0, 8.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FEF9C3';
    ctx.beginPath();
    ctx.arc(0, 0, 6.4, 0, Math.PI * 2);
    ctx.fill();
    // 6 golden citrus segment wedges
    ctx.fillStyle = '#FDE047';
    for (let s = 0; s < 6; s++) {
      const a0 = (Math.PI * 2 * s) / 6 + 0.1;
      const a1 = a0 + Math.PI / 3 - 0.2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 5.4, a0, a1);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // Estekan bold cartoon outline & top rim
  ctx.beginPath();
  ctx.moveTo(-11, -12.5);
  ctx.quadraticCurveTo(-7.2, -0.5, -10.5, 12.8);
  ctx.quadraticCurveTo(0, 15.8, 10.5, 12.8);
  ctx.quadraticCurveTo(7.2, -0.5, 11, -12.5);
  ctx.closePath();
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(0, -12.5, 11, 3.1, 0, 0, Math.PI * 2);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Glass specular highlight streak
  ctx.strokeStyle = 'rgba(255,255,255,0.82)';
  ctx.lineWidth = 1.9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-5.5, -6.5);
  ctx.lineTo(-5.2, 8);
  ctx.stroke();
}

/** Stage 4: Detailed Top-Down Intersection Cars — Target is YELLOW TAXI with GLOWING RED ROOF SIGN */
function drawCarVector(ctx: CanvasRenderingContext2D, e: CrowdEntity) {
  // Ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
  drawRoundedPath(ctx, -18, -9.5, 38, 22, 7);
  ctx.fill();

  // Subtle headlight beam cones
  ctx.fillStyle = 'rgba(254, 249, 195, 0.16)';
  ctx.beginPath();
  ctx.moveTo(18, -8);
  ctx.lineTo(31, -13);
  ctx.lineTo(31, 13);
  ctx.lineTo(18, 8);
  ctx.closePath();
  ctx.fill();

  // 4 tires
  ctx.fillStyle = '#090D16';
  drawRoundedPath(ctx, -14, -13.5, 8.5, 3.6, 1.5);
  ctx.fill();
  drawRoundedPath(ctx, 5.5, -13.5, 8.5, 3.6, 1.5);
  ctx.fill();
  drawRoundedPath(ctx, -14, 9.9, 8.5, 3.6, 1.5);
  ctx.fill();
  drawRoundedPath(ctx, 5.5, 9.9, 8.5, 3.6, 1.5);
  ctx.fill();

  // Car body shell
  ctx.fillStyle = e.primaryColor;
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 2;
  drawRoundedPath(ctx, -19, -11, 38, 22, 7);
  ctx.fill();
  ctx.stroke();

  // Glossy hood highlight strip
  ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
  drawRoundedPath(ctx, 9, -7, 7, 14, 3);
  ctx.fill();

  // Front windshield with crisp blue sky reflection
  ctx.fillStyle = '#0F172A';
  drawRoundedPath(ctx, 3.5, -8.4, 8, 16.8, 2.6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.68)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(9.5, -5.5);
  ctx.lineTo(5.5, 1.5);
  ctx.stroke();

  // Rear window
  ctx.fillStyle = '#0F172A';
  drawRoundedPath(ctx, -14, -7.8, 5.8, 15.6, 2);
  ctx.fill();

  // Front bright headlights & rear red taillights
  ctx.fillStyle = '#FEF9C3';
  ctx.fillRect(16.2, -8.8, 2.8, 4.4);
  ctx.fillRect(16.2, 4.4, 2.8, 4.4);

  ctx.fillStyle = '#EF4444';
  ctx.fillRect(-19, -8.5, 2.4, 4.2);
  ctx.fillRect(-19, 4.3, 2.4, 4.2);

  if (e.isTarget) {
    // Yellow Taxi checker strip + glowing RED roof taxi sign!
    ctx.fillStyle = '#111827';
    ctx.fillRect(12.2, -7.2, 2.2, 3.2);
    ctx.fillRect(12.2, -1.2, 2.2, 2.8);
    ctx.fillRect(12.2, 4.4, 2.2, 3.2);

    ctx.save();
    ctx.shadowColor = '#EF4444';
    ctx.shadowBlur = 9;
    ctx.fillStyle = '#EF4444';
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.6;
    drawRoundedPath(ctx, -6.5, -5.8, 8.2, 11.6, 2.8);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (e.variant % 4 === 0 && (e.primaryColor === '#FACC15' || e.primaryColor === '#FDE047')) {
    // Decoy yellow car with plain cream luggage rack (no red taxi sign)
    ctx.fillStyle = '#FEF9C3';
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 1.2;
    drawRoundedPath(ctx, -6, -4.5, 7, 9, 2);
    ctx.fill();
    ctx.stroke();
  }
}

/** Stage 5: Night Patrol Robots — Target has GLOWING NEON EMERALD GREEN EYES */
function drawRobotVector(ctx: CanvasRenderingContext2D, e: CrowdEntity, timeSec: number) {
  // Subtle vibrating/blinking antenna
  const antTilt = Math.sin(timeSec * 8 + e.wavePhase) * 1.4;
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -13);
  ctx.lineTo(antTilt, -21.5);
  ctx.stroke();

  const blinkAlpha = 0.65 + 0.35 * Math.sin(timeSec * 7 + e.wavePhase);
  ctx.save();
  ctx.globalAlpha = blinkAlpha;
  ctx.fillStyle = e.isTarget ? '#4ADE80' : e.secondaryColor;
  ctx.beginPath();
  ctx.arc(antTilt, -22.5, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Metallic ears / bolts
  ctx.fillStyle = '#94A3B8';
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 1.5;
  drawRoundedPath(ctx, -18.5, -4, 4.2, 8, 1.5);
  ctx.fill();
  ctx.stroke();
  drawRoundedPath(ctx, 14.3, -4, 4.2, 8, 1.5);
  ctx.fill();
  ctx.stroke();

  // Boxy cartoon robot head with metallic bevel highlight
  ctx.fillStyle = e.primaryColor;
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  drawRoundedPath(ctx, -15, -13, 30, 26, 7);
  ctx.fill();
  ctx.stroke();

  // Tiny corner chassis rivets
  ctx.fillStyle = '#CBD5E1';
  for (const [rx, ry] of [
    [-11.5, -9.8],
    [11.5, -9.8],
    [-11.5, 9.8],
    [11.5, 9.8],
  ]) {
    ctx.beginPath();
    ctx.arc(rx, ry, 1.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Dark visor screen
  ctx.fillStyle = '#0F172A';
  drawRoundedPath(ctx, -11.5, -7.5, 23, 11.5, 4);
  ctx.fill();

  // LED Eyes (Neon Emerald Green only on Target!)
  const pulse = 0.9 + 0.12 * Math.sin(timeSec * 6 + e.wavePhase);
  ctx.save();
  if (e.isTarget) {
    ctx.shadowColor = '#22C55E';
    ctx.shadowBlur = 12;
  }
  ctx.fillStyle = e.isTarget ? '#4ADE80' : e.secondaryColor;
  ctx.beginPath();
  ctx.arc(-5.2, -1.8, 3.4 * pulse, 0, Math.PI * 2);
  ctx.arc(5.2, -1.8, 3.4 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Eye specular dot
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(-4.2, -2.8, 1, 0, Math.PI * 2);
  ctx.arc(6.2, -2.8, 1, 0, Math.PI * 2);
  ctx.fill();

  // Speaker grille mouth
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-6, 8);
  ctx.lineTo(6, 8);
  ctx.moveTo(-3, 6);
  ctx.lineTo(-3, 10);
  ctx.moveTo(3, 6);
  ctx.lineTo(3, 10);
  ctx.stroke();
}

/** Stage 6: Twin Trap — Target has THICK SQUARE GLASSES + RED STRIPED BOW TIE */
function drawTwinVector(ctx: CanvasRenderingContext2D, e: CrowdEntity) {
  drawGroundShadow(ctx, 14, 4.5, 19.5, 0.16);

  // Shirt Collar & Shoulders beneath chin
  ctx.fillStyle = '#F8FAFC';
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 1.8;
  drawRoundedPath(ctx, -11, 10.5, 22, 8.5, 3);
  ctx.fill();
  ctx.stroke();

  // Neat face circle
  ctx.fillStyle = e.primaryColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -1, 14.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Combed hair silhouette
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.arc(0, -11.8, 10.8, Math.PI * 1.05, Math.PI * 1.95);
  ctx.fill();

  // Eyes
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.arc(-5.5, -2, 1.9, 0, Math.PI * 2);
  ctx.arc(5.5, -2, 1.9, 0, Math.PI * 2);
  ctx.fill();

  // Glasses: Thick Square on Target (and decoy variant 5 with blue bow), Round on all other twins!
  const hasSquareGlasses = e.isTarget || e.variant === 5;
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = hasSquareGlasses ? 2.5 : 2;
  ctx.fillStyle = 'rgba(255,255,255,0.48)';

  if (hasSquareGlasses) {
    drawRoundedPath(ctx, -11.8, -7, 10.2, 9.2, 1.4);
    ctx.fill();
    ctx.stroke();
    drawRoundedPath(ctx, 1.6, -7, 10.2, 9.2, 1.4);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-1.6, -2.5);
    ctx.lineTo(1.6, -2.5);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(-6, -2.2, 5.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(6, -2.2, 5.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-0.9, -2.2);
    ctx.lineTo(0.9, -2.2);
    ctx.stroke();
  }

  // Smile
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 4.6, 3.5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  // Bow tie: RED STRIPED on Target (and decoy variant 4 with round glasses); BLUE on variant 5 (square glasses)
  const hasRedBow = e.isTarget || e.variant === 4;
  const hasBlueBow = !e.isTarget && e.variant === 5;

  if (hasRedBow || hasBlueBow) {
    ctx.fillStyle = hasRedBow ? '#DC2626' : '#2563EB';
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, 14.5);
    ctx.lineTo(-9, 10.2);
    ctx.lineTo(-9, 18.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, 14.5);
    ctx.lineTo(9, 10.2);
    ctx.lineTo(9, 18.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (hasRedBow) {
      // Crisp white diagonal stripes on red bow tie
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-6.5, 11.8);
      ctx.lineTo(-4.2, 16.8);
      ctx.moveTo(4.2, 12.2);
      ctx.lineTo(6.5, 17.2);
      ctx.stroke();
    }

    // Center knot
    ctx.fillStyle = hasRedBow ? '#B91C1C' : '#1D4ED8';
    ctx.strokeStyle = '#1E293B';
    ctx.beginPath();
    ctx.arc(0, 14.5, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

/** Stage 7: Dimensional Space Rockets — Target has ELECTRIC PLASMA-BLUE EXHAUST FLAME */
function drawRocketVector(ctx: CanvasRenderingContext2D, e: CrowdEntity, timeSec: number) {
  const flicker = 1 + 0.28 * Math.sin(timeSec * 30 + e.wavePhase);

  // Pulsing multi-layer exhaust flame (-X behind rocket)
  ctx.save();
  if (e.isTarget) {
    ctx.shadowColor = '#38BDF8';
    ctx.shadowBlur = 10;
  }
  ctx.fillStyle = e.isTarget ? '#0EA5E9' : '#F97316';
  ctx.beginPath();
  ctx.moveTo(-12, -5.6);
  ctx.lineTo(-26 * flicker, 0);
  ctx.lineTo(-12, 5.6);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = e.isTarget ? '#E0F2FE' : '#FEF08A';
  ctx.beginPath();
  ctx.moveTo(-12, -3);
  ctx.lineTo(-19 * flicker, 0);
  ctx.lineTo(-12, 3);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Swept Side Fins
  const trimColor = e.isTarget ? '#0284C7' : '#DC2626';
  ctx.fillStyle = trimColor;
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-11, -6);
  ctx.lineTo(-16.5, -13.5);
  ctx.lineTo(-3, -7);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-11, 6);
  ctx.lineTo(-16.5, 13.5);
  ctx.lineTo(-3, 7);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Rocket fuselage (+X nose)
  ctx.fillStyle = e.primaryColor;
  ctx.beginPath();
  ctx.moveTo(19.5, 0);
  ctx.quadraticCurveTo(10, -8.8, -12, -7.5);
  ctx.lineTo(-12, 7.5);
  ctx.quadraticCurveTo(10, 8.8, 19.5, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Painted Nose Cone Accent
  ctx.fillStyle = trimColor;
  ctx.beginPath();
  ctx.moveTo(19.5, 0);
  ctx.quadraticCurveTo(15, -5.6, 10, -6.4);
  ctx.lineTo(10, 6.4);
  ctx.quadraticCurveTo(15, 5.6, 19.5, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glass Porthole Window + Reflection
  ctx.fillStyle = '#0EA5E9';
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(2.5, 0, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath();
  ctx.arc(1.4, -1.2, 1.3, 0, Math.PI * 2);
  ctx.fill();
}

/** Stage 8 (Final Boss): 160-Entity Party Crowd Ocean — Target wears a JEWELED GOLDEN CROWN */
function drawOceanFaceVector(ctx: CanvasRenderingContext2D, e: CrowdEntity, timeSec: number) {
  drawGroundShadow(ctx, 13.5, 4.4, 17.5, 0.16);

  // Face circle
  ctx.fillStyle = e.primaryColor;
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 3, 13.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Rosy cheeks
  ctx.fillStyle = 'rgba(244, 114, 182, 0.45)';
  ctx.beginPath();
  ctx.arc(-7.5, 5.5, 2.5, 0, Math.PI * 2);
  ctx.arc(7.5, 5.5, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Expressive eyes
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.arc(-4.8, 1.2, 2.1, 0, Math.PI * 2);
  ctx.arc(4.8, 1.2, 2.1, 0, Math.PI * 2);
  ctx.fill();

  // Smile
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.arc(0, 5.2, 4.2, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  if (e.isTarget) {
    // 3-Pronged Golden Jeweled Crown perched proudly on top!
    ctx.save();
    const sparkle = 0.85 + 0.15 * Math.sin(timeSec * 8);
    ctx.fillStyle = '#FACC15';
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-9.5, -8.5);
    ctx.lineTo(-11, -19.5);
    ctx.lineTo(-4.4, -14);
    ctx.lineTo(0, -22);
    ctx.lineTo(4.4, -14);
    ctx.lineTo(11, -19.5);
    ctx.lineTo(9.5, -8.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 3 Jewels: Ruby center, Sapphire left, Emerald right
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(0, -12.5, 2.1 * sparkle, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3B82F6';
    ctx.beginPath();
    ctx.arc(-5.5, -11.5, 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#10B981';
    ctx.beginPath();
    ctx.arc(5.5, -11.5, 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else {
    // Rich carnival decoy accessories (party cone hat, glasses, mustache, bow tie — NEVER a crown!)
    const kind = e.variant % 4;
    if (kind === 0) {
      // Party cone hat with pom-pom
      ctx.fillStyle = e.secondaryColor;
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(-8.5, -8.5);
      ctx.lineTo(0, -21.5);
      ctx.lineTo(8.5, -8.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.arc(0, -22, 2.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 1) {
      // Cool party glasses
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 1.8;
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.arc(-4.8, 1.2, 4, 0, Math.PI * 2);
      ctx.arc(4.8, 1.2, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (kind === 2) {
      // Handlebar mustache
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.ellipse(-3, 4.2, 3.8, 1.6, -0.25, 0, Math.PI * 2);
      ctx.ellipse(3, 4.2, 3.8, 1.6, 0.25, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Colorful bow tie
      ctx.fillStyle = e.secondaryColor;
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, 16);
      ctx.lineTo(-6.5, 13);
      ctx.lineTo(-6.5, 19);
      ctx.closePath();
      ctx.moveTo(0, 16);
      ctx.lineTo(6.5, 13);
      ctx.lineTo(6.5, 19);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }
}

/** Creates a centered preview entity for the "تحت تعقیب 🔍" Wanted Poster Canvas */
export function createWantedPreviewEntity(
  level: CrowdLevelConfig,
  centerX: number,
  centerY: number
): CrowdEntity {
  const sample = spawnCrowdForLevel(level, 300, 300, () => 0.5).find((e) => e.isTarget);
  return {
    ...(sample ?? {
      id: 0,
      theme: level.id,
      isTarget: true,
      x: centerX,
      y: centerY,
      vx: 1,
      vy: 0,
      radius: level.baseRadius,
      angle: 0,
      spinSpeed: 0,
      variant: 99,
      primaryColor: '#F59E0B',
      secondaryColor: '#DC2626',
      wavePhase: 0,
      waveAmp: 0,
      jinkTimer: 1,
    }),
    x: centerX,
    y: centerY,
    angle: level.id === 'rocket-chaos' ? -Math.PI / 6 : 0,
    radius: 22,
    waveAmp: 0, // Smooth controlled animation inside Wanted Poster box
  };
}
