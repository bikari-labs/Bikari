import assert from 'node:assert/strict';
import test from 'node:test';
import {
  FIND_CROWD_LEVELS,
  TARGET_HIT_RADIUS,
  WRONG_CLICK_PENALTY_SEC,
  computeCrowdSummary,
  computeStageScore,
  evaluateCrowdClick,
  getEagleEyeRank,
  spawnCrowdForLevel,
  stepCrowdEntities,
} from './findCrowdEngine';

function createSeededRng(seed = 42): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0xffffffff;
  };
}

test('FIND_CROWD_LEVELS defines 8 distinct escalating levels with exact crowd counts', () => {
  assert.equal(FIND_CROWD_LEVELS.length, 8);
  const expectedCounts = [25, 45, 65, 80, 90, 110, 130, 160];
  const ids = new Set<string>();

  FIND_CROWD_LEVELS.forEach((level, idx) => {
    assert.equal(level.stageNumber, idx + 1);
    assert.equal(level.entityCount, expectedCounts[idx]);
    assert.ok(level.timeLimitSec >= 20 && level.timeLimitSec <= 25);
    assert.ok(!ids.has(level.id));
    ids.add(level.id);
  });

  // Level 5 is the flashlight patrol stage
  assert.equal(FIND_CROWD_LEVELS[4].isFlashlight, true);
  assert.equal(FIND_CROWD_LEVELS[0].isFlashlight, false);
});

test('spawnCrowdForLevel creates exact entity counts with 1 target in upper-middle draw layer', () => {
  const rng = createSeededRng(101);
  for (const level of FIND_CROWD_LEVELS) {
    const entities = spawnCrowdForLevel(level, 820, 500, rng);
    assert.equal(entities.length, level.entityCount);

    const targets = entities.filter((e) => e.isTarget);
    assert.equal(targets.length, 1);

    // Ensure target is in upper-middle layer (~88%), never buried at index 0
    const targetIdx = entities.findIndex((e) => e.isTarget);
    assert.ok(targetIdx >= Math.floor(level.entityCount * 0.8));

    // All entities strictly inside arena bounds
    for (const e of entities) {
      assert.ok(e.x >= 20 && e.x <= 800);
      assert.ok(e.y >= 20 && e.y <= 480);
    }
  }
});

test('stepCrowdEntities moves entities smoothly, reflects off walls, and keeps Level 4 lanes axis-aligned', () => {
  const rng = createSeededRng(77);
  const laneLevel = FIND_CROWD_LEVELS[3]; // Stage 4: Rush hour lanes
  const cars = spawnCrowdForLevel(laneLevel, 700, 440, rng);

  for (const car of cars) {
    // Either vx or vy must be 0 in lane mode
    assert.ok(car.vx === 0 || car.vy === 0);
  }

  for (let frame = 0; frame < 40; frame++) {
    stepCrowdEntities(cars, laneLevel, 0.016, frame * 0.016, 700, 440, rng);
  }

  for (const car of cars) {
    assert.ok(car.x >= laneLevel.baseRadius && car.x <= 700 - laneLevel.baseRadius);
    assert.ok(car.y >= laneLevel.baseRadius && car.y <= 440 - laneLevel.baseRadius);
    assert.ok(car.vx === 0 || car.vy === 0);
  }
});

test('evaluateCrowdClick prioritizes target within generous 30px hitbox even beside decoys and applies 3s miss penalty', () => {
  const rng = createSeededRng(55);
  const level = FIND_CROWD_LEVELS[0];
  const entities = spawnCrowdForLevel(level, 700, 440, rng);
  const target = entities.find((e) => e.isTarget)!;

  // Move a decoy right next to target to test priority fairness
  const decoy = entities.find((e) => !e.isTarget)!;
  decoy.x = target.x + 10;
  decoy.y = target.y + 8;

  // Click within 28px of target (even if slightly closer to decoy) -> HIT!
  const hitRes = evaluateCrowdClick(target.x + 18, target.y + 12, entities, TARGET_HIT_RADIUS);
  assert.equal(hitRes.hitTarget, true);
  assert.equal(hitRes.penaltySec, 0);

  // Click far away -> MISS with 3s penalty
  const farX = target.x > 350 ? 40 : 660;
  const farY = target.y > 220 ? 40 : 400;
  const missRes = evaluateCrowdClick(farX, farY, entities, TARGET_HIT_RADIUS);
  assert.equal(missRes.hitTarget, false);
  assert.equal(missRes.penaltySec, WRONG_CLICK_PENALTY_SEC);
});

test('computeStageScore, computeCrowdSummary, and getEagleEyeRank calculate accurate scores and Persian ranks', () => {
  const s1Fast = computeStageScore(0, 15.0);
  const s1Slow = computeStageScore(0, 2.0);
  assert.ok(s1Fast > s1Slow);
  assert.equal(s1Fast, 200 + 375);

  const perfectRecords = FIND_CROWD_LEVELS.map((lvl, idx) => ({
    stageIndex: idx,
    found: true,
    timeTakenSec: 5.5,
    remainingSec: lvl.timeLimitSec - 5.5,
    score: computeStageScore(idx, lvl.timeLimitSec - 5.5),
    wrongClicks: 0,
  }));

  const perfectSummary = computeCrowdSummary(perfectRecords);
  assert.equal(perfectSummary.foundCount, 8);
  assert.equal(perfectSummary.accuracyPct, 100);
  assert.equal(perfectSummary.avgSpeedSec, 5.5);
  assert.equal(perfectSummary.rank.grade, 'S');
  assert.ok(perfectSummary.rank.title.includes('عقاب'));

  const lowRank = getEagleEyeRank(3, 14.2, 40);
  assert.equal(lowRank.grade, 'C');
  assert.ok(lowRank.title.includes('عینک'));
});
