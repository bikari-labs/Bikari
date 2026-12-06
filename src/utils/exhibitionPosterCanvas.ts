import { toPersianDigits } from './persian';

export interface ExhibitionArtworkItem {
  id: string;
  title: string;
  emoji: string;
  score: number;
  dataUrl: string;
}

export interface ExhibitionPosterData {
  artistName: string;
  averageScore: number;
  rankTitle: string;
  rankSubtitle: string;
  usedPeek: boolean;
  artworks: readonly ExhibitionArtworkItem[];
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function loadImageSafe(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function downloadExhibitionPosterPng(
  data: ExhibitionPosterData
): Promise<void> {
  if (typeof document === 'undefined') return;

  try {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
  } catch {
    // Proceed even if font promise fails
  }

  const width = 1080;
  const height = 1520;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Warm museum gallery wall background
  ctx.fillStyle = '#F8F8F6';
  ctx.fillRect(0, 0, width, height);

  // Subtle dot grid
  ctx.fillStyle = 'rgba(17, 24, 39, 0.06)';
  for (let y = 24; y < height; y += 32) {
    for (let x = 24; x < width; x += 32) {
      ctx.beginPath();
      ctx.arc(x, y, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Main Poster Frame
  drawRoundedRect(ctx, 42, 42, width - 84, height - 84, 36);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#111827';
  ctx.stroke();

  // Inner violet gallery accent border
  drawRoundedRect(ctx, 64, 64, width - 128, height - 128, 26);
  ctx.setLineDash([12, 8]);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#7C3AED';
  ctx.stroke();
  ctx.setLineDash([]);

  const cx = width / 2;
  ctx.direction = 'rtl';
  ctx.textAlign = 'center';

  // Header
  ctx.fillStyle = '#7C3AED';
  ctx.font = '800 24px Vazirmatn, sans-serif';
  ctx.fillText('سایت بیکاری • گالری آثار نقاشی از حافظه', cx, 134);

  ctx.fillStyle = '#111827';
  ctx.font = '900 48px Vazirmatn, sans-serif';
  ctx.fillText('نمایشگاه آثار هنری من', cx, 202);

  // Artist Name & Average Score pill
  ctx.fillStyle = '#4B5563';
  ctx.font = '700 24px Vazirmatn, sans-serif';
  ctx.fillText(`هنرمند: ${data.artistName || 'پیکاسوی گمنام'}`, cx, 256, 780);

  // Rank & Score Summary Banner
  drawRoundedRect(ctx, 110, 286, width - 220, 126, 22);
  ctx.fillStyle = '#F5F3FF';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#C4B5FD';
  ctx.stroke();

  ctx.fillStyle = '#5B21B6';
  ctx.font = '900 34px Vazirmatn, sans-serif';
  ctx.fillText(
    `معدل کل: ${toPersianDigits(data.averageScore)}٪  •  ${data.rankTitle}`,
    cx,
    344,
    800
  );

  ctx.fillStyle = '#4C1D95';
  ctx.font = '600 20px Vazirmatn, sans-serif';
  ctx.fillText(data.rankSubtitle, cx, 386, 800);

  // Optional Cheat Stamp Badge
  if (data.usedPeek) {
    ctx.save();
    ctx.translate(width - 205, 165);
    ctx.rotate((10 * Math.PI) / 180);
    drawRoundedRect(ctx, -110, -28, 220, 56, 12);
    ctx.fillStyle = '#FEF3C7';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#D97706';
    ctx.stroke();
    ctx.fillStyle = '#92400E';
    ctx.font = '900 20px Vazirmatn, sans-serif';
    ctx.fillText('👀 تقلب نیم‌ثانیه‌ای زد!', 0, 8);
    ctx.restore();
  }

  // Load all 6 real user drawings
  const loadedImages = await Promise.all(
    data.artworks.map((art) => loadImageSafe(art.dataUrl))
  );

  // 2 Columns x 3 Rows Museum Frame Grid (or 3 cols x 2 rows — 3 cols x 2 rows gives spacious square frames!)
  const cols = 3;
  const cardW = 282;
  const cardH = 342;
  const gapX = 28;
  const gapY = 30;
  const gridWidth = cols * cardW + (cols - 1) * gapX;
  const startX = (width - gridWidth) / 2;
  const startY = 456;

  data.artworks.slice(0, 6).forEach((art, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    // Right-to-left card order
    const rtlCol = cols - 1 - col;
    const x = startX + rtlCol * (cardW + gapX);
    const y = startY + row * (cardH + gapY);

    // Gallery Card Frame
    drawRoundedRect(ctx, x, y, cardW, cardH, 22);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#E5E7EB';
    ctx.stroke();

    // Drawing Canvas Box inside Card
    const imgPad = 14;
    const imgW = cardW - imgPad * 2;
    const imgH = 226;
    drawRoundedRect(ctx, x + imgPad, y + imgPad, imgW, imgH, 14);
    ctx.fillStyle = '#FAFAF9';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#E2E8F0';
    ctx.stroke();

    const img = loadedImages[idx];
    if (img) {
      ctx.save();
      drawRoundedRect(ctx, x + imgPad, y + imgPad, imgW, imgH, 14);
      ctx.clip();
      const scale = Math.min(imgW / img.width, imgH / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.drawImage(
        img,
        x + imgPad + (imgW - dw) / 2,
        y + imgPad + (imgH - dh) / 2,
        dw,
        dh
      );
      ctx.restore();
    }

    // Artwork Title
    ctx.fillStyle = '#111827';
    ctx.font = '800 20px Vazirmatn, sans-serif';
    ctx.fillText(`${art.emoji} ${art.title}`, x + cardW / 2, y + 278, cardW - 24);

    // Artwork Score Pill
    const scoreColor =
      art.score >= 70 ? '#059669' : art.score >= 45 ? '#D97706' : '#DC2626';
    ctx.fillStyle = scoreColor;
    ctx.font = '900 24px Vazirmatn, sans-serif';
    ctx.fillText(`شباهت: ${toPersianDigits(art.score)}٪`, x + cardW / 2, y + 318);
  });

  // Footer
  const footerY = 1264;
  ctx.beginPath();
  ctx.moveTo(120, footerY);
  ctx.lineTo(width - 120, footerY);
  ctx.strokeStyle = '#E5E7EB';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = '#111827';
  ctx.font = '900 38px Vazirmatn, sans-serif';
  ctx.fillText('بیکاری', cx, footerY + 68);

  ctx.fillStyle = '#4B5563';
  ctx.font = '600 22px Vazirmatn, sans-serif';
  ctx.fillText('وقتی کارای مهمت می‌تونن منتظر بمونن!', cx, footerY + 112);

  const link = document.createElement('a');
  link.download = `bikari-art-exhibition-${Date.now()}.png`;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
