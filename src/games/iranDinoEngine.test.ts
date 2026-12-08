import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DINO_COMPLETED_SCORE,
  DINO_THEMES,
  GROUND_Y,
  IRAN_DINO_BEST_KEY,
  PLAYER_DUCK_H,
  PLAYER_STAND_H,
  POWERUP_DURATION_SEC,
  createInitialDinoState,
  getPlayerAabb,
  getTimeOfDayForScore,
  loadIranDinoBestScore,
  saveIranDinoBestScore,
  stepDinoSimulation,
  type DinoInput,
} from './iranDinoEngine';

const IDLE_INPUT: DinoInput = {
  jumpHeld: false,
  duckHeld: false,
  jumpJustPressed: false,
};

test('DINO_THEMES defines both home and school themes cleanly', () => {
  assert.equal(DINO_THEMES.home.id, 'home');
  assert.equal(DINO_THEMES.school.id, 'school');
  assert.equal(DINO_COMPLETED_SCORE, 250);
});

test('Variable-height jump and fast-fall physics work authentically', () => {
  const tapState = createInitialDinoState('home');
  const holdState = createInitialDinoState('home');

  // Initiate jump on both
  const r1 = stepDinoSimulation(
    tapState,
    { jumpHeld: true, duckHeld: false, jumpJustPressed: true },
    0.016,
    () => 0.5
  );
  const r2 = stepDinoSimulation(
    holdState,
    { jumpHeld: true, duckHeld: false, jumpJustPressed: true },
    0.016,
    () => 0.5
  );
  assert.equal(r1.justJumped, true);
  assert.equal(r2.justJumped, true);

  let tapMinY = tapState.player.y;
  let holdMinY = holdState.player.y;

  // Tap releases jump after 2 frames; hold keeps jump held for 14 frames
  for (let i = 0; i < 24; i++) {
    stepDinoSimulation(
      tapState,
      { jumpHeld: i < 1, duckHeld: false, jumpJustPressed: false },
      0.016,
      () => 0.5
    );
    stepDinoSimulation(
      holdState,
      { jumpHeld: i < 14, duckHeld: false, jumpJustPressed: false },
      0.016,
      () => 0.5
    );
    tapMinY = Math.min(tapMinY, tapState.player.y);
    holdMinY = Math.min(holdMinY, holdState.player.y);
  }

  // Holding jump produces a noticeably higher apex (lower Y) than a short tap
  assert.ok(holdMinY < tapMinY - 18, `Expected hold jump (${holdMinY}) higher than tap (${tapMinY})`);

  // Pressing duck mid-air fast-falls back to ground faster than normal fall
  const normalFall = createInitialDinoState('school');
  const fastFall = createInitialDinoState('school');
  stepDinoSimulation(normalFall, { jumpHeld: false, duckHeld: false, jumpJustPressed: true }, 0.016);
  stepDinoSimulation(fastFall, { jumpHeld: false, duckHeld: false, jumpJustPressed: true }, 0.016);
  for (let i = 0; i < 8; i++) {
    stepDinoSimulation(normalFall, IDLE_INPUT, 0.016);
    stepDinoSimulation(fastFall, { jumpHeld: false, duckHeld: true, jumpJustPressed: false }, 0.016);
  }
  assert.ok(fastFall.player.y > normalFall.player.y);
});

test('Ducking reduces player hitbox height cleanly so head-height aerial slippers miss', () => {
  const standState = createInitialDinoState('home');
  const duckState = createInitialDinoState('home');

  stepDinoSimulation(standState, IDLE_INPUT, 0.016);
  stepDinoSimulation(duckState, { jumpHeld: false, duckHeld: true, jumpJustPressed: false }, 0.016);

  const standBox = getPlayerAabb(standState.player);
  const duckBox = getPlayerAabb(duckState.player);

  assert.equal(duckState.player.isDucking, true);
  assert.ok(PLAYER_STAND_H > PLAYER_DUCK_H);
  assert.ok(duckBox.top > standBox.top + 15, 'Ducking hitbox top must sit significantly lower');

  // Place Mom's flying slipper right at head height (yBottom = GROUND_Y - 36)
  standState.obstacles.push({
    id: 99,
    kind: 'flying-slipper',
    isAerial: true,
    x: 118,
    yBottom: GROUND_Y - 36,
    width: 44,
    height: 26,
    spin: 0,
    variant: 0,
    smashed: false,
    smashVx: 0,
    smashVy: 0,
    smashSpin: 0,
    lossMessage: 'دمپایی خورد!',
  });
  duckState.obstacles.push({ ...standState.obstacles[0] });

  const standHit = stepDinoSimulation(standState, IDLE_INPUT, 0.016);
  const duckDodge = stepDinoSimulation(
    duckState,
    { jumpHeld: false, duckHeld: true, jumpJustPressed: false },
    0.016
  );

  assert.equal(standHit.crashed, true, 'Standing runner should get hit by head-height slipper');
  assert.equal(duckDodge.crashed, false, 'Ducking runner should dodge cleanly underneath');
});

test('Powerup grants 5s shield, smashes obstacles without losing, and home doubles score', () => {
  const homeState = createInitialDinoState('home');
  homeState.powerups.push({
    id: 1,
    theme: 'home',
    x: 115,
    yCenter: GROUND_Y - 30,
    width: 34,
    height: 30,
    bobPhase: 0,
    collected: false,
  });

  const pickRes = stepDinoSimulation(homeState, IDLE_INPUT, 0.016);
  assert.equal(pickRes.pickedPowerup, true);
  assert.ok(homeState.powerupTimer > POWERUP_DURATION_SEC - 0.1);

  // Place Dad obstacle directly on runner while shielded
  homeState.obstacles.push({
    id: 2,
    kind: 'dad-newspaper',
    isAerial: false,
    x: 115,
    yBottom: GROUND_Y,
    width: 52,
    height: 54,
    spin: 0,
    variant: 0,
    smashed: false,
    smashVx: 0,
    smashVy: 0,
    smashSpin: 0,
    lossMessage: 'بابا!',
  });

  const smashRes = stepDinoSimulation(homeState, IDLE_INPUT, 0.016);
  assert.equal(smashRes.smashedObstacle, true);
  assert.equal(smashRes.crashed, false);
  assert.equal(homeState.status, 'playing');

  // Verify 2x score multiplier in home theme vs normal unshielded run
  const plainHome = createInitialDinoState('home');
  plainHome.nextObstacleInPx = 9999;
  homeState.nextObstacleInPx = 9999;
  const beforeShieldedScore = homeState.score;
  stepDinoSimulation(homeState, IDLE_INPUT, 0.05);
  stepDinoSimulation(plainHome, IDLE_INPUT, 0.05);
  const shieldedDelta = homeState.score - beforeShieldedScore;
  assert.ok(shieldedDelta > plainHome.score * 1.8);
});

test('Time of day cycles day -> sunset -> night -> day every 500 points', () => {
  assert.equal(getTimeOfDayForScore(0), 'day');
  assert.equal(getTimeOfDayForScore(499), 'day');
  assert.equal(getTimeOfDayForScore(500), 'sunset');
  assert.equal(getTimeOfDayForScore(1000), 'night');
  assert.equal(getTimeOfDayForScore(1500), 'day');
});

test('Shared high score persists in one unified key across themes', () => {
  const store = new Map<string, string>();
  const prevWindow = (globalThis as { window?: unknown }).window;
  (globalThis as { window?: unknown }).window = {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
    },
  };

  try {
    assert.equal(loadIranDinoBestScore(), 0);
    assert.equal(saveIranDinoBestScore(412), 412);
    assert.equal(store.get(IRAN_DINO_BEST_KEY), '412');
    assert.equal(saveIranDinoBestScore(180), 412);
    assert.equal(loadIranDinoBestScore(), 412);
  } finally {
    if (prevWindow === undefined) {
      delete (globalThis as { window?: unknown }).window;
    } else {
      (globalThis as { window?: unknown }).window = prevWindow;
    }
  }
});
