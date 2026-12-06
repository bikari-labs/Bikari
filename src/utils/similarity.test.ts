import test from 'node:test';
import assert from 'node:assert/strict';
import { cosineSimilarity, similarityToPercent } from './similarity';

test('cosineSimilarity handles identical, orthogonal, and empty vectors', () => {
  assert.ok(Math.abs(cosineSimilarity([1, 2, 3], [1, 2, 3]) - 1) < 1e-9);
  assert.equal(cosineSimilarity([1, 0], [0, 1]), 0);
  assert.equal(cosineSimilarity([], []), 0);
});

test('similarityToPercent clamps cosine into 0..100 integer range', () => {
  assert.equal(similarityToPercent(0.846), 85);
  assert.equal(similarityToPercent(-0.2), 0);
  assert.equal(similarityToPercent(1.2), 100);
});
