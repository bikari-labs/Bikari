import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EASTER_EGGS_LIST,
  isAllEasterEggsFound,
  matchSecretKeywordBuffer,
  unlockEasterEgg,
  type EasterEggId,
} from './easterEggs';

test('EASTER_EGGS_LIST defines exactly 5 unique secret eggs with Persian clues', () => {
  assert.equal(EASTER_EGGS_LIST.length, 5);
  const ids = new Set(EASTER_EGGS_LIST.map((e) => e.id));
  assert.equal(ids.size, 5);
  for (const egg of EASTER_EGGS_LIST) {
    assert.ok(egg.title.length > 0);
    assert.ok(egg.clue.length > 0);
    assert.ok(egg.discoveredText.length > 0);
  }
});

test('unlockEasterEgg deduplicates discoveries and detects full 5/5 completion', () => {
  let state: EasterEggId[] = [];
  const first = unlockEasterEgg(state, 'logo-breaker');
  assert.equal(first.newlyDiscovered, true);
  assert.equal(first.discovered.length, 1);
  state = first.discovered;

  const duplicate = unlockEasterEgg(state, 'logo-breaker');
  assert.equal(duplicate.newlyDiscovered, false);
  assert.equal(duplicate.discovered.length, 1);

  for (const id of ['cheat-hunter', 'zero-gravity', 'tea-regular', 'keen-spotter'] as EasterEggId[]) {
    state = unlockEasterEgg(state, id).discovered;
  }
  assert.equal(state.length, 5);
  assert.equal(isAllEasterEggsFound(state), true);
});

test('matchSecretKeywordBuffer detects English bikari and Persian بیکاری cleanly', () => {
  assert.equal(matchSecretKeywordBuffer('xxxbikari'), true);
  assert.equal(matchSecretKeywordBuffer('BiKaRi'), true);
  assert.equal(matchSecretKeywordBuffer('سلام بیکاری'), true);
  assert.equal(matchSecretKeywordBuffer('بيكاري'), true);
  assert.equal(matchSecretKeywordBuffer('bikar'), false);
  assert.equal(matchSecretKeywordBuffer('hello'), false);
});
