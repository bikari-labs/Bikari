import { toPersianDigits } from './persian';

export interface CertificateRenderData {
  recipientName: string;
  totalClicks: number;
  durationFormatted: string;
  endingTitle: string;
  endingSubtitle: string;
  stampText: string;
  endingsFoundCount: number;
  totalEndings: number;
  serial: string;
  accentColor?: string;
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

export async function downloadCertificatePng(data: CertificateRenderData): Promise<void> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if fonts.ready rejects
    }
  }

  const accent = data.accentColor || '#DC2626';
  const width = 1080;
  const height = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Base warm paper background
  ctx.fillStyle = '#F8F8F6';
  ctx.fillRect(0, 0, width, height);

  // Subtle dot grid
  ctx.fillStyle = 'rgba(17, 24, 39, 0.06)';
  for (let gx = 24; gx < width; gx += 32) {
    for (let gy = 24; gy < height; gy += 32) {
      ctx.beginPath();
      ctx.arc(gx, gy, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Main certificate paper card
  ctx.save();
  ctx.shadowColor = 'rgba(17, 24, 39, 0.12)';
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 16;
  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, 64, 72, width - 128, height - 144, 36);
  ctx.fill();
  ctx.restore();

  // Outer & inner ornate double border
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 5;
  drawRoundedRect(ctx, 88, 96, width - 176, height - 192, 26);
  ctx.stroke();

  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 8]);
  drawRoundedRect(ctx, 108, 116, width - 216, height - 232, 18);
  ctx.stroke();
  ctx.setLineDash([]);

  // Corner decorative circles
  const corners = [
    [136, 144],
    [width - 136, 144],
    [136, height - 144],
    [width - 136, height - 144],
  ];
  ctx.fillStyle = accent;
  corners.forEach(([cx, cy]) => {
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.direction = 'rtl';
  ctx.textAlign = 'center';

  // Top emblem: miniature 3D red button with living eyes
  ctx.fillStyle = '#CBD5E1';
  ctx.beginPath();
  ctx.arc(width / 2, 204, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#991B1B';
  ctx.beginPath();
  ctx.arc(width / 2, 208, 35, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#EF4444';
  ctx.beginPath();
  ctx.arc(width / 2, 200, 35, 0, Math.PI * 2);
  ctx.fill();
  // Cute eyes on emblem
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(width / 2 - 11, 198, 7, 0, Math.PI * 2);
  ctx.arc(width / 2 + 11, 198, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.arc(width / 2 - 10, 198, 3.2, 0, Math.PI * 2);
  ctx.arc(width / 2 + 12, 198, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // Header text
  ctx.fillStyle = '#6B7280';
  ctx.font = '600 26px Vazirmatn, sans-serif';
  ctx.fillText('سازمان عالی تلف کردن وقت • دکمه قرمز ۲.۰', width / 2, 288, 760);

  ctx.fillStyle = '#111827';
  ctx.font = '900 50px Vazirmatn, sans-serif';
  ctx.fillText('گواهی رسمی پایان مخفی', width / 2, 362, 760);

  // Serial + discovered endings line
  ctx.fillStyle = '#6B7280';
  ctx.font = '700 23px Vazirmatn, sans-serif';
  ctx.fillText(
    `شماره سریال: ${data.serial}  •  پایان‌های کشف‌شده: ${toPersianDigits(data.endingsFoundCount)} از ${toPersianDigits(data.totalEndings)}`,
    width / 2,
    414,
    780
  );

  // Hairline divider
  ctx.strokeStyle = '#E5E7EB';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(210, 448);
  ctx.lineTo(width - 210, 448);
  ctx.stroke();

  // Recipient section
  ctx.fillStyle = '#4B5563';
  ctx.font = '600 28px Vazirmatn, sans-serif';
  ctx.fillText('بدین‌وسیله گواهی می‌شود که:', width / 2, 506, 760);

  const safeName = data.recipientName.trim() || 'یک شهروند بسیار کنجکاو';
  ctx.fillStyle = accent;
  ctx.font = '900 56px Vazirmatn, sans-serif';
  ctx.fillText(safeName, width / 2, 588, 760);

  // Explanatory line
  ctx.fillStyle = '#374151';
  ctx.font = '600 26px Vazirmatn, sans-serif';
  const descLines = wrapText(ctx, data.endingSubtitle, 740);
  descLines.slice(0, 3).forEach((line, idx) => {
    ctx.fillText(line, width / 2, 656 + idx * 42, 760);
  });

  // Ending Rank Box
  ctx.fillStyle = '#F9FAFB';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, 180, 786, width - 360, 126, 22);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#6B7280';
  ctx.font = '700 22px Vazirmatn, sans-serif';
  ctx.fillText('لقب رسمی کشف‌شده', width / 2, 826, 660);

  ctx.fillStyle = '#111827';
  ctx.font = '900 42px Vazirmatn, sans-serif';
  ctx.fillText(data.endingTitle, width / 2, 884, 660);

  // Two stat cards
  const cardY = 952;
  const cardW = 340;
  const cardH = 126;

  // Right card (Total Clicks)
  ctx.fillStyle = '#F9FAFB';
  ctx.strokeStyle = '#E5E7EB';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, width / 2 + 24, cardY, cardW, cardH, 20);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#6B7280';
  ctx.font = '600 24px Vazirmatn, sans-serif';
  ctx.fillText('تعداد کل کلیک‌ها', width / 2 + 24 + cardW / 2, cardY + 46, cardW - 24);
  ctx.fillStyle = '#111827';
  ctx.font = '900 42px Vazirmatn, sans-serif';
  ctx.fillText(
    `${toPersianDigits(data.totalClicks)} کلیک`,
    width / 2 + 24 + cardW / 2,
    cardY + 100,
    cardW - 24
  );

  // Left card (Time)
  ctx.fillStyle = '#F9FAFB';
  ctx.strokeStyle = '#E5E7EB';
  drawRoundedRect(ctx, width / 2 - 24 - cardW, cardY, cardW, cardH, 20);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#6B7280';
  ctx.font = '600 24px Vazirmatn, sans-serif';
  ctx.fillText('مدت زمان نبرد', width / 2 - 24 - cardW / 2, cardY + 46, cardW - 24);
  ctx.fillStyle = '#111827';
  ctx.font = '900 34px Vazirmatn, sans-serif';
  ctx.fillText(
    data.durationFormatted,
    width / 2 - 24 - cardW / 2,
    cardY + 98,
    cardW - 24
  );

  // Tilted official rubber stamp
  ctx.save();
  ctx.translate(260, 1166);
  ctx.rotate(-0.2);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 6;
  drawRoundedRect(ctx, -152, -44, 304, 88, 16);
  ctx.stroke();
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, -142, -34, 284, 68, 10);
  ctx.stroke();
  ctx.fillStyle = accent;
  ctx.font = '900 24px Vazirmatn, sans-serif';
  ctx.fillText(data.stampText, 0, 10, 260);
  ctx.restore();

  // Brand signature on bottom right
  ctx.textAlign = 'right';
  ctx.fillStyle = '#111827';
  ctx.font = '900 44px Vazirmatn, sans-serif';
  ctx.fillText('بیکاری', width - 155, 1162, 320);
  ctx.fillStyle = '#6B7280';
  ctx.font = '400 22px Vazirmatn, sans-serif';
  ctx.fillText('وقتی کارای مهمت می‌تونن منتظر بمونن!', width - 155, 1202, 420);

  // Trigger download
  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.download = `bikari-red-button-${Date.now()}.png`;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
