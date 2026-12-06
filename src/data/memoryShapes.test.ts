import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  MEMORY_SHAPES,
  evaluateDrawingAgainstShape,
  getArtCritique,
  getArtGalleryRank,
} from './memoryShapes.ts';

describe('memoryShapes & F1-score drawing evaluator', () => {
  it('defines all 6 challenges including a detailed 30+ point Iran map', () => {
    assert.equal(MEMORY_SHAPES.length, 6);
    const iranMap = MEMORY_SHAPES.find((s) => s.id === 'iran-map');
    assert.ok(iranMap);
    assert.ok(iranMap.referencePaths[0].length >= 35);
  });

  it('gives 0% with dot warning for tiny taps or empty strokes', () => {
    const circle = MEMORY_SHAPES[0];
    const dotRes = evaluateDrawingAgainstShape(
      [[{ x: 100, y: 100 }, { x: 104, y: 102 }]],
      circle.referencePaths
    );
    assert.equal(dotRes.score, 0);
    assert.equal(dotRes.tooShort, true);
    assert.ok(dotRes.critique.includes('نقطه'));
  });

  it('scores near 100% when user draws the reference shape shifted and scaled', () => {
    const iran = MEMORY_SHAPES[5];
    // Shift & scale Iran map to a completely different corner of the canvas
    const shifted = iran.referencePaths.map((path) =>
      path.map((pt) => ({ x: pt.x * 2.4 + 90, y: pt.y * 2.4 + 40 }))
    );
    const res = evaluateDrawingAgainstShape(shifted, iran.referencePaths);
    assert.equal(res.tooShort, false);
    assert.ok(res.score >= 95, `Expected >=95 for shifted/scaled exact shape, got ${res.score}`);
  });

  it('penalizes scribbling over the whole canvas (anti-cheat Precision check)', () => {
    const circle = MEMORY_SHAPES[0];
    const scribble: Array<{ x: number; y: number }> = [];
    for (let y = 20; y <= 220; y += 12) {
      scribble.push({ x: 20, y });
      scribble.push({ x: 220, y });
    }
    const res = evaluateDrawingAgainstShape([scribble], circle.referencePaths);
    assert.ok(res.score < 50, `Full-canvas scribble should score low, got ${res.score}`);
  });

  it('penalizes drawing only a tiny partial arc (anti-cheat Recall check)', () => {
    const circle = MEMORY_SHAPES[0];
    const quarterArc = circle.referencePaths[0].slice(0, 14).map((pt) => ({
      x: pt.x * 3,
      y: pt.y * 3,
    }));
    const res = evaluateDrawingAgainstShape([quarterArc], circle.referencePaths);
    assert.ok(res.score < 65, `Tiny quarter arc should not score high, got ${res.score}`);
  });

  it('returns appropriate Persian art critiques and gallery ranks', () => {
    assert.ok(getArtCritique(92).includes('پیکاسو'));
    assert.ok(getArtCritique(12).includes('موزه‌های هنر مدرن'));
    assert.equal(getArtGalleryRank(88, false).title, 'داوینچیِ ایران');
    assert.equal(getArtGalleryRank(50, false).title, 'نقاشِ چشم‌بسته');
    assert.equal(getArtGalleryRank(25, false).title, 'استاد هنر مدرنِ بی‌مفهوم');
  });
});
