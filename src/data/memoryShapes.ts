export const DRAW_MEMORY_COMPLETED_KEY = 'bikari_draw_memory_completed';

export interface Point2D {
  x: number;
  y: number;
}

export interface StrokePath {
  points: Point2D[];
  color?: string;
  width?: number;
}

export interface MemoryShapeChallenge {
  id: string;
  index: number;
  title: string;
  emoji: string;
  subtitle: string;
  /** Reference paths normalized in 0..100 x 0..100 coordinate space */
  referencePaths: readonly (readonly Point2D[])[];
}

export interface BoundingBox {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  width: number;
  height: number;
}

export interface EvaluationResult {
  score: number;
  precision: number;
  recall: number;
  aspectFactor: number;
  tooShort: boolean;
  critique: string;
  userBox: BoundingBox | null;
  refBox: BoundingBox;
}

export interface ArtGalleryRank {
  title: string;
  subtitle: string;
}

export function isDrawMemoryCompleted(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(DRAW_MEMORY_COMPLETED_KEY) === 'true';
  } catch {
    return false;
  }
}

export function markDrawMemoryCompleted(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DRAW_MEMORY_COMPLETED_KEY, 'true');
  } catch {
    // Ignore storage quota errors
  }
}

function createCirclePath(cx: number, cy: number, r: number, segments = 64): Point2D[] {
  const pts: Point2D[] = [];
  for (let i = 0; i <= segments; i++) {
    const theta = (i / segments) * Math.PI * 2;
    pts.push({
      x: cx + Math.cos(theta) * r,
      y: cy + Math.sin(theta) * r,
    });
  }
  return pts;
}

function sampleCubicBezier(
  p0: Point2D,
  p1: Point2D,
  p2: Point2D,
  p3: Point2D,
  steps = 20
): Point2D[] {
  const pts: Point2D[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const mt = 1 - t;
    pts.push({
      x:
        mt * mt * mt * p0.x +
        3 * mt * mt * t * p1.x +
        3 * mt * t * t * p2.x +
        t * t * t * p3.x,
      y:
        mt * mt * mt * p0.y +
        3 * mt * mt * t * p1.y +
        3 * mt * t * t * p2.y +
        t * t * t * p3.y,
    });
  }
  return pts;
}

function buildNikeSwooshPath(): Point2D[] {
  // Iconic Swoosh silhouette in 0..100 space
  const upperArc = sampleCubicBezier(
    { x: 25, y: 31 },
    { x: 11, y: 50 },
    { x: 19, y: 63 },
    { x: 35, y: 57 },
    18
  );
  const topTail = sampleCubicBezier(
    { x: 35, y: 57 },
    { x: 54, y: 50 },
    { x: 74, y: 42 },
    { x: 93, y: 33 },
    18
  );
  const bottomTail = sampleCubicBezier(
    { x: 93, y: 33 },
    { x: 64, y: 52 },
    { x: 39, y: 70 },
    { x: 21, y: 71 },
    20
  );
  const leftHook = sampleCubicBezier(
    { x: 21, y: 71 },
    { x: 4, y: 71 },
    { x: 7, y: 46 },
    { x: 25, y: 31 },
    18
  );
  return [...upperArc, ...topTail.slice(1), ...bottomTail.slice(1), ...leftHook.slice(1)];
}

function buildMercedesPaths(): Point2D[][] {
  const cx = 50;
  const cy = 50;
  const r = 38;
  const outer = createCirclePath(cx, cy, r, 64);

  // Symmetric 3-pointed star spokes + faceted tips
  const angles = [-Math.PI / 2, Math.PI / 6, (5 * Math.PI) / 6];
  const spokes: Point2D[][] = angles.map((a) => [
    { x: cx, y: cy },
    { x: cx + Math.cos(a) * (r - 1), y: cy + Math.sin(a) * (r - 1) },
  ]);

  return [outer, ...spokes];
}

function buildAppleLogoPaths(): Point2D[][] {
  // Recognizable bitten apple body + angled top leaf
  const body: Point2D[] = [
    ...sampleCubicBezier({ x: 50, y: 31 }, { x: 42, y: 24 }, { x: 24, y: 27 }, { x: 20, y: 45 }, 14),
    ...sampleCubicBezier({ x: 20, y: 45 }, { x: 16, y: 65 }, { x: 28, y: 88 }, { x: 40, y: 88 }, 14).slice(1),
    ...sampleCubicBezier({ x: 40, y: 88 }, { x: 46, y: 88 }, { x: 47, y: 84 }, { x: 52, y: 84 }, 8).slice(1),
    ...sampleCubicBezier({ x: 52, y: 84 }, { x: 57, y: 84 }, { x: 58, y: 88 }, { x: 65, y: 88 }, 8).slice(1),
    ...sampleCubicBezier({ x: 65, y: 88 }, { x: 74, y: 88 }, { x: 82, y: 74 }, { x: 84, y: 66 }, 12).slice(1),
    // Iconic right-side bite notch!
    ...sampleCubicBezier({ x: 84, y: 66 }, { x: 71, y: 62 }, { x: 70, y: 44 }, { x: 81, y: 39 }, 14).slice(1),
    ...sampleCubicBezier({ x: 81, y: 39 }, { x: 76, y: 28 }, { x: 60, y: 24 }, { x: 50, y: 31 }, 12).slice(1),
  ];

  // Tilted oval leaf above apple stem notch
  const leaf: Point2D[] = [
    ...sampleCubicBezier({ x: 50, y: 26 }, { x: 49, y: 15 }, { x: 58, y: 10 }, { x: 65, y: 10 }, 10),
    ...sampleCubicBezier({ x: 65, y: 10 }, { x: 65, y: 20 }, { x: 57, y: 26 }, { x: 50, y: 26 }, 10).slice(1),
  ];

  return [body, leaf];
}

function buildAzadiTowerPaths(): Point2D[][] {
  // Symmetric silhouette of Tehran's Azadi Tower:
  // Outer sweeping inverted-Y walls + stepped top crown + iconic pointed Persian arch
  const outerContour: Point2D[] = [
    { x: 10, y: 88 },
    { x: 14, y: 74 },
    { x: 20, y: 62 },
    { x: 29, y: 50 },
    { x: 37, y: 38 },
    { x: 40, y: 25 },
    { x: 41, y: 14 },
    { x: 45, y: 14 },
    { x: 46, y: 10 },
    { x: 54, y: 10 },
    { x: 55, y: 14 },
    { x: 59, y: 14 },
    { x: 60, y: 25 },
    { x: 63, y: 38 },
    { x: 71, y: 50 },
    { x: 80, y: 62 },
    { x: 86, y: 74 },
    { x: 90, y: 88 },
    { x: 72, y: 88 },
    // Right inner arch leg rising to pointed central Persian arch apex
    ...sampleCubicBezier({ x: 72, y: 88 }, { x: 69, y: 66 }, { x: 61, y: 55 }, { x: 50, y: 49 }, 14).slice(1),
    // Left inner arch leg descending back to ground
    ...sampleCubicBezier({ x: 50, y: 49 }, { x: 39, y: 55 }, { x: 31, y: 66 }, { x: 28, y: 88 }, 14).slice(1),
    { x: 10, y: 88 },
  ];

  // Upper crown window band + inner structural ribs
  const crownLine: Point2D[] = [
    { x: 41, y: 23 },
    { x: 59, y: 23 },
  ];
  const midRibbon: Point2D[] = [
    { x: 36, y: 41 },
    { x: 64, y: 41 },
  ];

  return [outerContour, crownLine, midRibbon];
}

function buildIranMapPath(): Point2D[] {
  // 42-point recognizable iconic cat-shaped Iran border in 0..100 coordinate space
  // Starts at NW (Maku) -> clockwise around Aras -> Caspian Sea dip -> NE Khorasan ->
  // Eastern border -> Sistan & Baluchestan -> Makran Coast -> Strait of Hormuz ->
  // Persian Gulf -> Khuzestan -> Zagros western border back to Maku.
  return [
    { x: 11, y: 14 }, // Maku (NW tip)
    { x: 16, y: 12 }, // Jolfa / Aras River
    { x: 22, y: 14 }, // Kaleybar
    { x: 27, y: 13 }, // Parsabad (Moghan)
    { x: 29, y: 18 }, // Astara (Caspian West)
    { x: 31, y: 24 }, // Bandar Anzali
    { x: 35, y: 29 }, // Rasht / Ramsar (Caspian dip)
    { x: 42, y: 31 }, // Chalus / Babolsar
    { x: 48, y: 30 }, // Sari / Behshahr
    { x: 53, y: 28 }, // Gorgan Bay
    { x: 54, y: 22 }, // Incheh Borun (Golestan)
    { x: 60, y: 21 }, // Bojnord / Kopet Dag
    { x: 68, y: 24 }, // Quchan
    { x: 76, y: 27 }, // Sarakhs (NE corner)
    { x: 78, y: 34 }, // Taybad
    { x: 76, y: 42 }, // Qaen / Birjand East
    { x: 79, y: 50 }, // Nehbandan
    { x: 82, y: 57 }, // Zabol (Sistan)
    { x: 84, y: 65 }, // Zahedan / Mirjaveh
    { x: 88, y: 74 }, // Saravan (SE bulge)
    { x: 90, y: 81 }, // Pishin
    { x: 86, y: 86 }, // Gwadar / Chabahar East
    { x: 79, y: 86 }, // Chabahar / Konarak
    { x: 72, y: 85 }, // Jask (Sea of Oman)
    { x: 67, y: 82 }, // Minab
    { x: 64, y: 76 }, // Bandar Abbas (Strait of Hormuz notch!)
    { x: 59, y: 80 }, // Bandar Lengeh
    { x: 53, y: 79 }, // Assaluyeh
    { x: 47, y: 74 }, // Bushehr
    { x: 42, y: 67 }, // Ganaveh
    { x: 37, y: 64 }, // Abadan / Arvand Rud (Khuzestan)
    { x: 34, y: 58 }, // Ahvaz / Bostan
    { x: 30, y: 52 }, // Mehran (Ilam)
    { x: 25, y: 47 }, // Qasr-e Shirin (Kermanshah)
    { x: 23, y: 41 }, // Marivan (Kurdistan)
    { x: 20, y: 35 }, // Baneh / Sardasht
    { x: 16, y: 29 }, // Piranshahr
    { x: 14, y: 23 }, // Urmia West
    { x: 12, y: 18 }, // Khoy / Salmas
    { x: 11, y: 14 }, // Close back to Maku
  ];
}

export const MEMORY_SHAPES: readonly MemoryShapeChallenge[] = [
  {
    id: 'circle',
    index: 1,
    title: 'دایره کامل',
    emoji: '⭕',
    subtitle: 'گرم کردن دست! ببینیم چقدر دایره دقیق می‌کشی',
    referencePaths: [createCirclePath(50, 50, 36, 64)],
  },
  {
    id: 'nike',
    index: 2,
    title: 'لوگوی نایکی',
    emoji: '✔️',
    subtitle: 'خیلی ساده به نظر میاد، ولی انحناش کلک داره!',
    referencePaths: [buildNikeSwooshPath()],
  },
  {
    id: 'mercedes',
    index: 3,
    title: 'لوگوی مرسدس بنز',
    emoji: '🚗',
    subtitle: 'دایره و ستاره سه‌پر وسطش رو منظم بکش',
    referencePaths: buildMercedesPaths(),
  },
  {
    id: 'apple',
    index: 4,
    title: 'لوگوی اپل',
    emoji: '🍎',
    subtitle: 'سیب گاززده و برگ کوچیک بالاش یادت نره!',
    referencePaths: buildAppleLogoPaths(),
  },
  {
    id: 'azadi',
    index: 5,
    title: 'برج آزادی تهران',
    emoji: '🏛️',
    subtitle: 'نماد معروف تهران رو از حافظه ترسیم کن',
    referencePaths: buildAzadiTowerPaths(),
  },
  {
    id: 'iran-map',
    index: 6,
    title: 'نقشه ایران (غول آخر!)',
    emoji: '🇮🇷',
    subtitle: 'ببینیم جغرافیا و فرم گربه‌مانند نقشه ایران چقدر یادته!',
    referencePaths: [buildIranMapPath()],
  },
] as const;

export function computeBoundingBox(paths: readonly (readonly Point2D[])[]): BoundingBox | null {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let count = 0;

  for (const path of paths) {
    for (const pt of path) {
      if (pt.x < minX) minX = pt.x;
      if (pt.y < minY) minY = pt.y;
      if (pt.x > maxX) maxX = pt.x;
      if (pt.y > maxY) maxY = pt.y;
      count += 1;
    }
  }

  if (count === 0) return null;
  return {
    minX,
    minY,
    maxX,
    maxY,
    width: Math.max(0.001, maxX - minX),
    height: Math.max(0.001, maxY - minY),
  };
}

export function computeTotalStrokeLength(paths: readonly (readonly Point2D[])[]): number {
  let total = 0;
  for (const path of paths) {
    for (let i = 1; i < path.length; i++) {
      const dx = path[i].x - path[i - 1].x;
      const dy = path[i].y - path[i - 1].y;
      total += Math.hypot(dx, dy);
    }
  }
  return total;
}

/**
 * Pure software rasterizer onto a 128x128 binary grid with generous brush radius.
 * Identical behavior in Node (unit tests) and browser (zero DOM dependency).
 */
const GRID_SIZE = 128;
const GRID_PADDING = 14;
const STROKE_RADIUS = 5.5; // ~11px line thickness for human-hand tolerance

function rasterizePathsToGrid(
  paths: readonly (readonly Point2D[])[],
  sourceBox: BoundingBox
): Uint8Array {
  const grid = new Uint8Array(GRID_SIZE * GRID_SIZE);
  const usable = GRID_SIZE - GRID_PADDING * 2;
  const scale = usable / Math.max(sourceBox.width, sourceBox.height, 1);
  const scaledW = sourceBox.width * scale;
  const scaledH = sourceBox.height * scale;
  const offsetX = (GRID_SIZE - scaledW) / 2;
  const offsetY = (GRID_SIZE - scaledH) / 2;

  const rCeil = Math.ceil(STROKE_RADIUS);
  const rSq = STROKE_RADIUS * STROKE_RADIUS;

  const stampDisc = (cx: number, cy: number) => {
    const x0 = Math.max(0, Math.floor(cx - rCeil));
    const x1 = Math.min(GRID_SIZE - 1, Math.ceil(cx + rCeil));
    const y0 = Math.max(0, Math.floor(cy - rCeil));
    const y1 = Math.min(GRID_SIZE - 1, Math.ceil(cy + rCeil));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      const rowOffset = y * GRID_SIZE;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= rSq) {
          grid[rowOffset + x] = 1;
        }
      }
    }
  };

  for (const path of paths) {
    if (path.length === 0) continue;
    for (let i = 0; i < path.length; i++) {
      const x1 = offsetX + (path[i].x - sourceBox.minX) * scale;
      const y1 = offsetY + (path[i].y - sourceBox.minY) * scale;
      if (i === 0) {
        stampDisc(x1, y1);
      } else {
        const x0 = offsetX + (path[i - 1].x - sourceBox.minX) * scale;
        const y0 = offsetY + (path[i - 1].y - sourceBox.minY) * scale;
        const dist = Math.hypot(x1 - x0, y1 - y0);
        const steps = Math.max(1, Math.ceil(dist / 1.5));
        for (let s = 1; s <= steps; s++) {
          const t = s / steps;
          stampDisc(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t);
        }
      }
    }
  }

  return grid;
}

export function getArtCritique(score: number, tooShort = false): string {
  if (tooShort) {
    return 'این که یه نقطه بود! یه چیزی بکش تا نمره بدم!';
  }
  if (score >= 85) {
    return 'پیکاسو در مقابل تو لنگ می‌ندازه! شاهکار مطلق!';
  }
  if (score >= 65) {
    return 'دمت گرم! کاملاً قابل تشخیص و آبرومند!';
  }
  if (score >= 45) {
    return 'با کمی تخیل و چشم تنگ کردن، شبیهش شده!';
  }
  if (score >= 20) {
    return 'سبک کوبیسم انتزاعی؟ حداقل اعتمادبه‌نفست تحسین‌برانگیزه!';
  }
  return 'این دقیقاً چی بود کشیدی؟! موزه‌های هنر مدرن دنبالتن!';
}

export function getArtGalleryRank(averageScore: number, usedPeek: boolean): ArtGalleryRank {
  if (averageScore >= 82) {
    return {
      title: usedPeek ? 'داوینچیِ کمی زیرک!' : 'داوینچیِ ایران',
      subtitle: 'حافظه تصویری‌ات مثل پرینتر لیزری کار می‌کنه! واقعاً فوق‌العاده بود!',
    };
  }
  if (averageScore >= 65) {
    return {
      title: 'معمار حافظه‌طلایی',
      subtitle: 'از لوگوها تا نقشه ایران رو با دست‌آزاد و کاملاً آبرومند ترسیم کردی!',
    };
  }
  if (averageScore >= 45) {
    return {
      title: 'نقاشِ چشم‌بسته',
      subtitle: 'نیتت خیر بوده و ایده‌اش قشنگه، فقط دستت یکم ساز خودش رو می‌زنه!',
    };
  }
  return {
    title: 'استاد هنر مدرنِ بی‌مفهوم',
    subtitle: 'کسی نمی‌دونه دقیقاً چی کشیدی، ولی قطعاً تو حراجی میلیاردی فروش می‌ره!',
  };
}

const CANVAS_MASK_LINE_WIDTH = 11;

/**
 * Render normalized paths onto a hidden 128x128 HTML5 Canvas with generous
 * human-hand stroke width (11px) and extract binary pixel mask via getImageData.
 */
function rasterizePathsWithOffscreenCanvas(
  paths: readonly (readonly Point2D[])[],
  sourceBox: BoundingBox
): Uint8Array | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = GRID_SIZE;
  canvas.height = GRID_SIZE;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;

  const usable = GRID_SIZE - GRID_PADDING * 2;
  const scale = usable / Math.max(sourceBox.width, sourceBox.height, 1);
  const scaledW = sourceBox.width * scale;
  const scaledH = sourceBox.height * scale;
  const offsetX = (GRID_SIZE - scaledW) / 2;
  const offsetY = (GRID_SIZE - scaledH) / 2;

  ctx.clearRect(0, 0, GRID_SIZE, GRID_SIZE);
  ctx.strokeStyle = '#000000';
  ctx.fillStyle = '#000000';
  ctx.lineWidth = CANVAS_MASK_LINE_WIDTH;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (const path of paths) {
    if (path.length === 0) continue;
    if (path.length === 1) {
      const x = offsetX + (path[0].x - sourceBox.minX) * scale;
      const y = offsetY + (path[0].y - sourceBox.minY) * scale;
      ctx.beginPath();
      ctx.arc(x, y, CANVAS_MASK_LINE_WIDTH / 2, 0, Math.PI * 2);
      ctx.fill();
      continue;
    }

    ctx.beginPath();
    for (let i = 0; i < path.length; i++) {
      const x = offsetX + (path[i].x - sourceBox.minX) * scale;
      const y = offsetY + (path[i].y - sourceBox.minY) * scale;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  const imageData = ctx.getImageData(0, 0, GRID_SIZE, GRID_SIZE).data;
  const mask = new Uint8Array(GRID_SIZE * GRID_SIZE);
  for (let i = 0; i < mask.length; i++) {
    // Check alpha channel > 32
    if (imageData[i * 4 + 3] > 32) {
      mask[i] = 1;
    }
  }
  return mask;
}

/**
 * Evaluate user's freehand strokes against a reference shape using:
 * 1. Minimum length check (anti-dot -> 0%)
 * 2. Auto-center & scale bounding-box normalization + gentle aspect-ratio penalty
 * 3. Two hidden 128x128 offscreen Canvases (lineWidth = 11) + getImageData comparison
 *    (with deterministic software rasterizer fallback in headless Node unit tests)
 * 4. Bidirectional F1-Score: (2 * Precision * Recall) / (Precision + Recall) * 100
 */
export function evaluateDrawingAgainstShape(
  userPaths: readonly (readonly Point2D[])[],
  referencePaths: readonly (readonly Point2D[])[],
  minStrokeLength = 42
): EvaluationResult {
  const refBox = computeBoundingBox(referencePaths) ?? {
    minX: 0,
    minY: 0,
    maxX: 100,
    maxY: 100,
    width: 100,
    height: 100,
  };

  const userBox = computeBoundingBox(userPaths);
  const totalLen = computeTotalStrokeLength(userPaths);

  if (!userBox || totalLen < minStrokeLength || Math.max(userBox.width, userBox.height) < 16) {
    return {
      score: 0,
      precision: 0,
      recall: 0,
      aspectFactor: 0,
      tooShort: true,
      critique: getArtCritique(0, true),
      userBox,
      refBox,
    };
  }

  // Gentle aspect-ratio distortion penalty if severely stretched/squashed
  const refAspect = refBox.width / Math.max(1, refBox.height);
  const userAspect = userBox.width / Math.max(1, userBox.height);
  const aspectRatioDiff = Math.max(refAspect / userAspect, userAspect / refAspect);
  const aspectFactor =
    aspectRatioDiff <= 1.28
      ? 1
      : Math.max(0.65, 1 - (aspectRatioDiff - 1.28) * 0.22);

  // Use dual 128x128 offscreen Canvas getImageData in browser, pure grid fallback in Node
  const refGrid =
    rasterizePathsWithOffscreenCanvas(referencePaths, refBox) ??
    rasterizePathsToGrid(referencePaths, refBox);
  const userGrid =
    rasterizePathsWithOffscreenCanvas(userPaths, userBox) ??
    rasterizePathsToGrid(userPaths, userBox);

  let refCount = 0;
  let userCount = 0;
  let overlap = 0;

  for (let i = 0; i < refGrid.length; i++) {
    const r = refGrid[i];
    const u = userGrid[i];
    if (r) refCount += 1;
    if (u) userCount += 1;
    if (r && u) overlap += 1;
  }

  const precision = userCount > 0 ? overlap / userCount : 0;
  const recall = refCount > 0 ? overlap / refCount : 0;
  const rawF1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;

  const finalScore = Math.max(0, Math.min(100, Math.round(rawF1 * aspectFactor * 100)));

  return {
    score: finalScore,
    precision,
    recall,
    aspectFactor,
    tooShort: false,
    critique: getArtCritique(finalScore, false),
    userBox,
    refBox,
  };
}
