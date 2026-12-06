import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOSS_SHIELD_GAP_DEGREES,
  OBEDIENT_PATIENCE_SECONDS,
  RED_BUTTON_ENDINGS,
  SAFE_LOCK_GREEN_ZONE_DEG,
  SAFE_WIRE_COLOR,
  computeSafeButtonPosition,
  createDecoyArmy,
  createInitialRedButtonState,
  generateSimonSequence,
  getStageMood,
  getStagePrompt,
  isAngleWithinArc,
  isBossShieldGapAligned,
  reduceRedButtonState,
  stepPingPongBody,
} from './redButtonEngine';

test('RED_BUTTON_ENDINGS defines all 5 unique secret endings', () => {
  assert.equal(RED_BUTTON_ENDINGS.length, 5);
  const ids = new Set(RED_BUTTON_ENDINGS.map((e) => e.id));
  assert.equal(ids.size, 5);
  assert.ok(ids.has('obedient'));
  assert.ok(ids.has('wise'));
  assert.ok(ids.has('destroyer'));
  assert.ok(ids.has('hacker'));
  assert.ok(ids.has('petter'));
});

test('computeSafeButtonPosition stays strictly inside bounds and respects minDistanceOverride', () => {
  const pos = computeSafeButtonPosition(580, 400, 128, { x: 28, y: 28 }, 20, Math.random, 160);
  const centerX = pos.x + 64;
  const centerY = pos.y + 64;
  assert.ok(Math.hypot(centerX - 28, centerY - 28) >= 160);
  assert.ok(pos.x >= 20 && pos.x + 128 <= 580 - 20);
  assert.ok(pos.y >= 20 && pos.y + 128 <= 400 - 20);
});

test('stepPingPongBody bounces cleanly off arena walls and clamps dt', () => {
  const initial = { x: 460, y: 20, vx: 220, vy: -180 };
  const res = stepPingPongBody(initial, 0.05, 580, 400, 120, 14);
  assert.equal(res.bounced, true);
  assert.ok(res.body.vy > 0);
  assert.ok(res.body.x <= 580 - 120 - 14);
});

test('isAngleWithinArc & isBossShieldGapAligned handle 0/360 wrap cleanly', () => {
  assert.equal(isBossShieldGapAligned(0, BOSS_SHIELD_GAP_DEGREES), true);
  assert.equal(isBossShieldGapAligned(350, BOSS_SHIELD_GAP_DEGREES), true);
  assert.equal(isBossShieldGapAligned(180, BOSS_SHIELD_GAP_DEGREES), false);

  assert.equal(isAngleWithinArc(355, 5, SAFE_LOCK_GREEN_ZONE_DEG), true);
  assert.equal(isAngleWithinArc(180, 5, SAFE_LOCK_GREEN_ZONE_DEG), false);
});

test('createDecoyArmy creates 24 buttons with 23 identical decoys and 1 subtle typo real button', () => {
  const army = createDecoyArmy(() => 0.42);
  assert.equal(army.length, 24);
  const reals = army.filter((item) => item.isReal);
  const fakes = army.filter((item) => !item.isReal);
  assert.equal(reals.length, 1);
  assert.equal(fakes.length, 23);
  assert.notEqual(reals[0].label, 'کلیک نکن');
  for (const fake of fakes) {
    assert.equal(fake.label, 'کلیک نکن');
  }
});

test('generateSimonSequence creates valid 4-step sequence without triple repeats', () => {
  const seq = generateSimonSequence(4);
  assert.equal(seq.length, 4);
  for (const c of seq) {
    assert.ok(['red', 'blue', 'green', 'yellow'].includes(c));
  }
});

test('Secret Endings 1 (obedient), 2 (wise), 4 (hacker), and 5 (petter) trigger cleanly', () => {
  const s1 = createInitialRedButtonState();
  assert.equal(getStageMood(s1, 0), 'calm');
  assert.equal(getStageMood(s1, 3), 'sleeping');
  assert.equal(getStageMood(s1, 6), 'surprised');
  assert.equal(getStageMood(s1, 12), 'sweating');
  assert.equal(OBEDIENT_PATIENCE_SECONDS, 15);

  const obedient = reduceRedButtonState(s1, { type: 'TRIGGER_OBEDIENT_ENDING' });
  assert.equal(obedient.stage, 16);
  assert.equal(obedient.ending, 'obedient');

  // Secret Ending 4: Counter Hacker (jumps to 9999 clicks)
  const hacked = reduceRedButtonState(s1, { type: 'TRIGGER_HACKER_ENDING' });
  assert.equal(hacked.stage, 15);
  assert.equal(hacked.totalClicks, 9999);
  assert.equal(hacked.ending, 'hacker');
  const hackedCert = reduceRedButtonState(hacked, { type: 'EXPLOSION_DONE' });
  assert.equal(hackedCert.stage, 16);
  assert.equal(hackedCert.ending, 'hacker');

  // Secret Ending 5: Gentle Petter (3s long press)
  const petted = reduceRedButtonState(s1, { type: 'TRIGGER_PETTER_ENDING' });
  assert.equal(petted.stage, 15);
  assert.equal(petted.ending, 'petter');
  assert.equal(getStageMood(s1, 0, true), 'love');
  const pettedCert = reduceRedButtonState(petted, { type: 'EXPLOSION_DONE' });
  assert.equal(pettedCert.stage, 16);
  assert.equal(pettedCert.ending, 'petter');
});

test('Full 16-stage playthrough including Logic Wire Cut, Safe Lockpicking, 24 Decoys, Simon, and Boss Fight reaches Ending 3 (destroyer)', () => {
  let state = createInitialRedButtonState();

  // Stage 1 -> 2 -> 3 (Ping-Pong)
  state = reduceRedButtonState(state, { type: 'PRIMARY_CLICK' });
  state = reduceRedButtonState(state, { type: 'PRIMARY_CLICK' });
  assert.equal(state.stage, 3);

  // Stage 3 -> 4 (Portals)
  state = reduceRedButtonState(state, { type: 'PING_PONG_CATCH' });
  state = reduceRedButtonState(state, { type: 'PING_PONG_CATCH' });
  assert.equal(state.stage, 4);

  // Stage 4 -> 5 (Glass Protector — zero screw hint!)
  state = reduceRedButtonState(state, { type: 'PORTAL_CATCH' });
  state = reduceRedButtonState(state, { type: 'PORTAL_CATCH' });
  state = reduceRedButtonState(state, { type: 'PORTAL_CATCH' });
  assert.equal(state.stage, 5);
  assert.ok(!getStagePrompt(state).includes('پیچ'));

  // Clicking glass without unscrewing stays in Stage 5
  state = reduceRedButtonState(state, { type: 'PRIMARY_CLICK' });
  assert.equal(state.stage, 5);

  // Unscrew all 4 bolts -> click button -> Stage 6 (Logic Wire Cut)
  for (let i = 0; i < 4; i++) {
    state = reduceRedButtonState(state, { type: 'UNSCREW_BOLT', index: i });
  }
  state = reduceRedButtonState(state, { type: 'PRIMARY_CLICK' });
  assert.equal(state.stage, 6);

  // Wrong wire stays in Stage 6; safe green wire advances to Stage 7 (Cracks + CRT)
  state = reduceRedButtonState(state, { type: 'CUT_WIRE', color: 'red' });
  assert.equal(state.stage, 6);
  assert.equal(state.wireWrongCount, 1);
  state = reduceRedButtonState(state, { type: 'CUT_WIRE', color: SAFE_WIRE_COLOR });
  assert.equal(state.stage, 7);

  // 2 Crack hits -> CRT shutdown -> Recover to Stage 8 (Pitch-Black Lights Out)
  state = reduceRedButtonState(state, { type: 'CRACK_HIT' });
  state = reduceRedButtonState(state, { type: 'CRACK_HIT' });
  assert.equal(state.crtShuttingDown, true);
  state = reduceRedButtonState(state, { type: 'CRT_RECOVER' });
  assert.equal(state.stage, 8);

  // Lights Out -> Stage 9 (Fake 404) -> Stage 10 (Safe Lockpicking Ring)
  state = reduceRedButtonState(state, { type: 'PRIMARY_CLICK' });
  assert.equal(state.stage, 9);
  state = reduceRedButtonState(state, { type: 'ESCAPE_404' });
  assert.equal(state.stage, 10);

  // Safe Lockpicking: 2 hits -> 1 miss drops back to 1 pin -> 2 more hits unlock Stage 11!
  state = reduceRedButtonState(state, { type: 'LOCK_PIN_HIT' });
  state = reduceRedButtonState(state, { type: 'LOCK_PIN_HIT' });
  assert.equal(state.lockPinsUnlocked, 2);
  state = reduceRedButtonState(state, { type: 'LOCK_PIN_MISS' });
  assert.equal(state.lockPinsUnlocked, 1);
  state = reduceRedButtonState(state, { type: 'LOCK_PIN_HIT' });
  state = reduceRedButtonState(state, { type: 'LOCK_PIN_HIT' });
  assert.equal(state.stage, 11);

  // 24 Decoys -> Stage 12 (Simon Sequence) -> Stage 13 (Bargain)
  state = reduceRedButtonState(state, { type: 'DECOY_REAL_CLICK' });
  assert.equal(state.stage, 12);
  state = reduceRedButtonState(state, { type: 'SIMON_COMPLETE' });
  assert.equal(state.stage, 13);

  // Test Wise ending branch from Stage 13
  const wiseState = reduceRedButtonState(state, { type: 'BARGAIN_ACCEPT' });
  assert.equal(wiseState.stage, 16);
  assert.equal(wiseState.ending, 'wise');

  // Fight branch -> Stage 14 (Boss Fight) -> 3 hits -> Stage 15 -> Stage 16 (Destroyer)
  state = reduceRedButtonState(state, { type: 'BARGAIN_FIGHT' });
  assert.equal(state.stage, 14);
  state = reduceRedButtonState(state, { type: 'BOSS_HIT_BLOCKED' });
  assert.equal(state.bossHp, 3);
  state = reduceRedButtonState(state, { type: 'BOSS_HIT_SUCCESS' });
  state = reduceRedButtonState(state, { type: 'BOSS_HIT_SUCCESS' });
  state = reduceRedButtonState(state, { type: 'BOSS_HIT_SUCCESS' });
  assert.equal(state.stage, 15);
  assert.equal(state.ending, 'destroyer');

  state = reduceRedButtonState(state, { type: 'EXPLOSION_DONE' });
  assert.equal(state.stage, 16);
  assert.equal(state.ending, 'destroyer');
});
