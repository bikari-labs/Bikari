import { formatUsdPersian } from '../data/realPriceItems';
import { toPersianDigits } from './persian';

export interface AppraiserCertData {
  playerName: string;
  grade: 'S' | 'A' | 'B' | 'C';
  rankTitle: string;
  rankSubtitle: string;
  stampText: string;
  accentColor: string;
  totalScore: number;
  maxScore: number;
  avgAccuracyPct: number;
  bullseyeCount: number;
  bestItemTitle: string;
  bestGuessUsd: number;
  bestActualUsd: number;
  worstItemTitle: string;
  worstGuessUsd: number;
  worstActualUsd: number;
  serial: string;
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
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export async function downloadAppraiserCertPng(
  data: AppraiserCertData
): Promise<void> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if fonts.ready rejects
    }
  }

  const width = 1080;
  const height = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const accent = data.accentColor || '#B45309';

  // Warm parchment-gold auction house backdrop
  ctx.fillStyle = '#FFFBEB';
  ctx.fillRect(0, 0, width, height);

  // Subtle gold dot pattern
  ctx.fillStyle = 'rgba(180, 83, 9, 0.08)';
  for (let gx = 24; gx < width; gx += 32) {
    for (let gy = 24; gy < height; gy += 32) {
      ctx.beginPath();
      ctx.arc(gx, gy, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Main Certificate Parchment Card
  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.16)';
  ctx.shadowBlur = 36;
  ctx.shadowOffsetY = 16;
  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, 62, 62, width - 124, height - 124, 36);
  ctx.fill();
  ctx.restore();

  // Outer obsidian border + inner dashed gold border
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 5;
  drawRoundedRect(ctx, 86, 86, width - 172, height - 172, 26);
  ctx.stroke();

  ctx.strokeStyle = '#D97706';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([12, 8]);
  drawRoundedRect(ctx, 106, 106, width - 212, height - 212, 18);
  ctx.stroke();
  ctx.setLineDash([]);

  // Top Obsidian & Gold Auction Banner with Gavel Emblem
  ctx.fillStyle = '#111827';
  drawRoundedRect(ctx, 126, 128, width - 252, 126, 18);
  ctx.fill();

  // Vector Auction Gavel Emblem
  ctx.save();
  ctx.translate(width / 2, 191);
  // Sound block base
  ctx.fillStyle = '#92400E';
  ctx.strokeStyle = '#FBBF24';
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, -44, 24, 88, 16, 6);
  ctx.fill();
  ctx.stroke();
  // Tilted gavel
  ctx.rotate(-0.52);
  ctx.fillStyle = '#D97706';
  drawRoundedRect(ctx, -6, -4, 12, 54, 5);
  ctx.fill();
  ctx.fillStyle = '#F59E0B';
  ctx.strokeStyle = '#FEF3C7';
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, -32, -26, 64, 26, 7);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.direction = 'rtl';
  ctx.textAlign = 'center';

  // Header Titles
  ctx.fillStyle = '#B45309';
  ctx.font = '700 24px Vazirmatn, sans-serif';
  ctx.fillText('خانه حراجی بیکاری • آزمون حدس قیمت واقعی', width / 2, 304, 760);

  ctx.fillStyle = '#0F172A';
  ctx.font = '900 42px Vazirmatn, sans-serif';
  ctx.fillText('پروانه رسمی کارشناسی حراجی', width / 2, 366, 780);

  ctx.fillStyle = '#64748B';
  ctx.font = '700 21px Vazirmatn, sans-serif';
  ctx.fillText(`شماره پروانه: ${data.serial}`, width / 2, 408, 760);

  // Divider
  ctx.strokeStyle = '#E5E7EB';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(190, 434);
  ctx.lineTo(width - 190, 434);
  ctx.stroke();

  // Appraiser Name
  ctx.fillStyle = '#475569';
  ctx.font = '600 23px Vazirmatn, sans-serif';
  ctx.fillText('صادرشده به نام کارشناس ارشد:', width / 2, 480, 760);

  const safeName = data.playerName.trim() || 'کارشناس ناشناس حراجی';
  ctx.fillStyle = '#0F172A';
  ctx.font = '900 48px Vazirmatn, sans-serif';
  ctx.fillText(safeName, width / 2, 548, 760);

  // Rank Banner Card
  ctx.fillStyle = '#FFFBEB';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3.5;
  drawRoundedRect(ctx, 146, 582, width - 292, 154, 22);
  ctx.fill();
  ctx.stroke();

  // Grade Medallion (Right inside RTL)
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(width - 226, 659, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 52px sans-serif';
  ctx.fillText(data.grade, width - 226, 678, 86);

  ctx.textAlign = 'right';
  ctx.fillStyle = accent;
  ctx.font = '900 33px Vazirmatn, sans-serif';
  ctx.fillText(data.rankTitle, width - 296, 638, 520);

  ctx.fillStyle = '#334155';
  ctx.font = '600 20px Vazirmatn, sans-serif';
  const subLines = wrapText(ctx, data.rankSubtitle, 510);
  subLines.slice(0, 2).forEach((line, idx) => {
    ctx.fillText(line, width - 296, 680 + idx * 31, 520);
  });

  // Top 2 KPI Boxes (Total Score & Average Accuracy)
  ctx.textAlign = 'center';
  const gridX = 146;
  const gridY = 762;
  const gap = 20;
  const halfW = Math.floor((width - 292 - gap) / 2);
  const topH = 104;

  const topMetrics = [
    {
      label: 'امتیاز کل حراجی',
      value: `${toPersianDigits(data.totalScore.toLocaleString('en-US').replace(/,/g, '٬'))} از ${toPersianDigits(
        data.maxScore.toLocaleString('en-US').replace(/,/g, '٬')
      )}`,
      color: '#B45309',
    },
    {
      label: 'میانگین دقت قیمت‌گذاری',
      value: `${toPersianDigits(data.avgAccuracyPct)}٪ (${toPersianDigits(data.bullseyeCount)} شکار دقیق)`,
      color: '#059669',
    },
  ];

  topMetrics.forEach((m, idx) => {
    const sx = gridX + idx * (halfW + gap);
    ctx.fillStyle = '#F8FAFC';
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, sx, gridY, halfW, topH, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#64748B';
    ctx.font = '700 19px Vazirmatn, sans-serif';
    ctx.fillText(m.label, sx + halfW / 2, gridY + 36, halfW - 28);

    ctx.fillStyle = m.color;
    ctx.font = '900 29px Vazirmatn, sans-serif';
    ctx.fillText(m.value, sx + halfW / 2, gridY + 80, halfW - 28);
  });

  // Best & Funniest Guess Highlight Cards
  const detailY = gridY + topH + 18;
  const detailH = 136;

  const highlights = [
    {
      label: '🎯 دقیق‌ترین حدس تو',
      title: data.bestItemTitle,
      detail: `حدس: \u2066${formatUsdPersian(data.bestGuessUsd)}\u2069  •  واقعی: \u2066${formatUsdPersian(data.bestActualUsd)}\u2069`,
      bg: '#ECFDF5',
      border: '#10B981',
      labelColor: '#047857',
    },
    {
      label: '😂 دورترین حدس تو',
      title: data.worstItemTitle,
      detail: `حدس: \u2066${formatUsdPersian(data.worstGuessUsd)}\u2069  •  واقعی: \u2066${formatUsdPersian(data.worstActualUsd)}\u2069`,
      bg: '#FEF2F2',
      border: '#EF4444',
      labelColor: '#B91C1C',
    },
  ];

  highlights.forEach((hl, idx) => {
    const sx = gridX + idx * (halfW + gap);
    ctx.fillStyle = hl.bg;
    ctx.strokeStyle = hl.border;
    ctx.lineWidth = 2.2;
    drawRoundedRect(ctx, sx, detailY, halfW, detailH, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = hl.labelColor;
    ctx.font = '800 19px Vazirmatn, sans-serif';
    ctx.fillText(hl.label, sx + halfW / 2, detailY + 34, halfW - 28);

    ctx.fillStyle = '#0F172A';
    ctx.font = '800 21px Vazirmatn, sans-serif';
    ctx.fillText(hl.title, sx + halfW / 2, detailY + 74, halfW - 30);

    ctx.fillStyle = '#334155';
    ctx.font = '700 18px Vazirmatn, sans-serif';
    ctx.fillText(hl.detail, sx + halfW / 2, detailY + 112, halfW - 28);
  });

  // Tilted Official Stamp (Left)
  ctx.save();
  ctx.translate(292, 1140);
  ctx.rotate(-0.15);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 6;
  drawRoundedRect(ctx, -162, -40, 324, 80, 16);
  ctx.stroke();
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, -152, -30, 304, 60, 10);
  ctx.stroke();
  ctx.fillStyle = accent;
  ctx.font = '900 23px Vazirmatn, sans-serif';
  ctx.fillText(data.stampText, 0, 8, 280);
  ctx.restore();

  // Site Signature (Right)
  ctx.textAlign = 'right';
  ctx.fillStyle = '#0F172A';
  ctx.font = '900 44px Vazirmatn, sans-serif';
  ctx.fillText('بیکاری', width - 152, 1136, 320);
  ctx.fillStyle = '#64748B';
  ctx.font = '600 20px Vazirmatn, sans-serif';
  ctx.fillText('پروانه رسمی کارشناسی حراجی • سایت بیکاری', width - 152, 1176, 460);

  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.download = `bikari-real-price-cert-${Date.now()}.png`;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
