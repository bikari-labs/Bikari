import { toPersianDigits } from './persian';
import type { TasteSummary } from '../data/settleDebates';

export interface TasteCertCanvasData {
  voterName: string;
  summary: TasteSummary;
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

export async function downloadTasteCertPng(
  data: TasteCertCanvasData
): Promise<void> {
  if (typeof document === 'undefined') return;

  try {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
  } catch {
    // Continue even if font readiness throws
  }

  const width = 1080;
  const height = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Soft warm mint-cream paper background
  ctx.fillStyle = '#F7FCF9';
  ctx.fillRect(0, 0, width, height);

  // Subtle decorative dot grid
  ctx.fillStyle = 'rgba(5, 150, 105, 0.08)';
  for (let y = 76; y < height - 76; y += 36) {
    for (let x = 76; x < width - 76; x += 36) {
      ctx.beginPath();
      ctx.arc(x, y, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Outer emerald card frame
  drawRoundedRect(ctx, 42, 42, width - 84, height - 84, 34);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#065F46';
  ctx.stroke();

  // Inner dashed gold/emerald accent border
  drawRoundedRect(ctx, 68, 68, width - 136, height - 136, 24);
  ctx.setLineDash([12, 8]);
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#10B981';
  ctx.stroke();
  ctx.setLineDash([]);

  // Top Header Ribbon
  drawRoundedRect(ctx, 110, 102, width - 220, 74, 20);
  ctx.fillStyle = '#ECFDF5';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#A7F3D0';
  ctx.stroke();

  ctx.direction = 'rtl';
  ctx.textAlign = 'center';

  ctx.fillStyle = '#047857';
  ctx.font = '800 24px Vazirmatn, sans-serif';
  ctx.fillText('سنجش ملی سلیقه و داوری مناقشات ایرانی — سایت بیکاری', width / 2, 148);

  // Main Title
  ctx.fillStyle = '#111827';
  ctx.font = '900 50px Vazirmatn, sans-serif';
  ctx.fillText('گواهی‌نامه رسمی سلیقه', width / 2, 244);

  // Serial
  ctx.fillStyle = '#059669';
  ctx.font = '800 23px Vazirmatn, sans-serif';
  ctx.fillText(`شماره پرونده سلیقه: ${data.serial}`, width / 2, 292);

  // Divider
  ctx.beginPath();
  ctx.moveTo(140, 326);
  ctx.lineTo(width - 140, 326);
  ctx.strokeStyle = '#D1FAE5';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Voter Name Section
  ctx.fillStyle = '#4B5563';
  ctx.font = '700 24px Vazirmatn, sans-serif';
  ctx.fillText('بدین‌وسیله تایید می‌شود که داور شجاع و صاحب‌نظر:', width / 2, 384);

  ctx.fillStyle = '#047857';
  ctx.font = '900 56px Vazirmatn, sans-serif';
  ctx.fillText(data.voterName.trim() || 'رأی‌دهنده حرفه‌ای', width / 2, 462, 780);

  // Humorous Official Title Banner
  drawRoundedRect(ctx, 116, 502, width - 232, 146, 24);
  ctx.fillStyle = '#FFFBEB';
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = '#F59E0B';
  ctx.stroke();

  ctx.fillStyle = '#92400E';
  ctx.font = '900 34px Vazirmatn, sans-serif';
  ctx.fillText(
    `${data.summary.rank.badgeEmoji} ${data.summary.rank.title}`,
    width / 2,
    564,
    780
  );

  ctx.fillStyle = '#78350F';
  ctx.font = '600 21px Vazirmatn, sans-serif';
  ctx.fillText(data.summary.rank.subtitle, width / 2, 614, 780);

  // Alignment Meter Box
  const meterX = 116;
  const meterY = 678;
  const meterW = width - 232;
  drawRoundedRect(ctx, meterX, meterY, meterW, 134, 22);
  ctx.fillStyle = '#F8FAFC';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#E2E8F0';
  ctx.stroke();

  ctx.fillStyle = '#111827';
  ctx.font = '800 26px Vazirmatn, sans-serif';
  ctx.fillText(
    `میزان هم‌نظری با اکثریت مردم: ${toPersianDigits(data.summary.alignmentPercent)}٪`,
    width / 2,
    meterY + 48
  );

  // Progress bar track
  const barX = meterX + 44;
  const barY = meterY + 74;
  const barW = meterW - 88;
  const barH = 30;
  drawRoundedRect(ctx, barX, barY, barW, barH, 15);
  ctx.fillStyle = '#E2E8F0';
  ctx.fill();

  const fillW = Math.max(
    24,
    Math.round((barW * Math.max(0, Math.min(100, data.summary.alignmentPercent))) / 100)
  );
  drawRoundedRect(ctx, barX, barY, fillW, barH, 15);
  const grad = ctx.createLinearGradient(barX, barY, barX + fillW, barY);
  grad.addColorStop(0, '#059669');
  grad.addColorStop(1, '#10B981');
  ctx.fillStyle = grad;
  ctx.fill();

  // Two Stats Cards
  const statsY = 838;
  const statW = 408;
  const statH = 122;

  // Right Stat: Majority Matches
  drawRoundedRect(ctx, width - 116 - statW, statsY, statW, statH, 20);
  ctx.fillStyle = '#ECFDF5';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#A7F3D0';
  ctx.stroke();

  ctx.fillStyle = '#065F46';
  ctx.font = '700 21px Vazirmatn, sans-serif';
  ctx.fillText('هم‌نظر با اکثریت', width - 116 - statW / 2, statsY + 46);
  ctx.fillStyle = '#047857';
  ctx.font = '900 36px Vazirmatn, sans-serif';
  ctx.fillText(
    `${toPersianDigits(data.summary.majorityCount)} از ${toPersianDigits(data.summary.totalAnswered)}`,
    width - 116 - statW / 2,
    statsY + 96
  );

  // Left Stat: Minority Picks
  drawRoundedRect(ctx, 116, statsY, statW, statH, 20);
  ctx.fillStyle = '#FEF2F2';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#FECACA';
  ctx.stroke();

  ctx.fillStyle = '#991B1B';
  ctx.font = '700 21px Vazirmatn, sans-serif';
  ctx.fillText('انتخاب‌های خاص و اقلیت', 116 + statW / 2, statsY + 46);
  ctx.fillStyle = '#DC2626';
  ctx.font = '900 36px Vazirmatn, sans-serif';
  ctx.fillText(
    `${toPersianDigits(data.summary.minorityCount)} مورد`,
    116 + statW / 2,
    statsY + 96
  );

  // Most Controversial Choice Highlight Box
  const hotY = 986;
  drawRoundedRect(ctx, 116, hotY, width - 232, 134, 22);
  ctx.fillStyle = '#FAF5FF';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#DDD6FE';
  ctx.stroke();

  ctx.fillStyle = '#6D28D9';
  ctx.font = '800 22px Vazirmatn, sans-serif';
  ctx.fillText('🔥 جنجالی‌ترین / خاص‌ترین انتخاب تو:', width / 2, hotY + 44);

  if (data.summary.mostControversial) {
    const hot = data.summary.mostControversial;
    ctx.fillStyle = '#111827';
    ctx.font = '900 28px Vazirmatn, sans-serif';
    ctx.fillText(
      `${hot.pickedOption.emoji} ${hot.pickedOption.label}`,
      width / 2,
      hotY + 86,
      780
    );
    ctx.fillStyle = '#5B21B6';
    ctx.font = '700 20px Vazirmatn, sans-serif';
    ctx.fillText(
      `فقط ${toPersianDigits(hot.userPercent)}٪ مردم با تو هم‌نظر بودن!`,
      width / 2,
      hotY + 118,
      780
    );
  }

  // Tilted Official Emerald Stamp (bottom-left)
  ctx.save();
  ctx.translate(230, 1200);
  ctx.rotate((-11 * Math.PI) / 180);
  drawRoundedRect(ctx, -124, -42, 248, 84, 14);
  ctx.fillStyle = 'rgba(5, 150, 105, 0.08)';
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#059669';
  ctx.stroke();
  ctx.fillStyle = '#047857';
  ctx.font = '900 24px Vazirmatn, sans-serif';
  ctx.fillText('مهر رسمی سلیقه', 0, -4);
  ctx.font = '700 16px Vazirmatn, sans-serif';
  ctx.fillText('ثبت‌شده در آرشیو بیکاری', 0, 22);
  ctx.restore();

  // Brand Footer (right-center)
  ctx.fillStyle = '#111827';
  ctx.font = '900 34px Vazirmatn, sans-serif';
  ctx.fillText('بیکاری', width / 2 + 70, 1200);

  ctx.fillStyle = '#4B5563';
  ctx.font = '600 20px Vazirmatn, sans-serif';
  ctx.fillText('وقتی کارای مهمت می‌تونن منتظر بمونن!', width / 2 + 70, 1238);

  const link = document.createElement('a');
  link.download = `bikari-taste-certificate-${Date.now()}.png`;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
