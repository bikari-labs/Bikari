export const IRAN_DINO_COMPLETED_KEY = 'bikari_iran_dino_completed';
export const IRAN_DINO_BEST_KEY = 'bikari_iran_dino_best';
const LEGACY_BEST_HOME_KEY = 'bikari_iran_dino_best_home';
const LEGACY_BEST_SCHOOL_KEY = 'bikari_iran_dino_best_school';

export const DINO_COMPLETED_SCORE = 250;

export const WORLD_WIDTH = 860;
export const WORLD_HEIGHT = 340;
export const GROUND_Y = 278;
export const PLAYER_X = 112;

export const PLAYER_STAND_W = 42;
export const PLAYER_STAND_H = 58;
export const PLAYER_DUCK_W = 54;
export const PLAYER_DUCK_H = 30;

export const JUMP_INITIAL_VY = -620;
export const GRAVITY = 2250;
export const HOLD_GRAVITY_FACTOR = 0.56;
export const FAST_FALL_GRAVITY = 5200;

export const INITIAL_SPEED = 335; // px/s
export const MAX_SPEED = 740; // px/s
export const SPEED_ACCEL_PER_SEC = 8.2;
export const POWERUP_DURATION_SEC = 5.0;
export const SCORE_RATE_PER_PX = 0.032; // ~10.7 pts/sec initially, faster at high speeds

export type DinoThemeId = 'home' | 'school';

export type ObstacleKind =
  | 'dad-newspaper'
  | 'carpet-tea'
  | 'vacuum-cleaner'
  | 'flying-slipper'
  | 'nazem-ruler'
  | 'books-backpack'
  | 'bench-trash'
  | 'plastic-ball'
  | 'paper-plane';

export interface DinoThemeConfig {
  id: DinoThemeId;
  title: string;
  shortTitle: string;
  subtitle: string;
  badgeText: string;
  accentColor: string;
  bgTint: string;
  borderTint: string;
  powerupName: string;
  powerupEffectText: string;
}

export const DINO_THEMES: Record<DinoThemeId, DinoThemeConfig> = {
  home: {
    id: 'home',
    title: 'خونه مامان و بابا',
    shortTitle: 'خونه مامان و بابا',
    subtitle: 'فرار از دمپایی ابری مامان، روزنامه بابا و جاروبرقی وسط سالن!',
    badgeText: 'سپر طلایی + ۲× امتیاز با عیدی لای کتاب',
    accentColor: '#E11D48',
    bgTint: '#FFF1F2',
    borderTint: '#FECDD3',
    powerupName: 'عیدی تاشده لای کتاب',
    powerupEffectText: 'سپر طلایی + امتیاز ۲×',
  },
  school: {
    id: 'school',
    title: 'زنگ تفریح مدرسه',
    shortTitle: 'زنگ تفریح مدرسه',
    subtitle: 'فرار از آقای ناظم با خط‌کش، توپ دولایه و تپه کتاب‌های درسی!',
    badgeText: 'سرعت توربو + شکستن موانع با کیک دوقلو و آبمیوه',
    accentColor: '#0284C7',
    bgTint: '#F0F9FF',
    borderTint: '#BAE6FD',
    powerupName: 'کیک دوقلو و آبمیوه',
    powerupEffectText: 'توربو + شکستن موانع',
  },
};

export interface DinoPlayerState {
  y: number; // bottom Y (GROUND_Y when on ground)
  vy: number;
  grounded: boolean;
  isDucking: boolean;
  wasJumpHeld: boolean;
  runPhase: number;
  squashX: number;
  squashY: number;
}

export interface DinoObstacle {
  id: number;
  kind: ObstacleKind;
  isAerial: boolean;
  x: number;
  yBottom: number;
  width: number;
  height: number;
  spin: number;
  variant: number;
  smashed: boolean;
  smashVx: number;
  smashVy: number;
  smashSpin: number;
  lossMessage: string;
}

export interface DinoPowerup {
  id: number;
  theme: DinoThemeId;
  x: number;
  yCenter: number;
  width: number;
  height: number;
  bobPhase: number;
  collected: boolean;
}

export interface DinoInput {
  jumpHeld: boolean;
  duckHeld: boolean;
  jumpJustPressed: boolean;
}

export type TimeOfDay = 'day' | 'sunset' | 'night';

export interface DinoSimulationState {
  theme: DinoThemeId;
  player: DinoPlayerState;
  obstacles: DinoObstacle[];
  powerups: DinoPowerup[];
  speed: number;
  distancePx: number;
  score: number;
  lastMilestone: number;
  powerupTimer: number;
  nextObstacleInPx: number;
  nextPowerupInPx: number;
  nextEntityId: number;
  status: 'playing' | 'gameover';
  lossMessage: string;
  hitKind: ObstacleKind | null;
}

export interface AabbRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface StepResult {
  milestoneReached: number | null;
  pickedPowerup: boolean;
  smashedObstacle: boolean;
  crashed: boolean;
  justJumped: boolean;
  justLanded: boolean;
}

export function createInitialDinoState(theme: DinoThemeId): DinoSimulationState {
  return {
    theme,
    player: {
      y: GROUND_Y,
      vy: 0,
      grounded: true,
      isDucking: false,
      wasJumpHeld: false,
      runPhase: 0,
      squashX: 1,
      squashY: 1,
    },
    obstacles: [],
    powerups: [],
    speed: INITIAL_SPEED,
    distancePx: 0,
    score: 0,
    lastMilestone: 0,
    powerupTimer: 0,
    nextObstacleInPx: 340,
    nextPowerupInPx: 1450,
    nextEntityId: 1,
    status: 'playing',
    lossMessage: '',
    hitKind: null,
  };
}

export function getPlayerAabb(player: DinoPlayerState): AabbRect {
  const w = player.isDucking ? PLAYER_DUCK_W : PLAYER_STAND_W;
  const h = player.isDucking ? PLAYER_DUCK_H : PLAYER_STAND_H;
  // Forgiving inner hitbox inset so near-misses feel fair and responsive
  const padX = 7;
  const padTop = player.isDucking ? 4 : 6;
  const padBottom = 2;
  return {
    left: PLAYER_X + padX,
    right: PLAYER_X + w - padX,
    top: player.y - h + padTop,
    bottom: player.y - padBottom,
  };
}

export function getObstacleAabb(obs: DinoObstacle): AabbRect {
  const padX = obs.isAerial ? 5 : 6;
  const padY = obs.isAerial ? 4 : 5;
  return {
    left: obs.x + padX,
    right: obs.x + obs.width - padX,
    top: obs.yBottom - obs.height + padY,
    bottom: obs.yBottom - padY,
  };
}

export function rectsOverlap(a: AabbRect, b: AabbRect): boolean {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

export function getTimeOfDayForScore(score: number): TimeOfDay {
  const cycle = Math.floor(Math.max(0, score) / 500) % 3;
  if (cycle === 1) return 'sunset';
  if (cycle === 2) return 'night';
  return 'day';
}

function pickRandom<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.min(arr.length - 1, Math.floor(rng() * arr.length))];
}

function buildObstacle(
  id: number,
  theme: DinoThemeId,
  score: number,
  rng: () => number
): DinoObstacle {
  const spawnAerial = score >= 60 && rng() < (score >= 300 ? 0.36 : 0.27);

  if (theme === 'home') {
    if (spawnAerial) {
      // Mom's spinning cloud slipper at varied aerial heights (mid = duckable/jumpable, high = run under)
      const heightBand = score >= 350 && rng() < 0.38 ? 'high' : 'head';
      const yBottom = heightBand === 'high' ? GROUND_Y - 68 : GROUND_Y - 36;
      const slipperMsgs = [
        'دمپایی ابری مامان با دقت ۱۰۰٪ خورد تو هدفت! 🩴',
        'رادار مامان قفل کرد روت — دمپایی ابری جاخالی نداد! 🩴',
      ];
      return {
        id,
        kind: 'flying-slipper',
        isAerial: true,
        x: WORLD_WIDTH + 40,
        yBottom,
        width: 44,
        height: 26,
        spin: 0,
        variant: rng() > 0.5 ? 1 : 0,
        smashed: false,
        smashVx: 0,
        smashVy: 0,
        smashSpin: 0,
        lossMessage: pickRandom(slipperMsgs, rng),
      };
    }

    const groundRoll = rng();
    if (groundRoll < 0.36) {
      return {
        id,
        kind: 'dad-newspaper',
        isAerial: false,
        x: WORLD_WIDTH + 40,
        yBottom: GROUND_Y,
        width: 52,
        height: 54,
        spin: 0,
        variant: rng() > 0.5 ? 1 : 0, // 0 = newspaper, 1 = TV remote
        smashed: false,
        smashVx: 0,
        smashVy: 0,
        smashSpin: 0,
        lossMessage: 'پات رفت رو روزنامه بابا! الان عصبانی می‌شه! 👨🏻',
      };
    }
    if (groundRoll < 0.68) {
      return {
        id,
        kind: 'carpet-tea',
        isAerial: false,
        x: WORLD_WIDTH + 40,
        yBottom: GROUND_Y,
        width: 56,
        height: 36,
        spin: 0,
        variant: Math.floor(rng() * 2),
        smashed: false,
        smashVx: 0,
        smashVy: 0,
        smashSpin: 0,
        lossMessage: 'سینی چای چپه شد! 🍵',
      };
    }
    return {
      id,
      kind: 'vacuum-cleaner',
      isAerial: false,
      x: WORLD_WIDTH + 40,
      yBottom: GROUND_Y,
      width: 62,
      height: 40,
      spin: 0,
      variant: 0,
      smashed: false,
      smashVx: 0,
      smashVy: 0,
      smashSpin: 0,
      lossMessage: 'پات گیر کرد به شلنگ جاروبرقی و با سر رفتی تو مبل! 🧹',
    };
  }

  // Theme 2: School Recess
  if (spawnAerial) {
    const isPlane = rng() < 0.45;
    const heightBand = score >= 350 && rng() < 0.35 ? 'high' : 'head';
    const yBottom = heightBand === 'high' ? GROUND_Y - 68 : GROUND_Y - 36;
    if (isPlane) {
      return {
        id,
        kind: 'paper-plane',
        isAerial: true,
        x: WORLD_WIDTH + 40,
        yBottom,
        width: 44,
        height: 22,
        spin: 0,
        variant: 0,
        smashed: false,
        smashVx: 0,
        smashVy: 0,
        smashSpin: 0,
        lossMessage: 'موشک کاغذیِ مشق ریاضی رفت تو چشمت! ✈️',
      };
    }
    return {
      id,
      kind: 'plastic-ball',
      isAerial: true,
      x: WORLD_WIDTH + 40,
      yBottom,
      width: 36,
      height: 34,
      spin: 0,
      variant: 0,
      smashed: false,
      smashVx: 0,
      smashVy: 0,
      smashSpin: 0,
      lossMessage: 'توپ دولایه خورد وسط صورتت! ⚽',
    };
  }

  const schoolRoll = rng();
  if (schoolRoll < 0.38) {
    return {
      id,
      kind: 'nazem-ruler',
      isAerial: false,
      x: WORLD_WIDTH + 40,
      yBottom: GROUND_Y,
      width: 46,
      height: 62,
      spin: 0,
      variant: 0,
      smashed: false,
      smashVx: 0,
      smashVy: 0,
      smashSpin: 0,
      lossMessage: 'آقای ناظم مچت رو گرفت! برو صف اول وایسا! 📏',
    };
  }
  if (schoolRoll < 0.7) {
    return {
      id,
      kind: 'books-backpack',
      isAerial: false,
      x: WORLD_WIDTH + 40,
      yBottom: GROUND_Y,
      width: 52,
      height: 44,
      spin: 0,
      variant: 0,
      smashed: false,
      smashVx: 0,
      smashVy: 0,
      smashSpin: 0,
      lossMessage: 'تپه کتاب‌های درسی پخش حیاط شد — زنگ خورد و نرسیدی سر کلاس! 🔔',
    };
  }
  return {
    id,
    kind: 'bench-trash',
    isAerial: false,
    x: WORLD_WIDTH + 40,
    yBottom: GROUND_Y,
    width: 64,
    height: 38,
    spin: 0,
    variant: 0,
    smashed: false,
    smashVx: 0,
    smashVy: 0,
    smashSpin: 0,
    lossMessage: 'زنگ خورد و هنوز نرسیدی سر کلاس! سطل آبی هم چپه شد! 🔔',
  };
}

/**
 * Advances the entire Dino simulation by one clamped frame (`rawDt <= 0.05s`).
 * Pure deterministic function given `rng` — easy to test and decouple from Canvas/React.
 */
export function stepDinoSimulation(
  state: DinoSimulationState,
  input: DinoInput,
  rawDt: number,
  rng: () => number = Math.random
): StepResult {
  const result: StepResult = {
    milestoneReached: null,
    pickedPowerup: false,
    smashedObstacle: false,
    crashed: false,
    justJumped: false,
    justLanded: false,
  };

  if (state.status !== 'playing') {
    return result;
  }

  const dt = Math.max(0, Math.min(0.05, rawDt));
  const player = state.player;

  // 1. Duck / Crouch state
  player.isDucking = input.duckHeld && player.grounded;

  // 2. Variable-Height Jump + Fast Fall
  if ((input.jumpJustPressed || input.jumpHeld) && player.grounded && !input.duckHeld) {
    player.vy = JUMP_INITIAL_VY;
    player.grounded = false;
    player.isDucking = false;
    player.squashX = 0.84;
    player.squashY = 1.18;
    result.justJumped = true;
  }

  // Early release cut for short crisp hops
  if (!player.grounded && player.wasJumpHeld && !input.jumpHeld && player.vy < -220) {
    player.vy *= 0.58;
  }
  player.wasJumpHeld = input.jumpHeld;

  if (!player.grounded) {
    let effGravity = GRAVITY;
    if (input.duckHeld) {
      effGravity = FAST_FALL_GRAVITY;
      if (player.vy < 180) {
        player.vy = Math.max(player.vy, 180);
      }
    } else if (input.jumpHeld && player.vy < -100) {
      effGravity = GRAVITY * HOLD_GRAVITY_FACTOR;
    }

    player.vy += effGravity * dt;
    player.y += player.vy * dt;

    if (player.y >= GROUND_Y) {
      player.y = GROUND_Y;
      player.vy = 0;
      player.grounded = true;
      player.isDucking = input.duckHeld;
      player.squashX = 1.22;
      player.squashY = 0.78;
      result.justLanded = true;
    }
  }

  // Relax squash-and-stretch cleanly back toward 1.0
  const squashDecay = Math.min(1, dt * 12);
  player.squashX += (1 - player.squashX) * squashDecay;
  player.squashY += (1 - player.squashY) * squashDecay;

  // 3. Speed Progression & Active Powerup Modifiers
  state.speed = Math.min(MAX_SPEED, state.speed + SPEED_ACCEL_PER_SEC * dt);
  if (state.powerupTimer > 0) {
    state.powerupTimer = Math.max(0, state.powerupTimer - dt);
  }
  const hasShield = state.powerupTimer > 0;
  const speedMultiplier = hasShield && state.theme === 'school' ? 1.32 : 1.0;
  const scoreMultiplier = hasShield && state.theme === 'home' ? 2 : 1;

  const moveDx = state.speed * speedMultiplier * dt;
  state.distancePx += moveDx;
  player.runPhase += moveDx * 0.048;

  // Score calculation + 500-point milestones
  const nextScoreFloat = state.score + moveDx * SCORE_RATE_PER_PX * scoreMultiplier;
  state.score = nextScoreFloat;
  const roundedScore = Math.floor(state.score);
  const currentMilestone = Math.floor(roundedScore / 500) * 500;
  if (currentMilestone >= 500 && currentMilestone > state.lastMilestone) {
    state.lastMilestone = currentMilestone;
    result.milestoneReached = currentMilestone;
  }

  // 4. Spawn Obstacles with fair speed-scaled spacing
  state.nextObstacleInPx -= moveDx;
  if (state.nextObstacleInPx <= 0) {
    const obs = buildObstacle(state.nextEntityId++, state.theme, roundedScore, rng);
    state.obstacles.push(obs);

    const minGap = Math.max(255, state.speed * 0.66);
    const maxGap = Math.max(410, state.speed * 1.15);
    state.nextObstacleInPx = minGap + rng() * (maxGap - minGap);
  }

  // 5. Spawn Powerups periodically (away from immediate obstacle overlap)
  state.nextPowerupInPx -= moveDx;
  if (state.nextPowerupInPx <= 0) {
    const lastObs = state.obstacles[state.obstacles.length - 1];
    const safeOffset = lastObs && lastObs.x > WORLD_WIDTH - 90 ? 150 : 40;
    state.powerups.push({
      id: state.nextEntityId++,
      theme: state.theme,
      x: WORLD_WIDTH + safeOffset,
      yCenter: rng() > 0.45 ? GROUND_Y - 76 : GROUND_Y - 34,
      width: 34,
      height: 30,
      bobPhase: rng() * Math.PI * 2,
      collected: false,
    });
    state.nextPowerupInPx = 1550 + rng() * 900;
  }

  // 6. Move Obstacles & Powerups + Collision Checks
  const playerBox = getPlayerAabb(player);

  for (const p of state.powerups) {
    p.x -= moveDx;
    p.bobPhase += dt * 4.6;
    if (!p.collected) {
      const pRect: AabbRect = {
        left: p.x - 4,
        right: p.x + p.width + 4,
        top: p.yCenter - p.height / 2 - 4,
        bottom: p.yCenter + p.height / 2 + 4,
      };
      if (rectsOverlap(playerBox, pRect)) {
        p.collected = true;
        state.powerupTimer = POWERUP_DURATION_SEC;
        result.pickedPowerup = true;
      }
    }
  }
  state.powerups = state.powerups.filter((p) => !p.collected && p.x + p.width > -50);

  for (const obs of state.obstacles) {
    if (obs.smashed) {
      obs.x += obs.smashVx * dt;
      obs.yBottom += obs.smashVy * dt;
      obs.smashVy += 1400 * dt;
      obs.spin += obs.smashSpin * dt;
      continue;
    }

    const obsSpeedMult = obs.isAerial ? 1.16 : 1.0;
    obs.x -= moveDx * obsSpeedMult;
    if (obs.kind === 'flying-slipper') {
      obs.spin += dt * 15;
    } else if (obs.kind === 'plastic-ball') {
      obs.spin -= dt * 11;
    } else if (obs.kind === 'paper-plane') {
      obs.yBottom += Math.sin(obs.x * 0.03) * 18 * dt;
    }

    const obsBox = getObstacleAabb(obs);
    if (rectsOverlap(playerBox, obsBox)) {
      if (hasShield) {
        obs.smashed = true;
        obs.smashVx = 380 + rng() * 140;
        obs.smashVy = -420 - rng() * 120;
        obs.smashSpin = (rng() > 0.5 ? 1 : -1) * 14;
        result.smashedObstacle = true;
      } else {
        state.status = 'gameover';
        state.lossMessage = obs.lossMessage;
        state.hitKind = obs.kind;
        result.crashed = true;
        break;
      }
    }
  }

  state.obstacles = state.obstacles.filter(
    (o) => o.x + o.width > -80 && o.yBottom < WORLD_HEIGHT + 120
  );

  return result;
}

export function isIranDinoCompleted(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(IRAN_DINO_COMPLETED_KEY) === 'true';
  } catch {
    return false;
  }
}

export function markIranDinoCompleted(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(IRAN_DINO_COMPLETED_KEY, 'true');
  } catch {
    // Ignore storage errors
  }
}

function parseStoredScore(raw: string | null): number {
  const parsed = raw ? Number.parseInt(raw, 10) : 0;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

export function loadIranDinoBestScore(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const shared = parseStoredScore(window.localStorage.getItem(IRAN_DINO_BEST_KEY));
    const legacyHome = parseStoredScore(window.localStorage.getItem(LEGACY_BEST_HOME_KEY));
    const legacySchool = parseStoredScore(window.localStorage.getItem(LEGACY_BEST_SCHOOL_KEY));
    return Math.max(shared, legacyHome, legacySchool);
  } catch {
    return 0;
  }
}

export function saveIranDinoBestScore(score: number): number {
  const clean = Math.max(0, Math.floor(score));
  const current = loadIranDinoBestScore();
  const nextBest = Math.max(current, clean);
  if (typeof window !== 'undefined' && nextBest > current) {
    try {
      window.localStorage.setItem(IRAN_DINO_BEST_KEY, String(nextBest));
    } catch {
      // Ignore storage errors
    }
  }
  return nextBest;
}
