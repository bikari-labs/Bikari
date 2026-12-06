import { toPersianDigits } from './persian';

export interface EagleEyeReportData {
  playerName: string;
  grade: 'S' | 'A' | 'B' | 'C';
  rankTitle: string;
  rankSubtitle: string;
  stampText: string;
  accentColor: string;
  totalScore: number;
  foundCount: number;
  totalStages: number;
  avgSpeedSec: number;
  accuracyPct: number;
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

export async function downloadEagleEyeReportPng(
  data: EagleEyeReportData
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

  const accent = data.accentColor || '#4F46E5';

  // Soft indigo-ivory studio background
  ctx.fillStyle = '#EEF2FF';
  ctx.fillRect(0, 0, width, height);

  // Subtle dot grid
  ctx.fillStyle = 'rgba(79, 70, 229, 0.08)';
  for (let gx = 24; gx < width; gx += 32) {
    for (let gy = 24; gy < height; gy += 32) {
      ctx.beginPath();
      ctx.arc(gx, gy, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Main Report Card
  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.14)';
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 16;
  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, 64, 68, width - 128, height - 136, 36);
  ctx.fill();
  ctx.restore();

  // Outer & inner decorative borders
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 5;
  drawRoundedRect(ctx, 88, 92, width - 176, height - 184, 26);
  ctx.stroke();

  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.5;
  ctx.setLineDash([12, 8]);
  drawRoundedRect(ctx, 108, 112, width - 216, height - 224, 18);
  ctx.stroke();
  ctx.setLineDash([]);

  // Top Midnight Indigo Header Banner with Rich Eagle Eye Radar & Magnifier Emblem
  const bannerGrad = ctx.createLinearGradient(128, 134, width - 128, 266);
  bannerGrad.addColorStop(0, '#1E1B4B');
  bannerGrad.addColorStop(0.5, '#312E81');
  bannerGrad.addColorStop(1, '#1E1B4B');
  ctx.fillStyle = bannerGrad;
  drawRoundedRect(ctx, 128, 134, width - 256, 132, 18);
  ctx.fill();

  // Flanking golden radar arcs & sparkle stars inside header
  ctx.save();
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.25)';
  ctx.lineWidth = 2;
  for (const r of [64, 90]) {
    ctx.beginPath();
    ctx.arc(width / 2, 200, r, -0.4, 0.4);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(width / 2, 200, r, Math.PI - 0.4, Math.PI + 0.4);
    ctx.stroke();
  }
  ctx.fillStyle = '#FACC15';
  for (const [sx, sy] of [
    [260, 178],
    [290, 224],
    [width - 260, 178],
    [width - 290, 224],
  ]) {
    ctx.beginPath();
    ctx.arc(sx, sy, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Vector Magnifying Glass + Eagle Eye Center Emblem
  ctx.save();
  ctx.translate(width / 2, 200);
  // Shaded Handle
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(26, 22);
  ctx.lineTo(50, 46);
  ctx.stroke();
  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 8.5;
  ctx.stroke();
  // Lens Glow & Golden Rim
  ctx.fillStyle = '#FEF08A';
  ctx.strokeStyle = '#FACC15';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(0, -2, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#1E1B4B';
  ctx.beginPath();
  ctx.arc(0, -2, 31, 0, Math.PI * 2);
  ctx.fill();
  // Sharp Eagle Eye inside lens
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.ellipse(0, -2, 22, 12.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4F46E5';
  ctx.beginPath();
  ctx.arc(0, -2, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.arc(0, -2, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(3.2, -5.2, 2.2, 0, Math.PI * 2);
  ctx.fill();
  // Glass specular arc
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, -2, 25, Math.PI * 1.15, Math.PI * 1.55);
  ctx.stroke();
  ctx.restore();

  ctx.direction = 'rtl';
  ctx.textAlign = 'center';

  // Titles
  ctx.fillStyle = '#4F46E5';
  ctx.font = '700 26px Vazirmatn, sans-serif';
  ctx.fillText('آکادمی تیزبینی بیکاری • پیداش کن تو شلوغی', width / 2, 320, 760);

  ctx.fillStyle = '#0F172A';
  ctx.font = '900 46px Vazirmatn, sans-serif';
  ctx.fillText('کارنامه چشمِ عقاب', width / 2, 386, 780);

  ctx.fillStyle = '#64748B';
  ctx.font = '700 22px Vazirmatn, sans-serif';
  ctx.fillText(`شماره کارنامه: ${data.serial}`, width / 2, 430, 760);

  // Divider
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(190, 458);
  ctx.lineTo(width - 190, 458);
  ctx.stroke();

  // Player Name
  ctx.fillStyle = '#475569';
  ctx.font = '600 25px Vazirmatn, sans-serif';
  ctx.fillText('نام شکارچی جزئیات:', width / 2, 508, 760);

  const safeName = data.playerName.trim() || 'کارآگاه ناشناس بیکاری';
  ctx.fillStyle = '#0F172A';
  ctx.font = '900 52px Vazirmatn, sans-serif';
  ctx.fillText(safeName, width / 2, 582, 760);

  // Rank Box
  ctx.fillStyle = '#F8FAFC';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3.5;
  drawRoundedRect(ctx, 148, 622, width - 296, 168, 24);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(width - 230, 706, 50, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 56px sans-serif';
  ctx.fillText(data.grade, width - 230, 726, 90);

  ctx.textAlign = 'right';
  ctx.fillStyle = accent;
  ctx.font = '900 35px Vazirmatn, sans-serif';
  ctx.fillText(data.rankTitle, width - 304, 686, 520);

  ctx.fillStyle = '#334155';
  ctx.font = '600 21px Vazirmatn, sans-serif';
  const subLines = wrapText(ctx, data.rankSubtitle, 510);
  subLines.slice(0, 2).forEach((line, idx) => {
    ctx.fillText(line, width - 304, 730 + idx * 33, 520);
  });

  // 2x2 Stats Grid
  ctx.textAlign = 'center';
  const gridX = 148;
  const gridY = 824;
  const gap = 20;
  const boxW = Math.floor((width - 296 - gap) / 2);
  const boxH = 112;

  const avgText =
    data.foundCount > 0 ? `${toPersianDigits(data.avgSpeedSec.toFixed(1))} ثانیه` : '—';

  const stats = [
    {
      label: 'امتیاز کل',
      value: `${toPersianDigits(data.totalScore)} امتیاز`,
      color: '#4F46E5',
    },
    {
      label: 'تعداد پیدا شده',
      value: `${toPersianDigits(data.foundCount)} از ${toPersianDigits(data.totalStages)}`,
      color: '#059669',
    },
    {
      label: 'میانگین سرعت کشف',
      value: avgText,
      color: '#D97706',
    },
    {
      label: 'دقت کلیک',
      value: `${toPersianDigits(data.accuracyPct)}٪`,
      color: '#0F172A',
    },
  ];

  stats.forEach((st, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const sx = gridX + col * (boxW + gap);
    const sy = gridY + row * (boxH + gap);

    ctx.fillStyle = '#F8FAFC';
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, sx, sy, boxW, boxH, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#64748B';
    ctx.font = '700 20px Vazirmatn, sans-serif';
    ctx.fillText(st.label, sx + boxW / 2, sy + 40, boxW - 24);

    ctx.fillStyle = st.color;
    ctx.font = '900 32px Vazirmatn, sans-serif';
    ctx.fillText(st.value, sx + boxW / 2, sy + 88, boxW - 24);
  });

  // Tilted Stamp (Left)
  ctx.save();
  ctx.translate(290, 1148);
  ctx.rotate(-0.16);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 6;
  drawRoundedRect(ctx, -162, -42, 324, 84, 16);
  ctx.stroke();
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, -152, -32, 304, 64, 10);
  ctx.stroke();
  ctx.fillStyle = accent;
  ctx.font = '900 24px Vazirmatn, sans-serif';
  ctx.fillText(data.stampText, 0, 9, 280);
  ctx.restore();

  // Site Signature (Right)
  ctx.textAlign = 'right';
  ctx.fillStyle = '#0F172A';
  ctx.font = '900 44px Vazirmatn, sans-serif';
  ctx.fillText('بیکاری', width - 155, 1142, 320);
  ctx.fillStyle = '#64748B';
  ctx.font = '500 21px Vazirmatn, sans-serif';
  ctx.fillText('کارنامه چشمِ عقاب • سایت بیکاری', width - 155, 1182, 460);

  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.download = `bikari-eagle-eye-${Date.now()}.png`;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
