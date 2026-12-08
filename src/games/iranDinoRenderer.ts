import {
  GROUND_Y,
  PLAYER_DUCK_H,
  PLAYER_DUCK_W,
  PLAYER_STAND_H,
  PLAYER_STAND_W,
  PLAYER_X,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  type DinoObstacle,
  type DinoPowerup,
  type DinoSimulationState,
} from './iranDinoEngine';

export interface RenderParticle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
}

const INK = '#1E293B';

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function parseColorChannels(col: string): [number, number, number] {
  if (col.startsWith('#')) {
    const p = parseInt(col.slice(1), 16);
    return [(p >> 16) & 255, (p >> 8) & 255, p & 255];
  }
  const m = col.match(/\d+/g);
  if (m && m.length >= 3) {
    return [Number(m[0]), Number(m[1]), Number(m[2])];
  }
  return [255, 255, 255];
}

export function lerpHexColor(hexA: string, hexB: string, t: number): string {
  const clampT = Math.max(0, Math.min(1, t));
  const [ar, ag, ab] = parseColorChannels(hexA);
  const [br, bg, bb] = parseColorChannels(hexB);
  const r = Math.round(lerp(ar, br, clampT)).toString(16).padStart(2, '0');
  const g = Math.round(lerp(ag, bg, clampT)).toString(16).padStart(2, '0');
  const b = Math.round(lerp(ab, bb, clampT)).toString(16).padStart(2, '0');
  return `#${r}${g}${b}`;
}

function rrect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

// =====================================================================
// BALANCED LINELESS ATMOSPHERIC BACKDROPS (Clean Depth, Zero Clutter)
// =====================================================================

function renderHomeBackdrop(
  ctx: CanvasRenderingContext2D,
  dist: number,
  sunsetT: number,
  nightT: number,
  timeSec: number,
  horizonInk: string
) {
  // Soft warm cream interior -> warm golden sunset -> cozy evening slate
  let wallTop = lerpHexColor('#FCF6EB', '#F9CFA8', sunsetT);
  let wallBot = lerpHexColor('#F5E6CE', '#F0B28A', sunsetT);
  wallTop = lerpHexColor(wallTop, '#1A2233', nightT);
  wallBot = lerpHexColor(wallBot, '#253047', nightT);

  const wallGrad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  wallGrad.addColorStop(0, wallTop);
  wallGrad.addColorStop(1, wallBot);
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, WORLD_WIDTH, GROUND_Y);

  // Delicate wall trim molding
  ctx.fillStyle = lerpHexColor('#EFE0C9', '#2E3B52', nightT);
  ctx.fillRect(0, 0, WORLD_WIDTH, 10);

  // Soft Parallax Interior Elements (Flat-editorial, NO heavy black outlines so runner pops!)
  const repeatW = 940;
  const parX = -(dist * 0.22) % repeatW;

  for (let copy = -1; copy <= 1; copy++) {
    const base = parX + copy * repeatW;

    // 1. Soft Arched Orosi Window with Gentle Stained Glass & Sunlight Glow
    const wx = base + 95;
    const wy = 36;
    const ww = 104;
    const wh = 128;

    // Soft wood casing
    rrect(ctx, wx - 5, wy - 5, ww + 10, wh + 10, 52);
    ctx.fillStyle = lerpHexColor('#B98B63', '#3D2E27', nightT);
    ctx.fill();

    ctx.save();
    rrect(ctx, wx, wy, ww, wh, 48);
    ctx.clip();
    const winSky = lerpHexColor(
      lerpHexColor('#BAE6FD', '#FDBA74', sunsetT),
      '#111827',
      nightT
    );
    ctx.fillStyle = winSky;
    ctx.fillRect(wx, wy, ww, wh);

    if (nightT > 0.35) {
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.arc(wx + 72, wy + 34, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = winSky;
      ctx.beginPath();
      ctx.arc(wx + 76, wy + 31, 8, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Soft distant greenery in window
      ctx.fillStyle = lerpHexColor('#86EFAC', '#4ADE80', sunsetT * 0.3);
      ctx.beginPath();
      ctx.arc(wx + 24, wy + wh, 30, 0, Math.PI * 2);
      ctx.arc(wx + 74, wy + wh + 4, 34, 0, Math.PI * 2);
      ctx.fill();
    }

    // Muted pastel stained-glass diamonds
    const jewels = ['#FB7185', '#FBBF24', '#34D399', '#38BDF8'];
    ctx.globalAlpha = 0.42;
    for (let i = 0; i < 3; i++) {
      const dx = wx + 22 + i * 30;
      const dy = wy + 32;
      ctx.fillStyle = jewels[i];
      ctx.beginPath();
      ctx.moveTo(dx, dy - 11);
      ctx.lineTo(dx + 10, dy);
      ctx.lineTo(dx, dy + 11);
      ctx.lineTo(dx - 10, dy);
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    // Window crossbars (soft wood tone)
    ctx.strokeStyle = lerpHexColor('#B98B63', '#3D2E27', nightT);
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(wx + ww / 2, wy);
    ctx.lineTo(wx + ww / 2, wy + wh);
    ctx.moveTo(wx + 4, wy + 60);
    ctx.lineTo(wx + ww - 4, wy + 60);
    ctx.stroke();

    // Soft side curtains (muted rose-terracotta)
    const curtCol = lerpHexColor('#D9777F', '#5E2B35', nightT);
    for (const sx of [wx - 12, wx + ww - 6]) {
      rrect(ctx, sx, wy - 4, 18, wh + 18, 6);
      ctx.fillStyle = curtCol;
      ctx.fill();
    }

    // Gentle diagonal sunlight beam
    if (nightT < 0.7) {
      ctx.save();
      const beam = ctx.createLinearGradient(wx + 30, wy + 40, wx + 150, GROUND_Y);
      beam.addColorStop(0, `rgba(255, 248, 220, ${0.22 * (1 - nightT)})`);
      beam.addColorStop(1, 'rgba(255, 248, 220, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(wx + 12, wy + 38);
      ctx.lineTo(wx + ww - 12, wy + 38);
      ctx.lineTo(wx + ww + 82, GROUND_Y);
      ctx.lineTo(wx + 66, GROUND_Y);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // 2. Soft Framed Landscape Art + Minimal Sofa Silhouette
    const sx = base + 275;
    // Frame
    rrect(ctx, sx + 22, 54, 72, 50, 5);
    ctx.fillStyle = lerpHexColor('#C49A6C', '#4A392C', nightT);
    ctx.fill();
    ctx.fillStyle = lerpHexColor('#E0F2FE', '#334155', nightT);
    ctx.fillRect(sx + 28, 60, 60, 38);
    ctx.fillStyle = lerpHexColor('#94A3B8', '#475569', nightT);
    ctx.beginPath();
    ctx.moveTo(sx + 28, 98);
    ctx.lineTo(sx + 52, 70);
    ctx.lineTo(sx + 74, 98);
    ctx.closePath();
    ctx.fill();

    // Soft Teal Sofa (muted editorial tone, lineless)
    const sofaCol = lerpHexColor('#7FB3AC', '#294846', nightT);
    const sofaSeat = lerpHexColor('#98C7C0', '#365E5B', nightT);
    rrect(ctx, sx, GROUND_Y - 58, 118, 38, 12);
    ctx.fillStyle = sofaCol;
    ctx.fill();
    rrect(ctx, sx + 6, GROUND_Y - 32, 106, 22, 8);
    ctx.fillStyle = sofaSeat;
    ctx.fill();
    ctx.fillStyle = lerpHexColor('#FBBF24', '#926B18', nightT);
    ctx.save();
    ctx.translate(sx + 24, GROUND_Y - 34);
    ctx.rotate(-0.15);
    rrect(ctx, -9, -9, 18, 18, 5);
    ctx.fill();
    ctx.restore();

    // 3. Soft Pendulum Wall Clock
    const cx = base + 460;
    const cy = 48;
    rrect(ctx, cx - 17, cy, 34, 62, 9);
    ctx.fillStyle = lerpHexColor('#B4845E', '#473426', nightT);
    ctx.fill();
    ctx.fillStyle = lerpHexColor('#FFFBEB', '#CBD5E1', nightT);
    ctx.beginPath();
    ctx.arc(cx, cy + 18, 11.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = lerpHexColor('#3B2A1E', '#1E293B', nightT);
    rrect(ctx, cx - 10, cy + 33, 20, 23, 4);
    ctx.fill();
    const swing = Math.sin(timeSec * 3.3) * 0.25;
    ctx.save();
    ctx.translate(cx, cy + 34);
    ctx.rotate(swing);
    ctx.strokeStyle = '#FCD34D';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 16);
    ctx.stroke();
    ctx.fillStyle = '#FBBF24';
    ctx.beginPath();
    ctx.arc(0, 17, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 4. Soft Walnut Console + Old CRT TV with White Lace Doily & Small Plant
    const tx = base + 572;
    const ty = GROUND_Y - 94;
    ctx.fillStyle = lerpHexColor('#A67B5B', '#3E2D22', nightT);
    rrect(ctx, tx - 8, GROUND_Y - 40, 108, 34, 4);
    ctx.fill();
    ctx.fillRect(tx, GROUND_Y - 6, 6, 6);
    ctx.fillRect(tx + 86, GROUND_Y - 6, 6, 6);

    // Small Potted Plant
    ctx.fillStyle = lerpHexColor('#E2E8F0', '#475569', nightT);
    ctx.fillRect(tx - 2, GROUND_Y - 54, 14, 14);
    ctx.fillStyle = lerpHexColor('#4ADE80', '#166534', nightT);
    ctx.beginPath();
    ctx.arc(tx + 5, GROUND_Y - 58, 8, 0, Math.PI * 2);
    ctx.fill();

    // Antennas
    ctx.strokeStyle = lerpHexColor('#94A3B8', '#64748B', nightT);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tx + 52, ty);
    ctx.lineTo(tx + 36, ty - 18);
    ctx.moveTo(tx + 52, ty);
    ctx.lineTo(tx + 68, ty - 16);
    ctx.stroke();

    // CRT TV
    rrect(ctx, tx + 18, ty, 72, 48, 8);
    ctx.fillStyle = lerpHexColor('#B4845E', '#473426', nightT);
    ctx.fill();
    rrect(ctx, tx + 24, ty + 7, 46, 34, 8);
    ctx.fillStyle = nightT > 0.35 ? '#38BDF8' : lerpHexColor('#64748B', '#334155', nightT);
    ctx.fill();
    // White Lace Doily on TV
    ctx.fillStyle = lerpHexColor('#FFFFFF', '#E2E8F0', nightT);
    ctx.beginPath();
    ctx.moveTo(tx + 24, ty - 1);
    ctx.lineTo(tx + 82, ty - 1);
    ctx.lineTo(tx + 79, ty + 11);
    for (let lx = tx + 76; lx >= tx + 28; lx -= 8) {
      ctx.quadraticCurveTo(lx - 4, ty + 16, lx - 8, ty + 11);
    }
    ctx.closePath();
    ctx.fill();

    // 5. Floor Lamp (Warm Night Cone)
    const lx = base + 786;
    ctx.strokeStyle = lerpHexColor('#A67B5B', '#473426', nightT);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(lx, GROUND_Y);
    ctx.lineTo(lx, GROUND_Y - 108);
    ctx.stroke();
    if (nightT > 0.15) {
      ctx.save();
      const cone = ctx.createLinearGradient(lx, GROUND_Y - 108, lx, GROUND_Y + 8);
      cone.addColorStop(0, `rgba(253, 224, 71, ${0.34 * nightT})`);
      cone.addColorStop(1, 'rgba(253, 224, 71, 0)');
      ctx.fillStyle = cone;
      ctx.beginPath();
      ctx.moveTo(lx - 18, GROUND_Y - 98);
      ctx.lineTo(lx + 18, GROUND_Y - 98);
      ctx.lineTo(lx + 82, GROUND_Y + 10);
      ctx.lineTo(lx - 82, GROUND_Y + 10);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = nightT > 0.35 ? '#FEF08A' : lerpHexColor('#FDE68A', '#92793E', nightT);
    ctx.beginPath();
    ctx.moveTo(lx - 13, GROUND_Y - 130);
    ctx.lineTo(lx + 13, GROUND_Y - 130);
    ctx.lineTo(lx + 21, GROUND_Y - 98);
    ctx.lineTo(lx - 21, GROUND_Y - 98);
    ctx.closePath();
    ctx.fill();
  }

  // Soft Baseboard
  ctx.fillStyle = lerpHexColor('#D8BFA3', '#2E251F', nightT);
  ctx.fillRect(0, GROUND_Y - 10, WORLD_WIDTH, 10);

  // Clean Floor + Balanced Persian Rug Strip
  ctx.fillStyle = lerpHexColor('#EDE0D0', '#1E2430', nightT);
  ctx.fillRect(0, GROUND_Y, WORLD_WIDTH, WORLD_HEIGHT - GROUND_Y);

  ctx.fillStyle = lerpHexColor('#BE123C', '#7F1D1D', nightT);
  ctx.fillRect(0, GROUND_Y + 4, WORLD_WIDTH, 34);
  ctx.fillStyle = lerpHexColor('#FDE68A', '#92793E', nightT);
  ctx.fillRect(0, GROUND_Y + 7, WORLD_WIDTH, 2.5);
  ctx.fillRect(0, GROUND_Y + 33, WORLD_WIDTH, 2.5);

  const tileW = 88;
  const carpetOff = -(dist % tileW);
  for (let x = carpetOff - tileW; x < WORLD_WIDTH + tileW; x += tileW) {
    const mx = x + tileW / 2;
    const my = GROUND_Y + 21;
    ctx.fillStyle = lerpHexColor('#1E3A8A', '#172554', nightT);
    ctx.beginPath();
    ctx.moveTo(mx, my - 8);
    ctx.lineTo(mx + 18, my);
    ctx.lineTo(mx, my + 8);
    ctx.lineTo(mx - 18, my);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = lerpHexColor('#FBBF24', '#B45309', nightT);
    ctx.beginPath();
    ctx.moveTo(mx, my - 4);
    ctx.lineTo(mx + 8, my);
    ctx.lineTo(mx, my + 4);
    ctx.lineTo(mx - 8, my);
    ctx.closePath();
    ctx.fill();

    // Subtle Chrome-Dino dashes on floor strip below rug
    ctx.fillStyle = horizonInk;
    ctx.globalAlpha = 0.25;
    ctx.fillRect(x + 14, GROUND_Y + 47, 14, 2);
    ctx.fillRect(x + 60, GROUND_Y + 53, 6, 2);
    ctx.globalAlpha = 1;
  }

  // Crisp Chrome-Dino Horizon Line
  ctx.strokeStyle = horizonInk;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  ctx.lineTo(WORLD_WIDTH, GROUND_Y);
  ctx.stroke();
}

function renderSchoolBackdrop(
  ctx: CanvasRenderingContext2D,
  dist: number,
  sunsetT: number,
  nightT: number,
  timeSec: number,
  horizonInk: string,
  cameraX: number,
  viewWidth: number
) {
  // Airy sky gradient
  let skyTop = lerpHexColor('#8ED6FA', '#F7A97E', sunsetT);
  let skyBot = lerpHexColor('#ECF7FE', '#FCE3A4', sunsetT);
  skyTop = lerpHexColor(skyTop, '#111827', nightT);
  skyBot = lerpHexColor(skyBot, '#1E293B', nightT);

  const skyGrad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  skyGrad.addColorStop(0, skyTop);
  skyGrad.addColorStop(1, skyBot);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, WORLD_WIDTH, GROUND_Y);

  const skyAnchorX = Math.min(WORLD_WIDTH - 64, cameraX + viewWidth - 110);

  // Sun / Moon & Stars
  if (nightT > 0.15) {
    ctx.save();
    ctx.fillStyle = '#FEF08A';
    for (const [sx, sy, sr] of [
      [95, 36, 2],
      [215, 52, 1.6],
      [350, 28, 2.2],
      [485, 44, 1.8],
      [660, 30, 2.2],
      [795, 48, 1.8],
    ]) {
      ctx.globalAlpha = nightT * (0.55 + 0.45 * Math.sin(timeSec * 3.2 + sx));
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = nightT;
    ctx.beginPath();
    ctx.arc(skyAnchorX, 52, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = skyTop;
    ctx.beginPath();
    ctx.arc(skyAnchorX + 8, 47, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else {
    ctx.save();
    const sunY = lerp(52, 110, sunsetT);
    const halo = ctx.createRadialGradient(skyAnchorX, sunY, 6, skyAnchorX, sunY, 44);
    halo.addColorStop(0, 'rgba(254, 243, 199, 0.95)');
    halo.addColorStop(1, 'rgba(254, 243, 199, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(skyAnchorX, sunY, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Soft Atmospheric Alborz Mountains (anchored cleanly to GROUND_Y, lineless!)
  const mtnW = 900;
  const mtnOff = -(dist * 0.06) % mtnW;
  ctx.fillStyle = lerpHexColor(
    lerpHexColor('#C5E0F8', '#E4A88B', sunsetT * 0.55),
    '#232F46',
    nightT
  );
  for (let copy = -1; copy <= 1; copy++) {
    const mx = mtnOff + copy * mtnW;
    ctx.beginPath();
    ctx.moveTo(mx, GROUND_Y);
    ctx.lineTo(mx + 145, GROUND_Y - 115);
    ctx.lineTo(mx + 275, GROUND_Y - 78);
    ctx.lineTo(mx + 425, GROUND_Y - 134);
    ctx.lineTo(mx + 585, GROUND_Y - 84);
    ctx.lineTo(mx + 745, GROUND_Y - 122);
    ctx.lineTo(mx + 900, GROUND_Y);
    ctx.closePath();
    ctx.fill();
  }

  // Soft Clouds
  const cloudW = 900;
  const cloudOff = -(dist * 0.1) % cloudW;
  ctx.fillStyle =
    nightT > 0.5 ? 'rgba(148,163,184,0.16)' : 'rgba(255,255,255,0.82)';
  for (let copy = -1; copy <= 1; copy++) {
    const cx = cloudOff + copy * cloudW;
    for (const [x, y, s] of [
      [120, 46, 1],
      [410, 34, 0.85],
      [635, 58, 1.05],
    ]) {
      ctx.beginPath();
      ctx.arc(cx + x, y, 14 * s, 0, Math.PI * 2);
      ctx.arc(cx + x + 15 * s, y - 5 * s, 18 * s, 0, Math.PI * 2);
      ctx.arc(cx + x + 32 * s, y, 14 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Soft Distant Courtyard Shrubs
  const hedgeOff = -(dist * 0.14) % 450;
  ctx.fillStyle = lerpHexColor('#A7F3D0', '#1B3B2B', nightT);
  for (let copy = -1; copy <= 2; copy++) {
    const hx = hedgeOff + copy * 450;
    for (let sx = 0; sx < 450; sx += 58) {
      ctx.beginPath();
      ctx.arc(hx + sx, GROUND_Y, 22, Math.PI, 0);
      ctx.fill();
    }
  }

  // Midground School Courtyard Elements (Clean Flat Editorial, Lineless so foreground pops!)
  const repeatW = 960;
  const parX = -(dist * 0.22) % repeatW;
  for (let copy = -1; copy <= 1; copy++) {
    const base = parX + copy * repeatW;

    // 1. Clean Classroom Building
    const bx = base + 42;
    const bw = 340;
    const by = GROUND_Y - 128;
    ctx.fillStyle = lerpHexColor('#F5E6C8', '#2E3B52', nightT);
    ctx.fillRect(bx, by, bw, 128);
    // Warm brick cornice & pillars
    ctx.fillStyle = lerpHexColor('#D4845A', '#472E25', nightT);
    ctx.fillRect(bx - 4, by - 10, bw + 8, 11);
    for (let px = bx; px <= bx + bw - 12; px += 108) {
      ctx.fillRect(px, by, 10, 128);
    }
    // Windows
    for (let i = 0; i < 3; i++) {
      const winX = bx + 26 + i * 108;
      const winY = by + 28;
      ctx.fillStyle = nightT > 0.35 ? '#FDE047' : '#BAE6FD';
      ctx.fillRect(winX, winY, 54, 42);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillRect(winX + 26, winY, 2, 42);
      ctx.fillRect(winX, winY + 20, 54, 2);
    }
    // School Door & Bell Clock
    ctx.fillStyle = lerpHexColor('#60A5FA', '#1E3A8A', nightT);
    ctx.fillRect(bx + 150, GROUND_Y - 54, 34, 54);
    // Wall clock with subtle bezel and hands
    ctx.fillStyle = lerpHexColor('#D4845A', '#472E25', nightT);
    ctx.beginPath();
    ctx.arc(bx + 167, by + 14, 11.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(bx + 167, by + 14, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(bx + 167, by + 14);
    ctx.lineTo(bx + 167, by + 8);
    ctx.moveTo(bx + 167, by + 14);
    ctx.lineTo(bx + 172, by + 15);
    ctx.stroke();
    // Brass electric school bell
    ctx.fillStyle = lerpHexColor('#D97706', '#92400E', nightT);
    ctx.beginPath();
    ctx.arc(bx + 188, by + 15, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FCD34D';
    ctx.beginPath();
    ctx.arc(bx + 187.5, by + 14.5, 4, 0, Math.PI * 2);
    ctx.fill();

    // 2. Brick Courtyard Wall + Flagpole
    const wallX = base + 392;
    ctx.fillStyle = lerpHexColor('#D98B62', '#4F2B1D', nightT);
    ctx.fillRect(wallX, GROUND_Y - 52, 200, 52);
    ctx.fillStyle = lerpHexColor('#E2E8F0', '#475569', nightT);
    ctx.fillRect(wallX - 2, GROUND_Y - 57, 204, 6);

    const fx = wallX + 46;
    ctx.strokeStyle = lerpHexColor('#CBD5E1', '#64748B', nightT);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(fx, GROUND_Y - 57);
    ctx.lineTo(fx, GROUND_Y - 156);
    ctx.stroke();
    ctx.fillStyle = '#4ADE80';
    ctx.fillRect(fx + 2, GROUND_Y - 154, 28, 6);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(fx + 2, GROUND_Y - 148, 28, 6);
    ctx.fillStyle = '#FB7185';
    ctx.fillRect(fx + 2, GROUND_Y - 142, 28, 6);

    // 3. Volleyball Net
    const vx = base + 635;
    ctx.strokeStyle = lerpHexColor('#64748B', '#475569', nightT);
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(vx, GROUND_Y);
    ctx.lineTo(vx, GROUND_Y - 104);
    ctx.moveTo(vx + 102, GROUND_Y);
    ctx.lineTo(vx + 102, GROUND_Y - 104);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillRect(vx, GROUND_Y - 98, 102, 28);

    // 4. Soft Layered Plane Tree
    const treeX = base + 845;
    const sway = Math.sin(timeSec * 1.9 + copy) * 2;
    ctx.fillStyle = lerpHexColor('#A67B5B', '#3E2D22', nightT);
    ctx.fillRect(treeX - 6, GROUND_Y - 76, 12, 76);
    ctx.fillStyle = lerpHexColor('#4ADE80', '#166534', nightT);
    ctx.beginPath();
    ctx.arc(treeX - 20 + sway, GROUND_Y - 82, 22, 0, Math.PI * 2);
    ctx.arc(treeX + 20 + sway, GROUND_Y - 82, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = lerpHexColor('#22C55E', '#15803D', nightT);
    ctx.beginPath();
    ctx.arc(treeX + sway, GROUND_Y - 104, 30, 0, Math.PI * 2);
    ctx.fill();
  }

  // Clean Schoolyard Mosaic Ground + Chrome-Dino Horizon Line
  ctx.fillStyle = lerpHexColor('#E2E8F0', '#1E293B', nightT);
  ctx.fillRect(0, GROUND_Y, WORLD_WIDTH, WORLD_HEIGHT - GROUND_Y);

  const yardTile = 92;
  const off = -(dist % yardTile);
  ctx.fillStyle = horizonInk;
  ctx.globalAlpha = 0.22;
  for (let x = off - yardTile; x < WORLD_WIDTH + yardTile; x += yardTile) {
    ctx.fillRect(x + 16, GROUND_Y + 14, 24, 2.5);
    ctx.fillRect(x + 62, GROUND_Y + 26, 8, 2.5);
  }
  ctx.globalAlpha = 1;

  ctx.strokeStyle = horizonInk;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  ctx.lineTo(WORLD_WIDTH, GROUND_Y);
  ctx.stroke();
}

// =====================================================================
// CRISP & EXPRESSIVE FOREGROUND RUNNER (Clean Colors + Thin Ink Outline)
// =====================================================================

function renderRunner(
  ctx: CanvasRenderingContext2D,
  state: DinoSimulationState,
  timeSec: number,
  ink: string
) {
  const { player, theme, powerupTimer, status } = state;
  const isDuck = player.isDucking;
  const w = isDuck ? PLAYER_DUCK_W : PLAYER_STAND_W;
  const h = isDuck ? PLAYER_DUCK_H : PLAYER_STAND_H;
  const cx = PLAYER_X + w / 2;
  const by = player.y;

  // Ground shadow
  const heightAbove = Math.max(0, GROUND_Y - by);
  const shScale = Math.max(0.35, 1 - heightAbove / 200);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
  ctx.beginPath();
  ctx.ellipse(cx, GROUND_Y + 3.5, (w * 0.48) * shScale, 4 * shScale, 0, 0, Math.PI * 2);
  ctx.fill();

  if (powerupTimer > 0) {
    const pulse = 1 + Math.sin(timeSec * 12) * 0.05;
    ctx.save();
    ctx.strokeStyle = theme === 'home' ? '#F59E0B' : '#0EA5E9';
    ctx.fillStyle = theme === 'home' ? 'rgba(250, 204, 21, 0.18)' : 'rgba(56, 189, 248, 0.18)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(cx, by - h * 0.52, (w * 0.8) * pulse, (h * 0.68) * pulse, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  ctx.translate(cx, by);
  ctx.scale(player.squashX, player.squashY);

  const isHome = theme === 'home';
  const isCrashed = status === 'gameover';
  const stride = player.grounded ? Math.sin(player.runPhase) : 0.65;
  const bob = player.grounded ? Math.abs(Math.sin(player.runPhase)) * -2.6 : 0;

  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.9;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (isDuck) {
    ctx.save();
    ctx.translate(0, -13);
    ctx.rotate(0.16);

    // Legs stretched cleanly back
    rrect(ctx, -24, 3, 20, 7, 3.5);
    ctx.fillStyle = isHome ? '#FFFFFF' : '#334155';
    ctx.fill();
    ctx.stroke();
    if (isHome) {
      ctx.fillStyle = '#E11D48';
      ctx.fillRect(-19, 4, 3.5, 5);
      ctx.fillRect(-12, 4, 3.5, 5);
    } else {
      rrect(ctx, -19, -14, 15, 13, 4);
      ctx.fillStyle = '#F97316';
      ctx.fill();
      ctx.stroke();
    }

    // Shirt Torso
    rrect(ctx, -10, -8, 24, 15, 6);
    ctx.fillStyle = isHome ? '#0D9488' : '#1D4ED8';
    ctx.fill();
    ctx.stroke();

    // Head
    ctx.fillStyle = '#FDBA74';
    ctx.beginPath();
    ctx.arc(17, -4, 10.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Hair
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    if (isHome) {
      ctx.moveTo(8, -10);
      ctx.lineTo(11, -19);
      ctx.lineTo(17, -12);
      ctx.lineTo(23, -18);
      ctx.lineTo(25, -9);
    } else {
      ctx.arc(15, -8, 10, Math.PI * 0.9, Math.PI * 0.05);
    }
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.arc(21.5, -5, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.restore();
    return;
  }

  // Running Legs
  const legA = stride * 11;
  const legB = -stride * 11;
  const liftA = Math.max(0, -Math.cos(player.runPhase)) * 6;
  const liftB = Math.max(0, Math.cos(player.runPhase)) * 6;

  const drawLeg = (dx: number, lift: number) => {
    ctx.save();
    ctx.lineWidth = 6.2;
    ctx.strokeStyle = '#334155';
    ctx.beginPath();
    ctx.moveTo(0, -18 + bob);
    ctx.lineTo(dx * 0.55, -9 + bob - lift * 0.4);
    ctx.lineTo(dx, -3 - lift);
    ctx.stroke();
    // Sock/shoe accent
    ctx.fillStyle = isHome ? '#FFFFFF' : '#0F172A';
    rrect(ctx, dx - 4, -7 - lift, 11, 6, 3);
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = ink;
    ctx.stroke();
    if (isHome) {
      ctx.fillStyle = '#E11D48';
      ctx.fillRect(dx - 2, -6 - lift, 4, 2);
    }
    ctx.restore();
  };

  drawLeg(legB - 2, liftB);
  drawLeg(legA + 2, liftA);

  // Backpack for School Theme
  if (!isHome) {
    rrect(ctx, -19, -37 + bob, 12, 20, 4.5);
    ctx.fillStyle = '#F97316';
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(-16, -29 + bob, 6, 5);
  }

  // Shirt Torso
  rrect(ctx, -10, -38 + bob, 20, 22, 6);
  ctx.fillStyle = isHome ? '#0D9488' : '#1D4ED8';
  ctx.fill();
  ctx.stroke();

  if (isHome) {
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(-9, -30 + bob, 18, 4.5);
  } else {
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(-3, -38 + bob);
    ctx.lineTo(3, -32 + bob);
    ctx.lineTo(7, -38 + bob);
    ctx.closePath();
    ctx.fill();
  }

  // Pumping Arm (+ Sandwich for School)
  ctx.save();
  ctx.translate(2, -31 + bob);
  ctx.rotate(-stride * 0.45);
  rrect(ctx, -2.5, 0, 6, 13, 3);
  ctx.fillStyle = '#FDBA74';
  ctx.fill();
  ctx.stroke();
  if (!isHome) {
    rrect(ctx, 2, 8, 10, 7, 2);
    ctx.fillStyle = '#FDE68A';
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(4, 10.5, 6, 2);
  }
  ctx.restore();

  // Warm Expressive Head
  ctx.fillStyle = '#FDBA74';
  ctx.beginPath();
  ctx.arc(2, -47 + bob, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Rosy cheek
  ctx.fillStyle = 'rgba(244, 114, 182, 0.42)';
  ctx.beginPath();
  ctx.arc(1.5, -43 + bob, 2.4, 0, Math.PI * 2);
  ctx.fill();

  // Hair
  ctx.fillStyle = '#1E293B';
  if (isHome) {
    ctx.beginPath();
    ctx.moveTo(-8, -50 + bob);
    ctx.lineTo(-11, -59 + bob);
    ctx.lineTo(-3, -55 + bob);
    ctx.lineTo(2, -63 + bob);
    ctx.lineTo(7, -55 + bob);
    ctx.lineTo(13, -59 + bob);
    ctx.lineTo(10, -49 + bob);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(1, -50 + bob, 10.8, Math.PI * 0.92, Math.PI * 0.08);
    ctx.fill();
  }

  // Face Expression
  if (isCrashed) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(4, -50 + bob);
    ctx.lineTo(9, -45 + bob);
    ctx.moveTo(9, -50 + bob);
    ctx.lineTo(4, -45 + bob);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(6.8, -48 + bob, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.arc(7.6, -48 + bob, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(6.5, -42.5 + bob, 2.6, 0.1, Math.PI * 0.85);
    ctx.stroke();
  }

  ctx.restore();
}

// =====================================================================
// CRISP CHARMING OBSTACLES & POWERUPS
// =====================================================================

function renderObstacle(ctx: CanvasRenderingContext2D, obs: DinoObstacle, ink: string) {
  ctx.save();
  const cx = obs.x + obs.width / 2;
  const cy = obs.yBottom - obs.height / 2;

  if (!obs.isAerial && !obs.smashed) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
    ctx.beginPath();
    ctx.ellipse(cx, GROUND_Y + 3, obs.width * 0.45, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.translate(cx, cy);
  if (obs.smashed || obs.kind === 'flying-slipper' || obs.kind === 'plastic-ball') {
    ctx.rotate(obs.spin);
  }
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.9;

  switch (obs.kind) {
    case 'dad-newspaper': {
      rrect(ctx, -21, 10, 42, 15, 6);
      ctx.fillStyle = '#334155';
      ctx.fill();
      ctx.stroke();

      rrect(ctx, -18, -7, 36, 20, 6);
      ctx.fillStyle = '#38BDF8';
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#E0F2FE';
      ctx.fillRect(-11, -6, 3.5, 18);
      ctx.fillRect(-1, -6, 3.5, 18);
      ctx.fillRect(9, -6, 3.5, 18);

      // Bald Head with warm skin & crisp white specular dot
      ctx.fillStyle = '#FDBA74';
      ctx.beginPath();
      ctx.arc(0, -15, 12.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.ellipse(-4, -22, 4, 1.8, -0.35, 0, Math.PI * 2);
      ctx.fill();

      // Scowling Eyes & Thick Handlebar Mustache
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.arc(-4.5, -15, 1.7, 0, Math.PI * 2);
      ctx.arc(4.5, -15, 1.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-8, -19);
      ctx.lineTo(-2, -16.5);
      ctx.moveTo(8, -19);
      ctx.lineTo(2, -16.5);
      ctx.stroke();
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.moveTo(-11, -8);
      ctx.quadraticCurveTo(0, -13, 11, -8);
      ctx.quadraticCurveTo(0, -4, -11, -8);
      ctx.fill();

      if (obs.variant === 0) {
        rrect(ctx, -24, -1, 21, 16, 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#64748B';
        ctx.fillRect(-21, 3, 14, 2);
        ctx.fillRect(-21, 7, 11, 2);
      } else {
        rrect(ctx, -22, -1, 9, 17, 2.5);
        ctx.fillStyle = '#1E293B';
        ctx.fill();
        ctx.fillStyle = '#EF4444';
        ctx.fillRect(-19, 2, 3, 3);
      }
      break;
    }

    case 'carpet-tea': {
      rrect(ctx, -25, 2, 50, 14, 7);
      ctx.fillStyle = '#BE123C';
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FDE68A';
      ctx.beginPath();
      ctx.arc(-19, 9, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      rrect(ctx, -21, -3, 42, 5, 2);
      ctx.fillStyle = '#CBD5E1';
      ctx.fill();
      ctx.stroke();

      rrect(ctx, -14, -16, 10, 13, 2);
      ctx.fillStyle = '#B45309';
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.arc(10, -9, 8, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'vacuum-cleaner': {
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.moveTo(8, 3);
      ctx.bezierCurveTo(22, -14, 27, 11, 15, 15);
      ctx.stroke();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.9;

      rrect(ctx, -24, -6, 35, 20, 10);
      ctx.fillStyle = '#EF4444';
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.arc(-16, 14, 4.8, 0, Math.PI * 2);
      ctx.arc(2, 14, 4.8, 0, Math.PI * 2);
      ctx.fill();
      rrect(ctx, 13, 10, 15, 6, 2);
      ctx.fillStyle = '#334155';
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'flying-slipper': {
      const sole = obs.variant === 0 ? '#F43F5E' : '#0284C7';
      const strap = obs.variant === 0 ? '#FECDD3' : '#BAE6FD';
      ctx.fillStyle = sole;
      ctx.beginPath();
      ctx.ellipse(0, 3, 20, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = strap;
      ctx.beginPath();
      ctx.moveTo(-11, 1);
      ctx.bezierCurveTo(-9, -12, 9, -12, 11, 1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'nazem-ruler': {
      rrect(ctx, -13, -5, 26, 35, 5);
      ctx.fillStyle = '#1E293B';
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(-5, -5);
      ctx.lineTo(0, 7);
      ctx.lineTo(5, -5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(-1.5, -1, 3, 10);

      ctx.fillStyle = '#FDBA74';
      ctx.beginPath();
      ctx.arc(0, -16, 10.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.arc(0, -19, 10.5, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#E0F2FE';
      ctx.fillRect(-8, -19, 6, 4.5);
      ctx.strokeRect(-8, -19, 6, 4.5);
      ctx.fillRect(2, -19, 6, 4.5);
      ctx.strokeRect(2, -19, 6, 4.5);
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(-5, -11, 10, 3);

      ctx.save();
      ctx.translate(-15, -6);
      ctx.rotate(-0.42);
      rrect(ctx, -2.5, -22, 5, 28, 1.5);
      ctx.fillStyle = '#FACC15';
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      break;
    }

    case 'books-backpack': {
      rrect(ctx, -22, 9, 29, 10, 2.5);
      ctx.fillStyle = '#2563EB';
      ctx.fill();
      ctx.stroke();
      rrect(ctx, -20, -2, 27, 10, 2.5);
      ctx.fillStyle = '#16A34A';
      ctx.fill();
      ctx.stroke();
      rrect(ctx, -18, -12, 23, 9, 2.5);
      ctx.fillStyle = '#EF4444';
      ctx.fill();
      ctx.stroke();
      rrect(ctx, 5, -7, 18, 25, 5);
      ctx.fillStyle = '#F97316';
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'bench-trash': {
      ctx.fillStyle = '#334155';
      ctx.fillRect(-26, 4, 4, 14);
      ctx.fillRect(0, 4, 4, 14);
      rrect(ctx, -29, -4, 35, 8, 2.5);
      ctx.fillStyle = '#B45309';
      ctx.fill();
      ctx.stroke();
      rrect(ctx, -29, -14, 35, 7, 2.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0284C7';
      ctx.beginPath();
      ctx.moveTo(10, -10);
      ctx.lineTo(28, -10);
      ctx.lineTo(25, 18);
      ctx.lineTo(13, 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'plastic-ball': {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(-16, -15, 32, 10);
      ctx.fillRect(-16, 6, 32, 10);
      ctx.restore();
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case 'paper-plane': {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(-20, 2);
      ctx.lineTo(19, -7);
      ctx.lineTo(12, 9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#60A5FA';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-4, -1);
      ctx.lineTo(14, -4);
      ctx.stroke();
      break;
    }
  }

  ctx.restore();
}

function renderPowerup(
  ctx: CanvasRenderingContext2D,
  p: DinoPowerup,
  timeSec: number,
  ink: string
) {
  const bob = Math.sin(p.bobPhase) * 4.5;
  const cx = p.x + p.width / 2;
  const cy = p.yCenter + bob;

  ctx.save();
  ctx.translate(cx, cy);

  const haloR = 23 + Math.sin(timeSec * 8) * 2.5;
  ctx.fillStyle =
    p.theme === 'home' ? 'rgba(250, 204, 21, 0.25)' : 'rgba(56, 189, 248, 0.25)';
  ctx.beginPath();
  ctx.arc(0, 0, haloR, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.8;

  if (p.theme === 'home') {
    rrect(ctx, -14, -5, 28, 16, 3);
    ctx.fillStyle = '#B91C1C';
    ctx.fill();
    ctx.stroke();
    rrect(ctx, -7, -14, 17, 11, 2);
    ctx.fillStyle = '#22C55E';
    ctx.fill();
    ctx.stroke();
  } else {
    rrect(ctx, -14, -8, 14, 19, 3);
    ctx.fillStyle = '#F59E0B';
    ctx.fill();
    ctx.stroke();
    rrect(ctx, 2, -9, 12, 20, 3);
    ctx.fillStyle = '#FB923C';
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

export function renderDinoScene(
  ctx: CanvasRenderingContext2D,
  sim: DinoSimulationState,
  sunsetT: number,
  nightT: number,
  timeSec: number,
  particles: RenderParticle[],
  shakeAmp: number,
  cameraX = 0,
  viewWidth = WORLD_WIDTH
) {
  ctx.save();
  if (shakeAmp > 0) {
    ctx.translate((Math.random() - 0.5) * shakeAmp * 2, (Math.random() - 0.5) * shakeAmp * 2);
  }
  if (cameraX !== 0) {
    ctx.translate(-cameraX, 0);
  }

  const horizonInk = lerpHexColor('#242933', '#E2E8F0', nightT);

  if (sim.theme === 'home') {
    renderHomeBackdrop(ctx, sim.distancePx, sunsetT, nightT, timeSec, horizonInk);
  } else {
    renderSchoolBackdrop(
      ctx,
      sim.distancePx,
      sunsetT,
      nightT,
      timeSec,
      horizonInk,
      cameraX,
      viewWidth
    );
  }

  for (const p of sim.powerups) {
    renderPowerup(ctx, p, timeSec, INK);
  }

  for (const obs of sim.obstacles) {
    renderObstacle(ctx, obs, INK);
  }

  renderRunner(ctx, sim, timeSec, INK);

  for (const pt of particles) {
    if (!pt.active) continue;
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife) * 0.85;
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  ctx.restore();
}
