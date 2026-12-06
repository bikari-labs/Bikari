export const PARALLEL_PARK_COMPLETED_KEY = 'bikari_parallel_park_completed';

// Logical top-down street dimensions (px)
export const WORLD_WIDTH = 860;
export const WORLD_HEIGHT = 480;
export const TOP_CURB_Y = 64;
export const BOTTOM_CURB_Y = 418;

// Player vehicle geometry & Bicycle Steering parameters
export const PLAYER_CAR_LENGTH = 94;
export const PLAYER_CAR_WIDTH = 46;
export const PLAYER_WHEELBASE = 60;
export const MAX_STEER_ANGLE = (35 * Math.PI) / 180; // ~35 degrees
export const STEER_RATE = 3.0; // rad/s
export const STEER_RETURN_RATE = 4.2; // rad/s
export const MAX_FORWARD_SPEED = 172; // px/s
export const MAX_REVERSE_SPEED = -120; // px/s
export const ACCEL_FORWARD = 225; // px/s^2
export const ACCEL_REVERSE = 185; // px/s^2
export const BRAKE_DECEL = 440; // px/s^2
export const COAST_DECEL = 125; // px/s^2

export const PARK_ANGLE_TOLERANCE_DEG = 15;
export const PARK_ANGLE_TOLERANCE_RAD = (PARK_ANGLE_TOLERANCE_DEG * Math.PI) / 180;
export const PARK_SPEED_TOLERANCE = 14; // px/s
export const PARK_HOLD_DURATION_SEC = 0.6;

export interface Vec2 {
  x: number;
  y: number;
}

export interface OrientedBox {
  x: number;
  y: number;
  length: number;
  width: number;
  heading: number;
}

export interface SatCollisionResult {
  collided: boolean;
  mtvX: number;
  mtvY: number;
  overlap: number;
}

export interface PlayerCarState {
  x: number;
  y: number;
  heading: number; // radians, 0 = facing right (+X)
  speed: number; // signed px/s (>0 forward, <0 reverse)
  steerAngle: number; // radians, negative = left turn, positive = right turn
  braking: boolean;
  reversing: boolean;
}

export interface ControlInput {
  throttle: boolean;
  reverse: boolean;
  steerLeft: boolean;
  steerRight: boolean;
  brake: boolean;
}

export type ParkedCarModel = 'pride' | 'benz' | 'bmw' | 'limo-black' | 'limo-gold' | 'sedan';
export type TrafficCarModel = 'taxi' | 'van';

export interface ParkedCarDef {
  id: string;
  model: ParkedCarModel;
  label: string;
  x: number;
  y: number;
  length: number;
  width: number;
  heading: number;
  bodyColor: string;
  roofColor: string;
  damageMillion: number;
  hitMessage: string;
  hasAlarm: boolean;
}

export interface ParkedCarRuntime extends ParkedCarDef {
  alarmTimer: number;
  hitCooldown: number;
}

export interface CircularOrbitDef {
  cx: number;
  cy: number;
  radius: number;
  startAngle: number;
  angularSpeed: number; // rad/s (negative = counter-clockwise on screen)
}

export interface TrafficCarDef {
  id: string;
  model: TrafficCarModel;
  label: string;
  x: number;
  y: number;
  length: number;
  width: number;
  heading: number;
  speed: number; // px/s along heading (used for straight lanes)
  bodyColor: string;
  roofColor: string;
  damageMillion: number;
  hitMessage: string;
  orbit?: CircularOrbitDef;
}

export interface TrafficCarRuntime extends TrafficCarDef {
  orbitAngle: number;
  alarmTimer: number;
  hitCooldown: number;
}

export interface ConeDef {
  id: string;
  x: number;
  y: number;
  radius: number;
}

export interface ConeRuntime extends ConeDef {
  vx: number;
  vy: number;
  angle: number;
  angularVel: number;
  knocked: boolean;
  hitCooldown: number;
}

export interface ParkingSpotDef {
  x: number;
  y: number;
  length: number;
  width: number;
  targetHeading: number;
  allowBidirectional?: boolean;
}

export interface RoundaboutDef {
  x: number;
  y: number;
  radius: number;
  fountainRadius: number;
  entryRoadXMin: number;
  entryRoadXMax: number;
}

export interface ParallelParkLevel {
  id: number;
  title: string;
  subtitle: string;
  tip: string;
  topCurbY: number;
  bottomCurbY: number;
  steerSensitivity: number; // < 1 gives softer beginner steering feel
  maxSpeedScale: number;
  spawn: { x: number; y: number; heading: number };
  spot: ParkingSpotDef;
  roundabout?: RoundaboutDef;
  parkedCars: ParkedCarDef[];
  cones: ConeDef[];
  traffic: TrafficCarDef[];
}

export interface TireTrackMark {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  alpha: number;
}

export interface CollisionEvent {
  obstacleId: string;
  damageMillion: number;
  message: string;
  isAlarm: boolean;
  isCone: boolean;
  isCurb: boolean;
}

export interface ParkingEvaluation {
  allCornersInside: boolean;
  angleAligned: boolean;
  nearlyStopped: boolean;
  ready: boolean;
  status: 'far' | 'near' | 'ready';
  angleErrorDeg: number;
}

export interface DrivingRank {
  grade: 'S' | 'A' | 'B' | 'C';
  title: string;
  subtitle: string;
  stampText: string;
  accentColor: string;
  badgeBg: string;
}

export const PARALLEL_PARK_LEVELS: readonly ParallelParkLevel[] = [
  {
    id: 1,
    title: 'کوچه خلوت و جای پارک غول‌پیکر',
    subtitle: 'خیابان عریض و جای پارک خیلی بزرگ — عالی برای آشنایی با فرمون و دنده عقب!',
    tip: 'کمی جلوتر وایسا، فرمونو نرم بچرخون و آروم با دنده عقب برو داخل کادر زرد!',
    topCurbY: TOP_CURB_Y,
    bottomCurbY: BOTTOM_CURB_Y,
    steerSensitivity: 0.78,
    maxSpeedScale: 0.88,
    spawn: { x: 545, y: 196, heading: 0 },
    spot: { x: 430, y: 104, length: 180, width: 70, targetHeading: 0 },
    parkedCars: [
      {
        id: 'l1-pride-rear',
        model: 'pride',
        label: 'پراید سفید',
        x: 185,
        y: 105,
        length: 96,
        width: 46,
        heading: 0,
        bodyColor: '#F1F5F9',
        roofColor: '#E2E8F0',
        damageMillion: 4,
        hitMessage: 'آخ! سپر پراید همسایه خط افتاد! +۴ میلیون تومان 💸',
        hasAlarm: false,
      },
      {
        id: 'l1-pride-front',
        model: 'pride',
        label: 'پراید نقره‌ای',
        x: 675,
        y: 105,
        length: 96,
        width: 46,
        heading: 0,
        bodyColor: '#E2E8F0',
        roofColor: '#CBD5E1',
        damageMillion: 4,
        hitMessage: 'مالوندی به گلگیر پراید! +۴ میلیون تومان 💸',
        hasAlarm: false,
      },
    ],
    cones: [],
    traffic: [],
  },
  {
    id: 2,
    title: 'پارک دوبلِ معمولی محله',
    subtitle: 'جای پارک استاندارد و راحت بین دو خودروی محله — بدون مانع اضافه!',
    tip: 'وقتی چراغ عقب ماشین وارد کادر شد، فرمون رو برگردون تا صاف پارک بشی.',
    topCurbY: TOP_CURB_Y,
    bottomCurbY: BOTTOM_CURB_Y,
    steerSensitivity: 0.85,
    maxSpeedScale: 0.92,
    spawn: { x: 552, y: 196, heading: 0 },
    spot: { x: 430, y: 104, length: 142, width: 66, targetHeading: 0 },
    parkedCars: [
      {
        id: 'l2-sedan-rear',
        model: 'sedan',
        label: 'سدان نقره‌ای',
        x: 274,
        y: 105,
        length: 102,
        width: 46,
        heading: 0,
        bodyColor: '#94A3B8',
        roofColor: '#64748B',
        damageMillion: 10,
        hitMessage: 'سپر ماشین همسایه خط افتاد! +۱۰ میلیون تومان 💸',
        hasAlarm: true,
      },
      {
        id: 'l2-bmw-front',
        model: 'bmw',
        label: 'بی‌ام‌و سرمه‌ای',
        x: 586,
        y: 105,
        length: 104,
        width: 47,
        heading: 0,
        bodyColor: '#1D4ED8',
        roofColor: '#1E3A8A',
        damageMillion: 18,
        hitMessage: 'آینه بی‌ام‌و پرید! دزدگیر روشن شد! +۱۸ میلیون تومان 🚨',
        hasAlarm: true,
      },
    ],
    cones: [],
    traffic: [],
  },
  {
    id: 3,
    title: 'میدان گلستان (میدان خلوت)',
    subtitle: 'از خیابان پایین وارد شو، میدان گل‌کاری‌شده رو دور بزن و سمت بالا پارک کن!',
    tip: 'دور حوض آبی میدان بپیچ و وارد جای پارک عریض بالای میدان شو — از باغچه فاصله بگیر!',
    topCurbY: 50,
    bottomCurbY: 434,
    steerSensitivity: 1.0,
    maxSpeedScale: 0.96,
    spawn: { x: 476, y: 416, heading: -Math.PI / 2 },
    spot: {
      x: 430,
      y: 88,
      length: 158,
      width: 66,
      targetHeading: Math.PI,
      allowBidirectional: true,
    },
    roundabout: {
      x: 430,
      y: 256,
      radius: 58,
      fountainRadius: 24,
      entryRoadXMin: 342,
      entryRoadXMax: 518,
    },
    parkedCars: [
      {
        id: 'l3-pride-left',
        model: 'pride',
        label: 'پراید پارک‌شده',
        x: 238,
        y: 89,
        length: 96,
        width: 46,
        heading: Math.PI,
        bodyColor: '#F8FAFC',
        roofColor: '#E2E8F0',
        damageMillion: 6,
        hitMessage: 'مالوندی به ماشین حاشیه میدان! +۶ میلیون تومان 💸',
        hasAlarm: false,
      },
      {
        id: 'l3-sedan-right',
        model: 'sedan',
        label: 'شاسی‌بلند سبز',
        x: 622,
        y: 89,
        length: 102,
        width: 46,
        heading: Math.PI,
        bodyColor: '#0F766E',
        roofColor: '#115E59',
        damageMillion: 12,
        hitMessage: 'سپر ماشین کنار میدان قر شد! +۱۲ میلیون تومان 🚨',
        hasAlarm: true,
      },
    ],
    cones: [],
    traffic: [],
  },
  {
    id: 4,
    title: 'میدان ساعت شلوغی + کله‌قندی',
    subtitle: 'تاکسی زرد با سرعت آرام دور میدان می‌چرخه و کله‌قندی‌ها لب پارک چیده شدن!',
    tip: 'یک لحظه صبر کن تاکسی از جلو رَد بشه، بعد دور میدان بچرخ و مراقب کله‌قندی‌ها باش!',
    topCurbY: 50,
    bottomCurbY: 434,
    steerSensitivity: 1.0,
    maxSpeedScale: 0.98,
    spawn: { x: 476, y: 422, heading: -Math.PI / 2 },
    spot: {
      x: 430,
      y: 88,
      length: 142,
      width: 66,
      targetHeading: Math.PI,
      allowBidirectional: true,
    },
    roundabout: {
      x: 430,
      y: 256,
      radius: 58,
      fountainRadius: 24,
      entryRoadXMin: 342,
      entryRoadXMax: 518,
    },
    parkedCars: [
      {
        id: 'l4-benz-left',
        model: 'benz',
        label: 'بنز مشکی',
        x: 248,
        y: 89,
        length: 106,
        width: 47,
        heading: Math.PI,
        bodyColor: '#1E293B',
        roofColor: '#0F172A',
        damageMillion: 20,
        hitMessage: 'بوق ممتد بنز رفت رو هوا! +۲۰ میلیون تومان 🚨',
        hasAlarm: true,
      },
      {
        id: 'l4-bmw-right',
        model: 'bmw',
        label: 'بی‌ام‌و سفید',
        x: 612,
        y: 89,
        length: 104,
        width: 47,
        heading: Math.PI,
        bodyColor: '#E2E8F0',
        roofColor: '#CBD5E1',
        damageMillion: 18,
        hitMessage: 'خش عمیق رو گلگیر بی‌ام‌و! +۱۸ میلیون تومان 🚨',
        hasAlarm: true,
      },
    ],
    cones: [
      { id: 'l4-cone-left', x: 350, y: 122, radius: 10 },
      { id: 'l4-cone-right', x: 510, y: 122, radius: 10 },
    ],
    traffic: [
      {
        id: 'l4-roundabout-taxi',
        model: 'taxi',
        label: 'تاکسی میدان',
        x: 430 - 95,
        y: 256,
        length: 88,
        width: 42,
        heading: Math.PI / 2,
        speed: 52,
        bodyColor: '#FACC15',
        roofColor: '#EAB308',
        damageMillion: 14,
        hitMessage: 'زدی به تاکسی دور میدان! راننده پیاده شد! +۱۴ میلیون تومان 🚕',
        orbit: {
          cx: 430,
          cy: 256,
          radius: 95,
          startAngle: -Math.PI * 0.9,
          angularSpeed: -0.54,
        },
      },
    ],
  },
  {
    id: 5,
    title: 'غول آخر: بلوار VIP بین دو لیموزین',
    subtitle: 'جای پارک دقیق بین دو لیموزین میلیاردی با عبور ترافیک در لاین کناری!',
    tip: 'حواست به ون عبوری باشه و با دنده عقب لیزری ماشین رو بدون خط و خش قفل کن!',
    topCurbY: TOP_CURB_Y,
    bottomCurbY: BOTTOM_CURB_Y,
    steerSensitivity: 1.0,
    maxSpeedScale: 1.0,
    spawn: { x: 564, y: 198, heading: 0 },
    spot: { x: 430, y: 105, length: 124, width: 64, targetHeading: 0 },
    parkedCars: [
      {
        id: 'l5-limo-rear',
        model: 'limo-black',
        label: 'لیموزین VIP مشکی',
        x: 248,
        y: 106,
        length: 190,
        width: 48,
        heading: 0,
        bodyColor: '#111827',
        roofColor: '#030712',
        damageMillion: 40,
        hitMessage: 'یا خدا! زدی به لیموزین VIP! +۴۰ میلیون تومان 💎🚨',
        hasAlarm: true,
      },
      {
        id: 'l5-limo-front',
        model: 'limo-gold',
        label: 'لیموزین طلایی مجلل',
        x: 612,
        y: 106,
        length: 190,
        width: 48,
        heading: 0,
        bodyColor: '#B45309',
        roofColor: '#78350F',
        damageMillion: 45,
        hitMessage: 'رنگ طلایی لیموزین رفت! بیمه قبول نمی‌کنه! +۴۵ میلیون تومان 👑💸',
        hasAlarm: true,
      },
    ],
    cones: [{ id: 'l5-cone-curb', x: 356, y: 141, radius: 9 }],
    traffic: [
      {
        id: 'l5-van',
        model: 'van',
        label: 'ون تشریفات',
        x: 100,
        y: 344,
        length: 112,
        width: 48,
        heading: 0,
        speed: 96,
        bodyColor: '#38BDF8',
        roofColor: '#0284C7',
        damageMillion: 18,
        hitMessage: 'برخورد با ون عبوری وسط بلوار VIP! +۱۸ میلیون تومان 🚐',
      },
    ],
  },
];

/** Normalizes any angle into [-PI, PI] */
export function normalizeAngle(rad: number): number {
  let a = rad % (Math.PI * 2);
  if (a > Math.PI) a -= Math.PI * 2;
  if (a < -Math.PI) a += Math.PI * 2;
  return a;
}

/** Returns the 4 world-space corners of an oriented bounding box (OBB). */
export function getObbCorners(box: OrientedBox): [Vec2, Vec2, Vec2, Vec2] {
  const cos = Math.cos(box.heading);
  const sin = Math.sin(box.heading);
  const hl = box.length / 2;
  const hw = box.width / 2;

  const dxL = cos * hl;
  const dyL = sin * hl;
  const dxW = -sin * hw;
  const dyW = cos * hw;

  return [
    { x: box.x + dxL + dxW, y: box.y + dyL + dyW }, // front-right
    { x: box.x + dxL - dxW, y: box.y + dyL - dyW }, // front-left
    { x: box.x - dxL - dxW, y: box.y - dyL - dyW }, // rear-left
    { x: box.x - dxL + dxW, y: box.y - dyL + dyW }, // rear-right
  ];
}

function projectCorners(corners: readonly Vec2[], axis: Vec2): { min: number; max: number } {
  let min = corners[0].x * axis.x + corners[0].y * axis.y;
  let max = min;
  for (let i = 1; i < corners.length; i++) {
    const p = corners[i].x * axis.x + corners[i].y * axis.y;
    if (p < min) min = p;
    if (p > max) max = p;
  }
  return { min, max };
}

/**
 * Exact Separating Axis Theorem (SAT) collision check between two Oriented Bounding Boxes.
 * Returns the Minimum Translation Vector (mtvX, mtvY) pushing `boxA` cleanly out of `boxB`.
 */
export function testObbCollision(boxA: OrientedBox, boxB: OrientedBox): SatCollisionResult {
  const cornersA = getObbCorners(boxA);
  const cornersB = getObbCorners(boxB);

  const axes: Vec2[] = [
    { x: Math.cos(boxA.heading), y: Math.sin(boxA.heading) },
    { x: -Math.sin(boxA.heading), y: Math.cos(boxA.heading) },
    { x: Math.cos(boxB.heading), y: Math.sin(boxB.heading) },
    { x: -Math.sin(boxB.heading), y: Math.cos(boxB.heading) },
  ];

  let minOverlap = Infinity;
  let bestAxis: Vec2 = { x: 0, y: 0 };

  for (const axis of axes) {
    const projA = projectCorners(cornersA, axis);
    const projB = projectCorners(cornersB, axis);
    const overlap = Math.min(projA.max, projB.max) - Math.max(projA.min, projB.min);
    if (overlap <= 0) {
      return { collided: false, mtvX: 0, mtvY: 0, overlap: 0 };
    }
    if (overlap < minOverlap) {
      minOverlap = overlap;
      bestAxis = axis;
    }
  }

  const dirX = boxA.x - boxB.x;
  const dirY = boxA.y - boxB.y;
  const dot = dirX * bestAxis.x + dirY * bestAxis.y;
  const sign = dot < 0 ? -1 : 1;

  return {
    collided: true,
    mtvX: bestAxis.x * minOverlap * sign,
    mtvY: bestAxis.y * minOverlap * sign,
    overlap: minOverlap,
  };
}

/**
 * Exact OBB vs Circle collision check.
 * Normal (nx, ny) points FROM `box` TOWARD circle center `(cx, cy)`.
 */
export function testObbCircleCollision(
  box: OrientedBox,
  cx: number,
  cy: number,
  radius: number
): { collided: boolean; nx: number; ny: number; overlap: number } {
  const cos = Math.cos(-box.heading);
  const sin = Math.sin(-box.heading);
  const relX = cx - box.x;
  const relY = cy - box.y;
  const localX = relX * cos - relY * sin;
  const localY = relX * sin + relY * cos;

  const hl = box.length / 2;
  const hw = box.width / 2;
  const closestX = Math.max(-hl, Math.min(hl, localX));
  const closestY = Math.max(-hw, Math.min(hw, localY));

  const dx = localX - closestX;
  const dy = localY - closestY;
  const distSq = dx * dx + dy * dy;

  if (distSq >= radius * radius) {
    return { collided: false, nx: 0, ny: 0, overlap: 0 };
  }

  const dist = Math.sqrt(distSq);
  const localNx = dist > 0.0001 ? dx / dist : localX >= 0 ? 1 : -1;
  const localNy = dist > 0.0001 ? dy / dist : 0;

  const wCos = Math.cos(box.heading);
  const wSin = Math.sin(box.heading);
  const nx = localNx * wCos - localNy * wSin;
  const ny = localNx * wSin + localNy * wCos;

  return {
    collided: true,
    nx,
    ny,
    overlap: radius - dist,
  };
}

export function createInitialPlayerCar(level: ParallelParkLevel): PlayerCarState {
  return {
    x: level.spawn.x,
    y: level.spawn.y,
    heading: level.spawn.heading,
    speed: 0,
    steerAngle: 0,
    braking: false,
    reversing: false,
  };
}

function getOrbitPositionAndHeading(orbit: CircularOrbitDef, angle: number): {
  x: number;
  y: number;
  heading: number;
} {
  const x = orbit.cx + Math.cos(angle) * orbit.radius;
  const y = orbit.cy + Math.sin(angle) * orbit.radius;
  // Tangent vector along increasing angle is (-sin, cos), multiplied by sign(angularSpeed)
  const dir = orbit.angularSpeed >= 0 ? 1 : -1;
  const heading = normalizeAngle(Math.atan2(Math.cos(angle) * dir, -Math.sin(angle) * dir));
  return { x, y, heading };
}

export function createLevelRuntimeObstacles(level: ParallelParkLevel): {
  parkedCars: ParkedCarRuntime[];
  cones: ConeRuntime[];
  traffic: TrafficCarRuntime[];
} {
  return {
    parkedCars: level.parkedCars.map((c) => ({
      ...c,
      alarmTimer: 0,
      hitCooldown: 0,
    })),
    cones: level.cones.map((cone) => ({
      ...cone,
      vx: 0,
      vy: 0,
      angle: 0,
      angularVel: 0,
      knocked: false,
      hitCooldown: 0,
    })),
    traffic: level.traffic.map((t) => {
      if (t.orbit) {
        const pose = getOrbitPositionAndHeading(t.orbit, t.orbit.startAngle);
        return {
          ...t,
          x: pose.x,
          y: pose.y,
          heading: pose.heading,
          orbitAngle: t.orbit.startAngle,
          alarmTimer: 0,
          hitCooldown: 0,
        };
      }
      return {
        ...t,
        orbitAngle: 0,
        alarmTimer: 0,
        hitCooldown: 0,
      };
    }),
  };
}

/**
 * Steps the realistic Bicycle Steering Model for one frame with clamped dt (<= 0.05s).
 * Supports softer beginner-friendly steering sensitivity for early levels.
 */
export function stepPlayerCarPhysics(
  car: PlayerCarState,
  input: ControlInput,
  rawDt: number,
  steerSensitivity = 1,
  maxSpeedScale = 1
): PlayerCarState {
  const dt = Math.max(0, Math.min(0.05, rawDt));
  const sens = Math.max(0.5, Math.min(1.2, steerSensitivity));
  const spdScale = Math.max(0.6, Math.min(1.2, maxSpeedScale));

  const maxAngle = MAX_STEER_ANGLE * (0.88 + 0.12 * sens);
  const steerRate = STEER_RATE * sens;
  const maxFwd = MAX_FORWARD_SPEED * spdScale;
  const maxRev = MAX_REVERSE_SPEED * spdScale;

  // 1. Steering angle update
  let steerAngle = car.steerAngle;
  const steerDir = (input.steerRight ? 1 : 0) - (input.steerLeft ? 1 : 0);
  if (steerDir !== 0) {
    steerAngle += steerDir * steerRate * dt;
    steerAngle = Math.max(-maxAngle, Math.min(maxAngle, steerAngle));
  } else {
    if (Math.abs(steerAngle) <= STEER_RETURN_RATE * dt) {
      steerAngle = 0;
    } else {
      steerAngle -= Math.sign(steerAngle) * STEER_RETURN_RATE * dt;
    }
  }

  // 2. Longitudinal speed update
  let speed = car.speed;
  const braking = input.brake || (input.throttle && speed < -8) || (input.reverse && speed > 8);

  if (input.brake) {
    if (Math.abs(speed) <= BRAKE_DECEL * dt) {
      speed = 0;
    } else {
      speed -= Math.sign(speed) * BRAKE_DECEL * dt;
    }
  } else if (input.throttle && !input.reverse) {
    const accel = speed < 0 ? BRAKE_DECEL : ACCEL_FORWARD;
    speed = Math.min(maxFwd, speed + accel * dt);
  } else if (input.reverse && !input.throttle) {
    const accel = speed > 0 ? BRAKE_DECEL : ACCEL_REVERSE;
    speed = Math.max(maxRev, speed - accel * dt);
  } else {
    if (Math.abs(speed) <= COAST_DECEL * dt) {
      speed = 0;
    } else {
      speed -= Math.sign(speed) * COAST_DECEL * dt;
    }
  }

  // 3. Bicycle kinematic integration
  let heading = car.heading;
  if (Math.abs(speed) > 0.25 && Math.abs(steerAngle) > 0.001) {
    const angularVel = (speed / PLAYER_WHEELBASE) * Math.tan(steerAngle);
    heading = normalizeAngle(heading + angularVel * dt);
  }

  const nextX = car.x + Math.cos(heading) * speed * dt;
  const nextY = car.y + Math.sin(heading) * speed * dt;

  return {
    x: nextX,
    y: nextY,
    heading,
    speed,
    steerAngle,
    braking,
    reversing: speed < -4 || (input.reverse && !input.brake && speed <= 0),
  };
}

/**
 * Steps moving traffic cars (both straight boulevard lanes and circular roundabout orbits)
 * and knocked cones cleanly inside the arena.
 */
export function stepDynamicStreetObjects(
  traffic: TrafficCarRuntime[],
  cones: ConeRuntime[],
  rawDt: number
): void {
  const dt = Math.max(0, Math.min(0.05, rawDt));

  for (const t of traffic) {
    if (t.alarmTimer > 0) t.alarmTimer = Math.max(0, t.alarmTimer - dt);
    if (t.hitCooldown > 0) t.hitCooldown = Math.max(0, t.hitCooldown - dt);

    if (t.orbit) {
      t.orbitAngle = normalizeAngle(t.orbitAngle + t.orbit.angularSpeed * dt);
      const pose = getOrbitPositionAndHeading(t.orbit, t.orbitAngle);
      t.x = pose.x;
      t.y = pose.y;
      t.heading = pose.heading;
    } else {
      t.x += Math.cos(t.heading) * t.speed * dt;
      if (Math.cos(t.heading) > 0 && t.x > WORLD_WIDTH + 95) {
        t.x = -95;
      } else if (Math.cos(t.heading) < 0 && t.x < -95) {
        t.x = WORLD_WIDTH + 95;
      }
    }
  }

  for (const cone of cones) {
    if (cone.hitCooldown > 0) cone.hitCooldown = Math.max(0, cone.hitCooldown - dt);
    if (Math.abs(cone.vx) > 0.5 || Math.abs(cone.vy) > 0.5) {
      cone.x += cone.vx * dt;
      cone.y += cone.vy * dt;
      cone.angle += cone.angularVel * dt;
      const damping = Math.pow(0.08, dt);
      cone.vx *= damping;
      cone.vy *= damping;
      cone.angularVel *= damping;

      cone.x = Math.max(16, Math.min(WORLD_WIDTH - 16, cone.x));
      cone.y = Math.max(18, Math.min(WORLD_HEIGHT - 18, cone.y));
    }
  }
}

export interface StreetCollisionOptions {
  topCurbY?: number;
  bottomCurbY?: number;
  roundabout?: RoundaboutDef;
}

/**
 * Resolves exact SAT OBB collisions against curbs, central roundabout islands (Circle-vs-OBB),
 * parked cars, traffic, and cones. Returns any newly billable collision events.
 */
export function resolveStreetCollisions(
  car: PlayerCarState,
  parkedCars: ParkedCarRuntime[],
  traffic: TrafficCarRuntime[],
  cones: ConeRuntime[],
  curbCooldownRef: { current: number },
  rawDt: number,
  options: StreetCollisionOptions = {}
): CollisionEvent[] {
  const dt = Math.max(0, Math.min(0.05, rawDt));
  const events: CollisionEvent[] = [];

  const topCurbY = options.topCurbY ?? TOP_CURB_Y;
  const bottomCurbY = options.bottomCurbY ?? BOTTOM_CURB_Y;
  const roundabout = options.roundabout;

  if (curbCooldownRef.current > 0) {
    curbCooldownRef.current = Math.max(0, curbCooldownRef.current - dt);
  }
  for (const p of parkedCars) {
    if (p.alarmTimer > 0) p.alarmTimer = Math.max(0, p.alarmTimer - dt);
    if (p.hitCooldown > 0) p.hitCooldown = Math.max(0, p.hitCooldown - dt);
  }

  const getPlayerObb = (): OrientedBox => ({
    x: car.x,
    y: car.y,
    length: PLAYER_CAR_LENGTH,
    width: PLAYER_CAR_WIDTH,
    heading: car.heading,
  });

  // 1. Parked Cars (Exact SAT OBB)
  for (const parked of parkedCars) {
    const res = testObbCollision(getPlayerObb(), parked);
    if (res.collided) {
      const len = Math.hypot(res.mtvX, res.mtvY) || 1;
      car.x += res.mtvX + (res.mtvX / len) * 1.4;
      car.y += res.mtvY + (res.mtvY / len) * 1.4;
      car.speed = -Math.sign(car.speed || 1) * Math.min(48, Math.max(22, Math.abs(car.speed) * 0.4));

      if (parked.hitCooldown <= 0) {
        parked.hitCooldown = 0.85;
        parked.alarmTimer = parked.hasAlarm ? 2.4 : 1.1;
        events.push({
          obstacleId: parked.id,
          damageMillion: parked.damageMillion,
          message: parked.hitMessage,
          isAlarm: parked.hasAlarm,
          isCone: false,
          isCurb: false,
        });
      }
    }
  }

  // 2. Moving Traffic Cars (Exact SAT OBB)
  for (const t of traffic) {
    const res = testObbCollision(getPlayerObb(), t);
    if (res.collided) {
      const len = Math.hypot(res.mtvX, res.mtvY) || 1;
      car.x += res.mtvX + (res.mtvX / len) * 2.0;
      car.y += res.mtvY + (res.mtvY / len) * 2.0;
      car.speed = -Math.sign(car.speed || 1) * 44;

      if (t.hitCooldown <= 0) {
        t.hitCooldown = 1.0;
        t.alarmTimer = 2.0;
        events.push({
          obstacleId: t.id,
          damageMillion: t.damageMillion,
          message: t.hitMessage,
          isAlarm: true,
          isCone: false,
          isCurb: false,
        });
      }
    }
  }

  // 3. Roundabout Central Island (Exact Circle-vs-OBB — blocks entry into flower bed!)
  if (roundabout) {
    const rbHit = testObbCircleCollision(
      getPlayerObb(),
      roundabout.x,
      roundabout.y,
      roundabout.radius
    );
    if (rbHit.collided) {
      // rbHit normal points from car -> circle center, so push car in -normal direction
      car.x -= rbHit.nx * (rbHit.overlap + 1.8);
      car.y -= rbHit.ny * (rbHit.overlap + 1.8);
      car.speed = -Math.sign(car.speed || 1) * Math.min(40, Math.max(18, Math.abs(car.speed) * 0.38));

      if (curbCooldownRef.current <= 0) {
        curbCooldownRef.current = 1.05;
        events.push({
          obstacleId: 'roundabout-island',
          damageMillion: 12,
          message: 'رفتی تو باغچه گل‌های شهرداری! +۱۲ میلیون تومان 🌷',
          isAlarm: false,
          isCone: false,
          isCurb: true,
        });
      }
    }
  }

  // 4. Municipal Cones (OBB vs Circle — knocks cone flying!)
  const playerObb = getPlayerObb();
  for (const cone of cones) {
    const res = testObbCircleCollision(playerObb, cone.x, cone.y, cone.radius);
    if (res.collided) {
      cone.x += res.nx * (res.overlap + 4);
      cone.y += res.ny * (res.overlap + 4);
      const launchSpeed = Math.max(170, Math.abs(car.speed) * 1.65);
      cone.vx = res.nx * launchSpeed;
      cone.vy = res.ny * launchSpeed;
      cone.angularVel = (Math.random() > 0.5 ? 1 : -1) * 11;
      cone.knocked = true;

      if (cone.hitCooldown <= 0) {
        cone.hitCooldown = 1.1;
        events.push({
          obstacleId: cone.id,
          damageMillion: 1,
          message: 'کله‌قندی شهرداری له شد! +۱ میلیون تومان 🚧',
          isAlarm: false,
          isCone: true,
          isCurb: false,
        });
      }
    }
  }

  // 5. Top & Bottom Curbs (respecting open entry avenue on roundabout stages) + Left/Right Edges
  const corners = getObbCorners(getPlayerObb());
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const c of corners) {
    if (c.x < minX) minX = c.x;
    if (c.x > maxX) maxX = c.x;
    if (c.y < minY) minY = c.y;
    if (c.y > maxY) maxY = c.y;
  }

  let hitCurb = false;
  if (minY < topCurbY) {
    car.y += topCurbY - minY + 1;
    car.speed = -car.speed * 0.28;
    hitCurb = true;
  } else if (maxY > bottomCurbY) {
    const inEntryThroat =
      Boolean(roundabout) &&
      ((car.x >= roundabout!.entryRoadXMin && car.x <= roundabout!.entryRoadXMax) ||
        car.y > bottomCurbY);

    if (inEntryThroat && roundabout) {
      // Inside bottom avenue throat: push horizontally off side curbs and clamp only at WORLD_HEIGHT - 8
      if (minX < roundabout.entryRoadXMin) {
        car.x += roundabout.entryRoadXMin - minX + 1;
        car.speed = -car.speed * 0.28;
        hitCurb = true;
      } else if (maxX > roundabout.entryRoadXMax) {
        car.x -= maxX - roundabout.entryRoadXMax + 1;
        car.speed = -car.speed * 0.28;
        hitCurb = true;
      }

      if (maxY > WORLD_HEIGHT - 8) {
        car.y -= maxY - (WORLD_HEIGHT - 8) + 1;
        car.speed = -car.speed * 0.25;
      }
    } else {
      car.y -= maxY - bottomCurbY + 1;
      car.speed = -car.speed * 0.28;
      hitCurb = true;
    }
  }

  if (minX < 10) {
    car.x += 10 - minX + 1;
    car.speed = -car.speed * 0.25;
  } else if (maxX > WORLD_WIDTH - 10) {
    car.x -= maxX - (WORLD_WIDTH - 10) + 1;
    car.speed = -car.speed * 0.25;
  }

  if (hitCurb && curbCooldownRef.current <= 0) {
    curbCooldownRef.current = 0.9;
    events.push({
      obstacleId: 'street-curb',
      damageMillion: 2,
      message: 'رینگت مالید به جدول پیاده‌رو! +۲ میلیون تومان 🛞',
      isAlarm: false,
      isCone: false,
      isCurb: true,
    });
  }

  return events;
}

/**
 * Evaluates whether all 4 corners of the player car lie inside the parking bay,
 * angle aligns within ±15° (optionally bidirectional on roundabout stages), and speed is nearly stopped.
 */
export function evaluateParkingStatus(
  car: PlayerCarState,
  spot: ParkingSpotDef
): ParkingEvaluation {
  const corners = getObbCorners({
    x: car.x,
    y: car.y,
    length: PLAYER_CAR_LENGTH,
    width: PLAYER_CAR_WIDTH,
    heading: car.heading,
  });

  const halfL = spot.length / 2;
  const halfW = spot.width / 2;
  const cos = Math.cos(-spot.targetHeading);
  const sin = Math.sin(-spot.targetHeading);

  let cornersInside = 0;
  for (const c of corners) {
    const rx = c.x - spot.x;
    const ry = c.y - spot.y;
    const lx = rx * cos - ry * sin;
    const ly = rx * sin + ry * cos;
    if (lx >= -halfL && lx <= halfL && ly >= -halfW && ly <= halfW) {
      cornersInside += 1;
    }
  }
  const allCornersInside = cornersInside === 4;

  const forwardDiff = Math.abs(normalizeAngle(car.heading - spot.targetHeading));
  const reverseDiff = Math.abs(normalizeAngle(car.heading - (spot.targetHeading + Math.PI)));
  const angleDiff = spot.allowBidirectional ? Math.min(forwardDiff, reverseDiff) : forwardDiff;

  const angleErrorDeg = Math.round((angleDiff * 180) / Math.PI);
  const angleAligned = angleDiff <= PARK_ANGLE_TOLERANCE_RAD;
  const nearlyStopped = Math.abs(car.speed) <= PARK_SPEED_TOLERANCE;
  const ready = allCornersInside && angleAligned && nearlyStopped;

  let status: 'far' | 'near' | 'ready' = 'far';
  if (ready) {
    status = 'ready';
  } else if (allCornersInside && angleAligned) {
    status = 'near';
  } else if (cornersInside >= 2 && angleDiff <= PARK_ANGLE_TOLERANCE_RAD * 1.6) {
    status = 'near';
  }

  return {
    allCornersInside,
    angleAligned,
    nearlyStopped,
    ready,
    status,
    angleErrorDeg,
  };
}

export function getDrivingRank(totalDamageMillion: number): DrivingRank {
  if (totalDamageMillion === 0) {
    return {
      grade: 'S',
      title: 'شوماخرِ کوچه پس‌کوچه! 🏆',
      subtitle: 'بدون حتی یک خط و خش روی سپر بنز و لیموزین پارک کردی! شرکت بیمه برات کف زد!',
      stampText: 'تایید شد: دست‌فرمونِ طلایی!',
      accentColor: '#059669',
      badgeBg: '#ECFDF5',
    };
  }
  if (totalDamageMillion <= 18) {
    return {
      grade: 'A',
      title: 'راننده خونسرد و باکلاس 😎',
      subtitle: 'فقط یه دو تا خط کوچیک انداختی که با پولیش حل می‌شه — کارت عالی بود!',
      stampText: 'تایید شد: قابل اعتماد!',
      accentColor: '#0284C7',
      badgeBg: '#F0F9FF',
    };
  }
  if (totalDamageMillion <= 60) {
    return {
      grade: 'B',
      title: 'صاحب‌بیمه متعجب! 😅',
      subtitle: 'بالاخره تو همه ۵ تا جای پارک جا شدی، هرچند چند تا آینه وسط راه قربانی شدن!',
      stampText: 'تایید شد: با تخفیف بیمه!',
      accentColor: '#D97706',
      badgeBg: '#FFFBEB',
    };
  }
  return {
    grade: 'C',
    title: 'قاتل سپرها و دشمن بنزها! 💥',
    subtitle: 'هر ۵ مرحله رو رد کردی ولی صافکارهای محل برات بنر تشکر زدن!',
    stampText: 'هشدار: کنار بنز پارک نکن!',
    accentColor: '#DC2626',
    badgeBg: '#FEF2F2',
  };
}

export function isParallelParkCompleted(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(PARALLEL_PARK_COMPLETED_KEY) === 'true';
  } catch {
    return false;
  }
}

export function markParallelParkCompleted(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PARALLEL_PARK_COMPLETED_KEY, 'true');
  } catch {
    // Ignore storage errors
  }
}
