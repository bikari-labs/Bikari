import { toPersianDigits } from './persian';

export interface DrivingLicenseRenderData {
  driverName: string;
  grade: 'S' | 'A' | 'B' | 'C';
  rankTitle: string;
  rankSubtitle: string;
  stampText: string;
  accentColor: string;
  totalTimeFormatted: string;
  collisionsCount: number;
  totalDamageMillion: number;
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

export async function downloadDrivingLicensePng(
  data: DrivingLicenseRenderData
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

  const accent = data.accentColor || '#0284C7';

  // Soft sky-paper background
  ctx.fillStyle = '#F0F9FF';
  ctx.fillRect(0, 0, width, height);

  // Subtle dot pattern
  ctx.fillStyle = 'rgba(2, 132, 199, 0.08)';
  for (let gx = 24; gx < width; gx += 32) {
    for (let gy = 24; gy < height; gy += 32) {
      ctx.beginPath();
      ctx.arc(gx, gy, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Main official driving license card
  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.14)';
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 16;
  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, 64, 68, width - 128, height - 136, 36);
  ctx.fill();
  ctx.restore();

  // Outer & inner license borders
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

  // Top dark road header strip inside license
  ctx.fillStyle = '#0F172A';
  drawRoundedRect(ctx, 128, 134, width - 256, 132, 18);
  ctx.fill();

  // Dashed street line in header strip
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.75)';
  ctx.lineWidth = 4;
  ctx.setLineDash([18, 14]);
  ctx.beginPath();
  ctx.moveTo(156, 200);
  ctx.lineTo(width - 156, 200);
  ctx.stroke();
  ctx.setLineDash([]);

  // Miniature sporty top-down red car emblem in center of road strip
  ctx.save();
  ctx.translate(width / 2, 200);
  ctx.fillStyle = '#EF4444';
  drawRoundedRect(ctx, -56, -26, 112, 52, 16);
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Windshield
  ctx.fillStyle = '#1E293B';
  drawRoundedRect(ctx, 10, -18, 22, 36, 6);
  ctx.fill();
  drawRoundedRect(ctx, -38, -17, 16, 34, 5);
  ctx.fill();
  ctx.restore();

  ctx.direction = 'rtl';
  ctx.textAlign = 'center';

  // Header titles
  ctx.fillStyle = '#0284C7';
  ctx.font = '700 26px Vazirmatn, sans-serif';
  ctx.fillText('پلیس راهورِ بیکاری • پارک دوبل غیرممکن', width / 2, 320, 760);

  ctx.fillStyle = '#0F172A';
  ctx.font = '900 46px Vazirmatn, sans-serif';
  ctx.fillText('گواهینامه افتخاری پارک دوبل', width / 2, 386, 780);

  ctx.fillStyle = '#64748B';
  ctx.font = '700 22px Vazirmatn, sans-serif';
  ctx.fillText(`شماره گواهینامه: ${data.serial}`, width / 2, 430, 760);

  // Divider
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(190, 460);
  ctx.lineTo(width - 190, 460);
  ctx.stroke();

  // Driver Name
  ctx.fillStyle = '#475569';
  ctx.font = '600 26px Vazirmatn, sans-serif';
  ctx.fillText('نام و نام خانوادگی راننده مجاز:', width / 2, 514, 760);

  const safeName = data.driverName.trim() || 'راننده ناشناس کوچه پس‌کوچه';
  ctx.fillStyle = '#0F172A';
  ctx.font = '900 54px Vazirmatn, sans-serif';
  ctx.fillText(safeName, width / 2, 592, 760);

  // Rank Badge + Title Box
  ctx.fillStyle = '#F8FAFC';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3.5;
  drawRoundedRect(ctx, 148, 636, width - 296, 178, 24);
  ctx.fill();
  ctx.stroke();

  // Grade circle on right side of box
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(width - 230, 725, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 58px sans-serif';
  ctx.fillText(data.grade, width - 230, 745, 90);

  // Rank title & wrapped subtitle
  ctx.textAlign = 'right';
  ctx.fillStyle = accent;
  ctx.font = '900 36px Vazirmatn, sans-serif';
  ctx.fillText(data.rankTitle, width - 306, 704, 520);

  ctx.fillStyle = '#334155';
  ctx.font = '600 22px Vazirmatn, sans-serif';
  const subLines = wrapText(ctx, data.rankSubtitle, 510);
  subLines.slice(0, 2).forEach((line, idx) => {
    ctx.fillText(line, width - 306, 750 + idx * 34, 520);
  });

  // 3 Stats Row
  ctx.textAlign = 'center';
  const cardY = 856;
  const cardH = 148;
  const gap = 22;
  const cardW = Math.floor((width - 296 - gap * 2) / 3);
  const startX = 148;

  const damageDisplay =
    data.totalDamageMillion === 0
      ? '۰ تومان!'
      : `${toPersianDigits(data.totalDamageMillion)} میلیون`;

  const statItems = [
    { label: 'فاکتور خسارت', value: damageDisplay, color: data.totalDamageMillion === 0 ? '#059669' : '#DC2626' },
    { label: 'تعداد برخورد', value: `${toPersianDigits(data.collisionsCount)} بار`, color: '#0F172A' },
    { label: 'زمان کل ۵ مرحله', value: data.totalTimeFormatted, color: '#0284C7' },
  ];

  statItems.forEach((stat, idx) => {
    const cx = startX + idx * (cardW + gap);
    ctx.fillStyle = '#F8FAFC';
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, cx, cardY, cardW, cardH, 20);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#64748B';
    ctx.font = '700 21px Vazirmatn, sans-serif';
    ctx.fillText(stat.label, cx + cardW / 2, cardY + 48, cardW - 20);

    ctx.fillStyle = stat.color;
    ctx.font = '900 32px Vazirmatn, sans-serif';
    ctx.fillText(stat.value, cx + cardW / 2, cardY + 108, cardW - 20);
  });

  // Tilted official stamp (left side)
  ctx.save();
  ctx.translate(290, 1136);
  ctx.rotate(-0.18);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 6;
  drawRoundedRect(ctx, -162, -44, 324, 88, 16);
  ctx.stroke();
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, -152, -34, 304, 68, 10);
  ctx.stroke();
  ctx.fillStyle = accent;
  ctx.font = '900 24px Vazirmatn, sans-serif';
  ctx.fillText(data.stampText, 0, 10, 280);
  ctx.restore();

  // Site signature (right side)
  ctx.textAlign = 'right';
  ctx.fillStyle = '#0F172A';
  ctx.font = '900 44px Vazirmatn, sans-serif';
  ctx.fillText('بیکاری', width - 155, 1132, 320);
  ctx.fillStyle = '#64748B';
  ctx.font = '500 22px Vazirmatn, sans-serif';
  ctx.fillText('گواهینامه افتخاری پارک دوبل • سایت بیکاری', width - 155, 1172, 460);

  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.download = `bikari-driving-license-${Date.now()}.png`;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
