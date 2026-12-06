import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  OctagonX,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  BOTTOM_CURB_Y,
  MAX_STEER_ANGLE,
  PARALLEL_PARK_LEVELS,
  PARK_HOLD_DURATION_SEC,
  PLAYER_CAR_LENGTH,
  PLAYER_CAR_WIDTH,
  PLAYER_WHEELBASE,
  TOP_CURB_Y,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  createInitialPlayerCar,
  createLevelRuntimeObstacles,
  evaluateParkingStatus,
  markParallelParkCompleted,
  resolveStreetCollisions,
  stepDynamicStreetObjects,
  stepPlayerCarPhysics,
  type ConeRuntime,
  type ControlInput,
  type ParkedCarRuntime,
  type ParkingEvaluation,
  type PlayerCarState,
  type RoundaboutDef,
  type TireTrackMark,
  type TrafficCarRuntime,
} from './parallelParkEngine';
import { toPersianDigits } from '../utils/persian';
import {
  playCrack,
  playError,
  playFanfare,
  playGlitch,
  playPop,
  playPress,
  playTick,
  vibrate,
} from '../utils/sound';
import { ConfettiCanvas } from '../components/ConfettiCanvas';
import { DrivingLicenseCertificate } from '../components/DrivingLicenseCertificate';

interface ParallelParkGameProps {
  muted: boolean;
  onToggleMute: () => void;
  onBackHome: () => void;
  onComplete: () => void;
}

interface DamageToast {
  id: number;
  message: string;
  isAlarm: boolean;
}

function getInitialLevelIndex(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = new URLSearchParams(window.location.search).get('level');
    if (!raw) return 0;
    const parsed = Number.parseInt(raw, 10);
    if (Number.isNaN(parsed)) return 0;
    return Math.max(0, Math.min(PARALLEL_PARK_LEVELS.length - 1, parsed - 1));
  } catch {
    return 0;
  }
}

function createEmptyInput(): ControlInput {
  return {
    throttle: false,
    reverse: false,
    steerLeft: false,
    steerRight: false,
    brake: false,
  };
}

function formatClockPersian(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${toPersianDigits(String(mins).padStart(2, '0'))}:${toPersianDigits(
    String(secs).padStart(2, '0')
  )}`;
}

// Deterministic asphalt speckles across the full street bounds without per-frame flicker
const ASPHALT_SPECKLES = Array.from({ length: 180 }, (_, i) => ({
  x: ((i * 73 + 29) % (WORLD_WIDTH - 20)) + 10,
  y: ((i * 53 + 19) % (WORLD_HEIGHT - 24)) + 12,
  r: i % 3 === 0 ? 1.45 : 0.95,
  alpha: i % 2 === 0 ? 0.08 : 0.045,
}));

const TREE_LOCATIONS = [72, 232, 628, 788];
const SHRUB_LOCATIONS = [148, 340, 520, 712];
const BENCH_LOCATIONS = [184, 676];
const LAMP_LOCATIONS = [115, 430, 745];

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawSidewalkTree(ctx: CanvasRenderingContext2D, x: number, y: number, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Soft cast ground shadow
  ctx.fillStyle = 'rgba(15, 23, 42, 0.2)';
  ctx.beginPath();
  ctx.ellipse(4, 5, 19, 17, 0, 0, Math.PI * 2);
  ctx.fill();

  // Outer lush dark canopy
  ctx.fillStyle = '#14532D';
  ctx.beginPath();
  ctx.arc(0, 0, 18, 0, Math.PI * 2);
  ctx.fill();

  // Mid leafy crown lobes
  ctx.fillStyle = '#16A34A';
  ctx.beginPath();
  ctx.arc(-5, -3, 11, 0, Math.PI * 2);
  ctx.arc(6, -1, 10, 0, Math.PI * 2);
  ctx.arc(0, 6, 10, 0, Math.PI * 2);
  ctx.fill();

  // Sunlit top leaf cluster
  ctx.fillStyle = '#4ADE80';
  ctx.beginPath();
  ctx.arc(-4, -5, 7.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawSidewalkShrub(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save();
  ctx.translate(x, y);

  ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
  ctx.beginPath();
  ctx.ellipse(2, 3, 13, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#15803D';
  ctx.beginPath();
  ctx.arc(-5, 0, 6.5, 0, Math.PI * 2);
  ctx.arc(5, 0, 6.5, 0, Math.PI * 2);
  ctx.arc(0, -3, 7, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#22C55E';
  ctx.beginPath();
  ctx.arc(-2, -3, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Tiny flower dots on shrub
  ctx.fillStyle = '#F472B6';
  ctx.beginPath();
  ctx.arc(-5, -1, 1.5, 0, Math.PI * 2);
  ctx.arc(4, -2, 1.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawParkBench(ctx: CanvasRenderingContext2D, x: number, y: number, flipDown = false) {
  ctx.save();
  ctx.translate(x, y);
  if (flipDown) ctx.rotate(Math.PI);

  // Drop shadow
  ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
  drawRoundedRectPath(ctx, -17, -6, 36, 15, 3);
  ctx.fill();

  // Cast-iron side frames
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(-15, -7, 3, 13);
  ctx.fillRect(12, -7, 3, 13);

  // Wooden seat & backrest slats
  ctx.fillStyle = '#B45309';
  drawRoundedRectPath(ctx, -16, -6, 32, 4.5, 1.5);
  ctx.fill();
  ctx.fillStyle = '#D97706';
  drawRoundedRectPath(ctx, -16, 0, 32, 5.5, 1.5);
  ctx.fill();

  ctx.strokeStyle = 'rgba(120, 53, 15, 0.65)';
  ctx.lineWidth = 0.8;
  ctx.strokeRect(-16, 0, 32, 5.5);

  ctx.restore();
}

function drawStreetLamp(ctx: CanvasRenderingContext2D, x: number, y: number, glowDirY: 1 | -1) {
  ctx.save();
  ctx.translate(x, y);

  // Warm ambient light pool spilling gently onto curb & asphalt edge
  const glowY = glowDirY * 18;
  const glowGrad = ctx.createRadialGradient(0, glowY, 2, 0, glowY, 44);
  glowGrad.addColorStop(0, 'rgba(254, 240, 138, 0.28)');
  glowGrad.addColorStop(0.5, 'rgba(253, 224, 71, 0.11)');
  glowGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
  ctx.fillStyle = glowGrad;
  ctx.beginPath();
  ctx.arc(0, glowY, 44, 0, Math.PI * 2);
  ctx.fill();

  // Pole arm reaching toward asphalt
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, glowDirY * 11);
  ctx.stroke();

  // Steel base disc
  ctx.fillStyle = '#1E293B';
  ctx.beginPath();
  ctx.arc(0, 0, 4.2, 0, Math.PI * 2);
  ctx.fill();

  // Warm illuminated lantern bulb
  ctx.fillStyle = '#FEF08A';
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 1.2;
  drawRoundedRectPath(ctx, -4, glowDirY * 9 - 2.5, 8, 5, 2.2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function drawZebraCrosswalk(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  length: number,
  breadth: number,
  orientation: 'vertical' | 'horizontal'
) {
  ctx.save();
  ctx.fillStyle = 'rgba(241, 245, 249, 0.72)';
  if (orientation === 'vertical') {
    const stripeH = 10;
    const gap = 9;
    for (let cy = y; cy + stripeH <= y + length; cy += stripeH + gap) {
      drawRoundedRectPath(ctx, x, cy, breadth, stripeH, 2);
      ctx.fill();
    }
  } else {
    const stripeW = 10;
    const gap = 9;
    for (let cx = x; cx + stripeW <= x + length; cx += stripeW + gap) {
      drawRoundedRectPath(ctx, cx, y, stripeW, breadth, 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawRoundaboutPlaza(
  ctx: CanvasRenderingContext2D,
  rb: RoundaboutDef,
  nowSec: number
) {
  ctx.save();

  // 1. Circular dashed yield / circulation lane guide around the island
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.32)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([14, 12]);
  ctx.beginPath();
  ctx.arc(rb.x, rb.y, rb.radius + 39, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Counter-clockwise painted road arrows in roundabout circulation ring
  const arrowAngles = [-Math.PI / 2, Math.PI, Math.PI / 2, 0];
  ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
  for (const ang of arrowAngles) {
    const ar = rb.radius + 39;
    const ax = rb.x + Math.cos(ang) * ar;
    const ay = rb.y + Math.sin(ang) * ar;
    // Counter-clockwise tangent heading on canvas (+sin, -cos)
    const tangentHeading = Math.atan2(-Math.cos(ang), Math.sin(ang));
    ctx.save();
    ctx.translate(ax, ay);
    ctx.rotate(tangentHeading);
    ctx.beginPath();
    ctx.moveTo(-12, -3);
    ctx.lineTo(3, -3);
    ctx.lineTo(3, -8);
    ctx.lineTo(14, 0);
    ctx.lineTo(3, 8);
    ctx.lineTo(3, 3);
    ctx.lineTo(-12, 3);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // 2. Island Drop Shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
  ctx.beginPath();
  ctx.arc(rb.x + 3, rb.y + 4, rb.radius + 3, 0, Math.PI * 2);
  ctx.fill();

  // 3. Alternating Black & White Radial Curb Segments around the Island
  const segments = 24;
  const stepAngle = (Math.PI * 2) / segments;
  for (let i = 0; i < segments; i++) {
    const a0 = i * stepAngle;
    const a1 = a0 + stepAngle + 0.015;
    ctx.fillStyle = i % 2 === 0 ? '#1E293B' : '#F8FAFC';
    ctx.beginPath();
    ctx.arc(rb.x, rb.y, rb.radius, a0, a1);
    ctx.arc(rb.x, rb.y, rb.radius - 9, a1, a0, true);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(rb.x, rb.y, rb.radius, 0, Math.PI * 2);
  ctx.stroke();

  // 4. Lush Green Grass Lawn
  const grassR = rb.radius - 9;
  const lawnGrad = ctx.createRadialGradient(
    rb.x - 10,
    rb.y - 10,
    4,
    rb.x,
    rb.y,
    grassR
  );
  lawnGrad.addColorStop(0, '#22C55E');
  lawnGrad.addColorStop(0.65, '#16A34A');
  lawnGrad.addColorStop(1, '#15803D');
  ctx.fillStyle = lawnGrad;
  ctx.beginPath();
  ctx.arc(rb.x, rb.y, grassR, 0, Math.PI * 2);
  ctx.fill();

  // Subtle mowed grass ring
  ctx.strokeStyle = 'rgba(134, 239, 172, 0.2)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(rb.x, rb.y, grassR - 7, 0, Math.PI * 2);
  ctx.stroke();

  // 5. Colorful Flower Beds arranged symmetrically around the fountain
  const flowerColors = [
    '#EF4444',
    '#FACC15',
    '#EC4899',
    '#F97316',
    '#A855F7',
    '#FB7185',
    '#FBBF24',
    '#F43F5E',
  ];
  const flowerRingR = (grassR + rb.fountainRadius) / 2;
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI * 2) / 8 + 0.2;
    const fx = rb.x + Math.cos(a) * flowerRingR;
    const fy = rb.y + Math.sin(a) * flowerRingR;

    // Tiny leaf patch
    ctx.fillStyle = '#14532D';
    ctx.beginPath();
    ctx.arc(fx, fy, 6.2, 0, Math.PI * 2);
    ctx.fill();

    // 4 flower petals
    ctx.fillStyle = flowerColors[i % flowerColors.length];
    for (let p = 0; p < 4; p++) {
      const pa = a + (p * Math.PI) / 2;
      ctx.beginPath();
      ctx.arc(fx + Math.cos(pa) * 2.5, fy + Math.sin(pa) * 2.5, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    // Warm pollen center
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(fx, fy, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // 6. Central Stone Pool Rim + Animated Rippling Blue Fountain
  ctx.fillStyle = '#E2E8F0';
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(rb.x, rb.y, rb.fountainRadius + 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const waterGrad = ctx.createRadialGradient(
    rb.x - 4,
    rb.y - 4,
    2,
    rb.x,
    rb.y,
    rb.fountainRadius
  );
  waterGrad.addColorStop(0, '#7DD3FC');
  waterGrad.addColorStop(0.55, '#0EA5E9');
  waterGrad.addColorStop(1, '#0369A1');
  ctx.fillStyle = waterGrad;
  ctx.beginPath();
  ctx.arc(rb.x, rb.y, rb.fountainRadius, 0, Math.PI * 2);
  ctx.fill();

  // Animated expanding water ripples
  for (let rIdx = 0; rIdx < 2; rIdx++) {
    const phase = (nowSec * 0.7 + rIdx * 0.5) % 1;
    const rippleR = 4 + phase * (rb.fountainRadius - 5);
    ctx.strokeStyle = `rgba(224, 242, 254, ${(1 - phase) * 0.72})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(rb.x, rb.y, rippleR, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Sparkling central fountain nozzle & water jets
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = 1.4;
  for (let j = 0; j < 6; j++) {
    const ja = nowSec * 1.1 + (j * Math.PI) / 3;
    ctx.beginPath();
    ctx.moveTo(rb.x, rb.y);
    ctx.lineTo(rb.x + Math.cos(ja) * 7, rb.y + Math.sin(ja) * 7);
    ctx.stroke();
  }
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(rb.x, rb.y, 3.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawTopDownObstacleCar(
  ctx: CanvasRenderingContext2D,
  car: ParkedCarRuntime | TrafficCarRuntime,
  nowSec: number
) {
  const hl = car.length / 2;
  const hw = car.width / 2;
  const isLimo = car.model === 'limo-black' || car.model === 'limo-gold';
  const isTaxi = car.model === 'taxi';
  const isVan = car.model === 'van';
  const isBenz = car.model === 'benz';
  const isBmw = car.model === 'bmw';

  ctx.save();
  ctx.translate(car.x, car.y);
  ctx.rotate(car.heading);

  // Expanding alarm pulse ring if hit
  if (car.alarmTimer > 0) {
    const pulse = (nowSec * 3.4) % 1;
    ctx.save();
    ctx.strokeStyle = `rgba(239, 68, 68, ${(1 - pulse) * 0.88})`;
    ctx.lineWidth = 3.5;
    drawRoundedRectPath(
      ctx,
      -hl - pulse * 24,
      -hw - pulse * 24,
      car.length + pulse * 48,
      car.width + pulse * 48,
      18
    );
    ctx.stroke();
    ctx.restore();
  }

  // Soft 3D ground drop shadow
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
  ctx.shadowBlur = 9;
  ctx.shadowOffsetX = 3;
  ctx.shadowOffsetY = 5;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
  drawRoundedRectPath(ctx, -hl, -hw, car.length, car.width, isVan ? 8 : 12);
  ctx.fill();
  ctx.restore();

  // Four tucked dark tires
  ctx.fillStyle = '#0F172A';
  const wheelOffsetX = hl - 18;
  const wheelOffsetY = hw - 2;
  drawRoundedRectPath(ctx, wheelOffsetX - 8, -wheelOffsetY - 4, 16, 6, 2);
  ctx.fill();
  drawRoundedRectPath(ctx, wheelOffsetX - 8, wheelOffsetY - 2, 16, 6, 2);
  ctx.fill();
  drawRoundedRectPath(ctx, -wheelOffsetX - 8, -wheelOffsetY - 4, 16, 6, 2);
  ctx.fill();
  drawRoundedRectPath(ctx, -wheelOffsetX - 8, wheelOffsetY - 2, 16, 6, 2);
  ctx.fill();

  // Main body shell
  ctx.fillStyle = car.bodyColor;
  drawRoundedRectPath(ctx, -hl, -hw, car.length, car.width, isVan ? 8 : 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.78)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Sculpted front & rear bumper trim
  ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
  drawRoundedRectPath(ctx, hl - 6, -hw + 2, 6, car.width - 4, 3);
  ctx.fill();
  drawRoundedRectPath(ctx, -hl, -hw + 2, 6, car.width - 4, 3);
  ctx.fill();

  // Side mirrors
  ctx.fillStyle = car.bodyColor;
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.7)';
  ctx.lineWidth = 1;
  ctx.fillRect(hl * 0.25, -hw - 4, 7, 5);
  ctx.strokeRect(hl * 0.25, -hw - 4, 7, 5);
  ctx.fillRect(hl * 0.25, hw - 1, 7, 5);
  ctx.strokeRect(hl * 0.25, hw - 1, 7, 5);

  // Windshield & rear glass
  ctx.fillStyle = '#0F172A';
  if (isVan) {
    drawRoundedRectPath(ctx, hl - 22, -hw + 5, 14, car.width - 10, 4);
    ctx.fill();
    // Glass diagonal sheen
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.42)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(hl - 10, -hw + 9);
    ctx.lineTo(hl - 18, -hw + 17);
    ctx.stroke();

    // Roof panel with utility ribs
    ctx.fillStyle = car.roofColor;
    drawRoundedRectPath(ctx, -hl + 8, -hw + 6, car.length - 36, car.width - 12, 5);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-hl + 14, -hw + 12);
    ctx.lineTo(hl - 32, -hw + 12);
    ctx.moveTo(-hl + 14, hw - 12);
    ctx.lineTo(hl - 32, hw - 12);
    ctx.stroke();
  } else {
    // Front windshield
    const fwX = hl * 0.14;
    const fwW = Math.min(20, hl * 0.42);
    drawRoundedRectPath(ctx, fwX, -hw + 6, fwW, car.width - 12, 5);
    ctx.fill();

    // Rear window
    const rwX = -hl * 0.68;
    const rwW = Math.min(16, hl * 0.34);
    drawRoundedRectPath(ctx, rwX, -hw + 7, rwW, car.width - 14, 4);
    ctx.fill();

    // Diagonal glass reflections on front & rear windshields
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.38)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(fwX + fwW - 4, -hw + 9);
    ctx.lineTo(fwX + 4, -hw + 18);
    ctx.moveTo(rwX + rwW - 4, -hw + 10);
    ctx.lineTo(rwX + 4, -hw + 17);
    ctx.stroke();

    // Roof section
    ctx.fillStyle = car.roofColor;
    const roofLeft = -hl * 0.5;
    const roofWidth = hl * 0.62;
    drawRoundedRectPath(ctx, roofLeft, -hw + 7, roofWidth, car.width - 14, 5);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Stretched Limo VIP panoramic sunroofs
    if (isLimo) {
      ctx.fillStyle = '#1E293B';
      drawRoundedRectPath(ctx, -28, -hw + 11, 26, car.width - 22, 4);
      ctx.fill();
      drawRoundedRectPath(ctx, 8, -hw + 11, 26, car.width - 22, 4);
      ctx.fill();
      // Gold trim line
      ctx.strokeStyle = car.model === 'limo-gold' ? '#FDE047' : '#94A3B8';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-hl + 12, -hw + 3);
      ctx.lineTo(hl - 12, -hw + 3);
      ctx.moveTo(-hl + 12, hw - 3);
      ctx.lineTo(hl - 12, hw - 3);
      ctx.stroke();
    }

    // Benz silver hood emblem
    if (isBenz) {
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(hl - 9, 0, 3.5, 0, Math.PI * 2);
      ctx.stroke();
    }

    // BMW hood creases
    if (isBmw) {
      ctx.strokeStyle = 'rgba(255,255,255,0.32)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(hl * 0.4, -7);
      ctx.lineTo(hl - 6, -5);
      ctx.moveTo(hl * 0.4, 7);
      ctx.lineTo(hl - 6, 5);
      ctx.stroke();
    }

    // Tehran Taxi roof sign & side green stripe
    if (isTaxi) {
      ctx.fillStyle = '#111827';
      drawRoundedRectPath(ctx, -10, -10, 14, 20, 3);
      ctx.fill();
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(-7, -7, 8, 14);
      ctx.fillStyle = '#16A34A';
      ctx.fillRect(-hl + 6, -hw + 1, car.length - 12, 3.5);
      ctx.fillRect(-hl + 6, hw - 4.5, car.length - 12, 3.5);
    }
  }

  // Headlights (front) & Tail lights (rear)
  ctx.fillStyle = '#FEF9C3';
  ctx.fillRect(hl - 4, -hw + 5, 4, 8);
  ctx.fillRect(hl - 4, hw - 13, 4, 8);

  ctx.fillStyle = '#DC2626';
  ctx.fillRect(-hl, -hw + 5, 4, 8);
  ctx.fillRect(-hl, hw - 13, 4, 8);

  // Blinking amber hazard lights when alarm is active
  if (car.alarmTimer > 0 && Math.floor(nowSec * 10) % 2 === 0) {
    ctx.fillStyle = '#F59E0B';
    ctx.shadowColor = '#F59E0B';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(hl - 3, -hw + 5, 4.5, 0, Math.PI * 2);
    ctx.arc(hl - 3, hw - 5, 4.5, 0, Math.PI * 2);
    ctx.arc(-hl + 3, -hw + 5, 4.5, 0, Math.PI * 2);
    ctx.arc(-hl + 3, hw - 5, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  ctx.restore();
}

function drawPlayerCar(ctx: CanvasRenderingContext2D, car: PlayerCarState) {
  const hl = PLAYER_CAR_LENGTH / 2;
  const hw = PLAYER_CAR_WIDTH / 2;
  const frontAxleX = PLAYER_WHEELBASE / 2;
  const rearAxleX = -PLAYER_WHEELBASE / 2;

  ctx.save();
  ctx.translate(car.x, car.y);
  ctx.rotate(car.heading);

  // Soft headlight cones onto asphalt
  const beamGrad = ctx.createLinearGradient(hl, 0, hl + 76, 0);
  beamGrad.addColorStop(0, 'rgba(254, 249, 195, 0.28)');
  beamGrad.addColorStop(1, 'rgba(254, 249, 195, 0)');
  ctx.fillStyle = beamGrad;
  ctx.beginPath();
  ctx.moveTo(hl - 2, -hw + 6);
  ctx.lineTo(hl + 76, -hw - 14);
  ctx.lineTo(hl + 76, hw + 14);
  ctx.lineTo(hl - 2, hw - 6);
  ctx.closePath();
  ctx.fill();

  // Soft 3D ground drop shadow
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
  ctx.shadowBlur = 11;
  ctx.shadowOffsetX = 3;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
  drawRoundedRectPath(ctx, -hl, -hw, PLAYER_CAR_LENGTH, PLAYER_CAR_WIDTH, 13);
  ctx.fill();
  ctx.restore();

  // Rear wheels (fixed straight)
  ctx.fillStyle = '#090D16';
  drawRoundedRectPath(ctx, rearAxleX - 9, -hw - 3, 18, 7, 2.5);
  ctx.fill();
  drawRoundedRectPath(ctx, rearAxleX - 9, hw - 4, 18, 7, 2.5);
  ctx.fill();

  // Articulated Front Wheels (visibly rotate with live car.steerAngle!)
  const drawSteerableWheel = (wy: number) => {
    ctx.save();
    ctx.translate(frontAxleX, wy);
    ctx.rotate(car.steerAngle);
    ctx.fillStyle = '#090D16';
    drawRoundedRectPath(ctx, -9.5, -3.5, 19, 7, 2.5);
    ctx.fill();
    ctx.strokeStyle = 'rgba(148,163,184,0.48)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  };
  drawSteerableWheel(-hw + 0.5);
  drawSteerableWheel(hw - 0.5);

  // Sporty Crimson Body Gradient
  const bodyGrad = ctx.createLinearGradient(0, -hw, 0, hw);
  bodyGrad.addColorStop(0, '#F87171');
  bodyGrad.addColorStop(0.28, '#EF4444');
  bodyGrad.addColorStop(0.75, '#DC2626');
  bodyGrad.addColorStop(1, '#991B1B');
  ctx.fillStyle = bodyGrad;
  drawRoundedRectPath(ctx, -hl, -hw, PLAYER_CAR_LENGTH, PLAYER_CAR_WIDTH, 13);
  ctx.fill();

  ctx.strokeStyle = '#7F1D1D';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Front & rear sculpted bumpers
  ctx.fillStyle = 'rgba(15, 23, 42, 0.36)';
  drawRoundedRectPath(ctx, hl - 6, -hw + 3, 6, PLAYER_CAR_WIDTH - 6, 3);
  ctx.fill();
  drawRoundedRectPath(ctx, -hl, -hw + 3, 6, PLAYER_CAR_WIDTH - 6, 3);
  ctx.fill();

  // Hood sculpted creases & glossy highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
  drawRoundedRectPath(ctx, hl * 0.25, -hw + 9, hl * 0.62, PLAYER_CAR_WIDTH - 18, 6);
  ctx.fill();

  // Side mirrors
  ctx.fillStyle = '#EF4444';
  ctx.strokeStyle = '#7F1D1D';
  ctx.lineWidth = 1.2;
  ctx.fillRect(10, -hw - 5, 7, 5);
  ctx.strokeRect(10, -hw - 5, 7, 5);
  ctx.fillRect(10, hw, 7, 5);
  ctx.strokeRect(10, hw, 7, 5);

  // Front windshield + diagonal glass reflection + wipers
  ctx.fillStyle = '#0F172A';
  drawRoundedRectPath(ctx, 8, -hw + 6, 19, PLAYER_CAR_WIDTH - 12, 5);
  ctx.fill();
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(22, -hw + 10);
  ctx.lineTo(13, -hw + 19);
  ctx.stroke();

  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(25, -9);
  ctx.lineTo(19, -2);
  ctx.moveTo(25, 2);
  ctx.lineTo(19, 10);
  ctx.stroke();

  // Cabin roof
  ctx.fillStyle = '#DC2626';
  drawRoundedRectPath(ctx, -20, -hw + 7, 29, PLAYER_CAR_WIDTH - 14, 5);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.24)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Rear window + highlight
  ctx.fillStyle = '#0F172A';
  drawRoundedRectPath(ctx, -35, -hw + 7, 13, PLAYER_CAR_WIDTH - 14, 4);
  ctx.fill();
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.32)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-25, -hw + 10);
  ctx.lineTo(-32, -hw + 17);
  ctx.stroke();

  // Front Headlights
  ctx.fillStyle = '#FEF9C3';
  drawRoundedRectPath(ctx, hl - 5, -hw + 5, 5, 9, 2);
  ctx.fill();
  drawRoundedRectPath(ctx, hl - 5, hw - 14, 5, 9, 2);
  ctx.fill();

  // Rear Brake Lights (glow intensely when braking)
  if (car.braking) {
    ctx.save();
    ctx.fillStyle = '#FF2D2D';
    ctx.shadowColor = '#FF2D2D';
    ctx.shadowBlur = 15;
    drawRoundedRectPath(ctx, -hl - 1, -hw + 4, 5, 10, 2);
    ctx.fill();
    drawRoundedRectPath(ctx, -hl - 1, hw - 14, 5, 10, 2);
    ctx.fill();
    ctx.restore();
  } else {
    ctx.fillStyle = '#991B1B';
    ctx.fillRect(-hl, -hw + 5, 4, 9);
    ctx.fillRect(-hl, hw - 14, 4, 9);
  }

  // Crisp White Reverse Lights when backing up
  if (car.reversing) {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.shadowColor = '#E0F2FE';
    ctx.shadowBlur = 14;
    ctx.fillRect(-hl - 1, -hw + 14, 4, 6);
    ctx.fillRect(-hl - 1, hw - 20, 4, 6);
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Projects dual backup-camera style dashed wheel-track rails along the turning circle
 * so players immediately feel where the car corners will sweep.
 */
function drawSteeringGuideArc(ctx: CanvasRenderingContext2D, car: PlayerCarState) {
  if (Math.abs(car.steerAngle) < 0.04) return;
  const dir = car.reversing || car.speed < -2 ? -1 : 1;
  const R = PLAYER_WHEELBASE / Math.tan(car.steerAngle);

  const rearX = car.x - Math.cos(car.heading) * (PLAYER_WHEELBASE / 2);
  const rearY = car.y - Math.sin(car.heading) * (PLAYER_WHEELBASE / 2);
  const perpX = -Math.sin(car.heading);
  const perpY = Math.cos(car.heading);
  const icrX = rearX + perpX * R;
  const icrY = rearY + perpY * R;

  const cos = Math.cos(car.heading);
  const sin = Math.sin(car.heading);
  const endLong = (PLAYER_CAR_LENGTH / 2) * dir;
  const halfTrack = PLAYER_CAR_WIDTH / 2 - 4;

  ctx.save();
  ctx.strokeStyle = dir < 0 ? 'rgba(56, 189, 248, 0.56)' : 'rgba(250, 204, 21, 0.48)';
  ctx.lineWidth = 2.4;
  ctx.setLineDash([7, 6]);

  for (const side of [-1, 1]) {
    const startX = car.x + cos * endLong - sin * (halfTrack * side);
    const startY = car.y + sin * endLong + cos * (halfTrack * side);
    const arcRadius = Math.hypot(startX - icrX, startY - icrY);
    if (arcRadius > 900 || arcRadius < 18) continue;

    const startAngle = Math.atan2(startY - icrY, startX - icrX);
    const sweepDist = 74;
    const deltaAngle = (sweepDist / arcRadius) * Math.sign(R) * dir;
    const endAngle = startAngle + deltaAngle;

    ctx.beginPath();
    ctx.arc(icrX, icrY, arcRadius, startAngle, endAngle, deltaAngle < 0);
    ctx.stroke();
  }

  ctx.restore();
}

function drawMunicipalCone(ctx: CanvasRenderingContext2D, cone: ConeRuntime) {
  ctx.save();
  ctx.translate(cone.x, cone.y);
  ctx.rotate(cone.angle);

  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.beginPath();
  ctx.arc(2, 3, cone.radius + 1, 0, Math.PI * 2);
  ctx.fill();

  const s = cone.radius * 1.65;
  ctx.fillStyle = '#EA580C';
  drawRoundedRectPath(ctx, -s / 2, -s / 2, s, s, 3);
  ctx.fill();
  ctx.strokeStyle = '#7C2D12';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.fillStyle = '#F97316';
  ctx.beginPath();
  ctx.arc(0, 0, cone.radius * 0.85, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath();
  ctx.arc(0, 0, cone.radius * 0.54, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#EA580C';
  ctx.beginPath();
  ctx.arc(0, 0, cone.radius * 0.28, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function ParallelParkGame({
  muted,
  onToggleMute,
  onBackHome,
  onComplete,
}: ParallelParkGameProps) {
  const [initialIdx] = useState<number>(() => getInitialLevelIndex());
  const [levelIdx, setLevelIdx] = useState(initialIdx);
  const [finished, setFinished] = useState(false);
  const [stageClearBanner, setStageClearBanner] = useState<string | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [totalDamageMillion, setTotalDamageMillion] = useState(0);
  const [collisionsCount, setCollisionsCount] = useState(0);
  const [damageToast, setDamageToast] = useState<DamageToast | null>(null);
  const [damageShake, setDamageShake] = useState(false);
  const [steerDegreesDisplay, setSteerDegreesDisplay] = useState(0);
  const [activeTouches, setActiveTouches] = useState<ControlInput>(createEmptyInput);
  const [showConfetti, setShowConfetti] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const levelIdxRef = useRef(initialIdx);
  const finishedRef = useRef(false);
  const stageTransitioningRef = useRef(false);
  const playerCarRef = useRef<PlayerCarState>(
    createInitialPlayerCar(PARALLEL_PARK_LEVELS[initialIdx] ?? PARALLEL_PARK_LEVELS[0])
  );
  const obstaclesRef = useRef(
    createLevelRuntimeObstacles(PARALLEL_PARK_LEVELS[initialIdx] ?? PARALLEL_PARK_LEVELS[0])
  );
  const tireTracksRef = useRef<TireTrackMark[]>([]);
  const prevRearWheelsRef = useRef<{ lx: number; ly: number; rx: number; ry: number } | null>(
    null
  );
  const curbCooldownRef = useRef(0);
  const holdProgressRef = useRef(0);
  const parkEvalRef = useRef<ParkingEvaluation>({
    allCornersInside: false,
    angleAligned: false,
    nearlyStopped: true,
    ready: false,
    status: 'far',
    angleErrorDeg: 0,
  });

  const keyInputRef = useRef<ControlInput>(createEmptyInput());
  const touchInputRef = useRef<ControlInput>(createEmptyInput());

  const timersRef = useRef<number[]>([]);
  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const resetAllInputs = useCallback(() => {
    keyInputRef.current = createEmptyInput();
    touchInputRef.current = createEmptyInput();
    setActiveTouches(createEmptyInput());
  }, []);

  const loadLevelIntoSimulation = useCallback((idx: number) => {
    const level = PARALLEL_PARK_LEVELS[idx] ?? PARALLEL_PARK_LEVELS[0];
    levelIdxRef.current = idx;
    stageTransitioningRef.current = false;
    playerCarRef.current = createInitialPlayerCar(level);
    obstaclesRef.current = createLevelRuntimeObstacles(level);
    tireTracksRef.current = [];
    prevRearWheelsRef.current = null;
    curbCooldownRef.current = 0;
    holdProgressRef.current = 0;
    setStageClearBanner(null);
    setSteerDegreesDisplay(0);
  }, []);

  useEffect(() => {
    return () => clearAllTimers();
  }, [clearAllTimers]);

  useEffect(() => {
    document.body.dataset.state = finished ? 'gameover' : 'playing';
    document.body.dataset.level = String(levelIdx + 1);
    return () => {
      delete document.body.dataset.state;
      delete document.body.dataset.level;
    };
  }, [finished, levelIdx]);

  useEffect(() => {
    if (finished) return;
    const id = window.setInterval(() => {
      if (!stageTransitioningRef.current) {
        setElapsedSeconds((prev) => prev + 1);
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [finished]);

  useEffect(() => {
    const applyKey = (code: string, key: string, pressed: boolean): boolean => {
      const k = key.toLowerCase();
      if (code === 'ArrowUp' || code === 'KeyW' || k === 'w' || k === 'ص') {
        keyInputRef.current.throttle = pressed;
        return true;
      }
      if (code === 'ArrowDown' || code === 'KeyS' || k === 's' || k === 'س') {
        keyInputRef.current.reverse = pressed;
        return true;
      }
      if (code === 'ArrowLeft' || code === 'KeyA' || k === 'a' || k === 'ش') {
        keyInputRef.current.steerLeft = pressed;
        return true;
      }
      if (code === 'ArrowRight' || code === 'KeyD' || k === 'd' || k === 'ی') {
        keyInputRef.current.steerRight = pressed;
        return true;
      }
      if (code === 'Space' || key === ' ') {
        keyInputRef.current.brake = pressed;
        return true;
      }
      return false;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (finishedRef.current) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (applyKey(e.code, e.key, true)) {
        e.preventDefault();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      applyKey(e.code, e.key, false);
    };

    const onWindowBlur = () => {
      resetAllInputs();
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        resetAllInputs();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onWindowBlur);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onWindowBlur);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      resetAllInputs();
    };
  }, [resetAllInputs]);

  const setTouchControl = useCallback((key: keyof ControlInput, pressed: boolean) => {
    touchInputRef.current[key] = pressed;
    setActiveTouches({ ...touchInputRef.current });
  }, []);

  const handleRestartCurrentLevel = useCallback(() => {
    playPop();
    resetAllInputs();
    loadLevelIntoSimulation(levelIdxRef.current);
  }, [loadLevelIntoSimulation, resetAllInputs]);

  const handleRestartFullGame = useCallback(() => {
    clearAllTimers();
    playPop();
    resetAllInputs();
    finishedRef.current = false;
    setFinished(false);
    setShowConfetti(false);
    setLevelIdx(0);
    setElapsedSeconds(0);
    setTotalDamageMillion(0);
    setCollisionsCount(0);
    setDamageToast(null);
    loadLevelIntoSimulation(0);
  }, [clearAllTimers, loadLevelIntoSimulation, resetAllInputs]);

  useEffect(() => {
    if (finished) return;

    let rafId = 0;
    let lastTimestamp = performance.now();
    let lastSteerUiUpdate = 0;
    let lastHoldTickBucket = -1;

    const handleStageSuccess = () => {
      if (stageTransitioningRef.current) return;
      stageTransitioningRef.current = true;
      resetAllInputs();
      playFanfare();
      vibrate([25, 35, 60]);

      const currentIdx = levelIdxRef.current;
      const isFinalStage = currentIdx >= PARALLEL_PARK_LEVELS.length - 1;

      if (isFinalStage) {
        setStageClearBanner('غول آخر پارک شد! در حال صدور گواهینامه... 🏆');
        markParallelParkCompleted();
        onComplete();
        scheduleTimer(() => {
          finishedRef.current = true;
          setFinished(true);
          setShowConfetti(true);
        }, 1150);
      } else {
        setStageClearBanner(
          `مرحله ${toPersianDigits(currentIdx + 1)} با موفقیت پارک شد! آماده مرحله بعد... 🎉`
        );
        scheduleTimer(() => {
          const nextIdx = currentIdx + 1;
          setLevelIdx(nextIdx);
          loadLevelIntoSimulation(nextIdx);
        }, 1250);
      }
    };

    const renderScene = (ctx: CanvasRenderingContext2D, nowSec: number) => {
      const level = PARALLEL_PARK_LEVELS[levelIdxRef.current] ?? PARALLEL_PARK_LEVELS[0];
      const car = playerCarRef.current;
      const { parkedCars, cones, traffic } = obstaclesRef.current;
      const parkEval = parkEvalRef.current;
      const holdProgress = holdProgressRef.current;
      const topCurbY = level.topCurbY ?? TOP_CURB_Y;
      const bottomCurbY = level.bottomCurbY ?? BOTTOM_CURB_Y;
      const rb = level.roundabout;

      // 1. Textured Sidewalks (Top & Bottom, split by open avenue on Roundabout stages)
      ctx.fillStyle = '#CBD5E1';
      ctx.fillRect(0, 0, WORLD_WIDTH, topCurbY);
      if (rb) {
        ctx.fillRect(0, bottomCurbY, rb.entryRoadXMin, WORLD_HEIGHT - bottomCurbY);
        ctx.fillRect(
          rb.entryRoadXMax,
          bottomCurbY,
          WORLD_WIDTH - rb.entryRoadXMax,
          WORLD_HEIGHT - bottomCurbY
        );
      } else {
        ctx.fillRect(0, bottomCurbY, WORLD_WIDTH, WORLD_HEIGHT - bottomCurbY);
      }

      // Paving stone tile seams
      ctx.strokeStyle = 'rgba(100, 116, 139, 0.28)';
      ctx.lineWidth = 1.4;
      for (let sx = 0; sx <= WORLD_WIDTH; sx += 54) {
        ctx.beginPath();
        ctx.moveTo(sx, 0);
        ctx.lineTo(sx, topCurbY - 10);
        if (!rb || sx <= rb.entryRoadXMin - 8 || sx >= rb.entryRoadXMax + 8) {
          ctx.moveTo(sx, bottomCurbY + 10);
          ctx.lineTo(sx, WORLD_HEIGHT);
        }
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(0, Math.round(topCurbY * 0.45));
      ctx.lineTo(WORLD_WIDTH, Math.round(topCurbY * 0.45));
      ctx.stroke();

      // 2. Dark Charcoal Asphalt Street Surface
      ctx.fillStyle = '#27303F';
      ctx.fillRect(0, topCurbY, WORLD_WIDTH, bottomCurbY - topCurbY);

      if (rb) {
        // Bottom Roundabout Entry Avenue Throat
        ctx.fillRect(
          rb.entryRoadXMin,
          bottomCurbY,
          rb.entryRoadXMax - rb.entryRoadXMin,
          WORLD_HEIGHT - bottomCurbY
        );
      }

      // Subtle darker asphalt strip for parallel parking curb lane
      ctx.fillStyle = 'rgba(15, 23, 42, 0.26)';
      ctx.fillRect(0, topCurbY, WORLD_WIDTH, 78);

      // Deterministic fine-grained asphalt texture
      for (const sp of ASPHALT_SPECKLES) {
        const onMainStreet = sp.y > topCurbY + 6 && sp.y < bottomCurbY - 6;
        const onEntryRoad =
          rb &&
          sp.y >= bottomCurbY - 6 &&
          sp.x > rb.entryRoadXMin + 6 &&
          sp.x < rb.entryRoadXMax - 6;
        if (!onMainStreet && !onEntryRoad) continue;
        ctx.fillStyle = `rgba(255, 255, 255, ${sp.alpha})`;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Curbstones (Alternating Dark Slate & Crisp White Blocks)
      const curbBlockW = 26;
      for (let cx = 0; cx < WORLD_WIDTH; cx += curbBlockW) {
        const isDark = Math.floor(cx / curbBlockW) % 2 === 0;
        ctx.fillStyle = isDark ? '#1E293B' : '#F8FAFC';
        ctx.fillRect(cx, topCurbY - 10, curbBlockW, 10);

        if (!rb || cx + curbBlockW <= rb.entryRoadXMin || cx >= rb.entryRoadXMax) {
          ctx.fillRect(cx, bottomCurbY, curbBlockW, 10);
        }
      }

      // Sidewalk curbstones flanking the Roundabout bottom avenue
      if (rb) {
        const curbBlockH = 18;
        for (let cy = bottomCurbY; cy < WORLD_HEIGHT; cy += curbBlockH) {
          const isDark = Math.floor((cy - bottomCurbY) / curbBlockH) % 2 === 0;
          ctx.fillStyle = isDark ? '#1E293B' : '#F8FAFC';
          ctx.fillRect(rb.entryRoadXMin - 10, cy, 10, curbBlockH);
          ctx.fillRect(rb.entryRoadXMax, cy, 10, curbBlockH);
        }
      }

      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, topCurbY);
      ctx.lineTo(WORLD_WIDTH, topCurbY);
      if (rb) {
        ctx.moveTo(0, bottomCurbY);
        ctx.lineTo(rb.entryRoadXMin, bottomCurbY);
        ctx.lineTo(rb.entryRoadXMin, WORLD_HEIGHT);
        ctx.moveTo(WORLD_WIDTH, bottomCurbY);
        ctx.lineTo(rb.entryRoadXMax, bottomCurbY);
        ctx.lineTo(rb.entryRoadXMax, WORLD_HEIGHT);
      } else {
        ctx.moveTo(0, bottomCurbY);
        ctx.lineTo(WORLD_WIDTH, bottomCurbY);
      }
      ctx.stroke();

      // 4. Living Sidewalk Props: Trees, Shrubs, Wooden Benches, and Warm Street Lamps
      const topPropY = Math.round(topCurbY * 0.44);
      const bottomPropY = bottomCurbY + Math.round((WORLD_HEIGHT - bottomCurbY) * 0.56);

      for (const tx of TREE_LOCATIONS) {
        drawSidewalkTree(ctx, tx, topPropY, topCurbY < 56 ? 0.85 : 1);
        if (!rb || tx < rb.entryRoadXMin - 24 || tx > rb.entryRoadXMax + 24) {
          drawSidewalkTree(ctx, tx, bottomPropY, 0.88);
        }
      }
      for (const sx of SHRUB_LOCATIONS) {
        drawSidewalkShrub(ctx, sx, topPropY + 4);
        if (!rb || sx < rb.entryRoadXMin - 20 || sx > rb.entryRoadXMax + 20) {
          drawSidewalkShrub(ctx, sx, bottomPropY - 3);
        }
      }
      for (const bx of BENCH_LOCATIONS) {
        drawParkBench(ctx, bx, topPropY + 2, false);
        if (!rb || bx < rb.entryRoadXMin - 24 || bx > rb.entryRoadXMax + 24) {
          drawParkBench(ctx, bx, bottomPropY - 2, true);
        }
      }
      for (const lx of LAMP_LOCATIONS) {
        drawStreetLamp(ctx, lx, topCurbY - 12, 1);
        if (!rb || lx < rb.entryRoadXMin - 18 || lx > rb.entryRoadXMax + 18) {
          drawStreetLamp(ctx, lx, bottomCurbY + 12, -1);
        }
      }

      // 5. Road Lane Markings, Crosswalks & Roundabout Plaza
      // Broken white line separating top parking strip
      ctx.strokeStyle = 'rgba(248, 250, 252, 0.34)';
      ctx.lineWidth = 2.4;
      ctx.setLineDash([16, 12]);
      ctx.beginPath();
      ctx.moveTo(0, topCurbY + 80);
      ctx.lineTo(WORLD_WIDTH, topCurbY + 80);
      ctx.stroke();
      ctx.setLineDash([]);

      if (rb) {
        // Crosswalk across bottom roundabout entry avenue
        drawZebraCrosswalk(
          ctx,
          rb.entryRoadXMin + 12,
          bottomCurbY + 6,
          rb.entryRoadXMax - rb.entryRoadXMin - 24,
          28,
          'horizontal'
        );
        // Subtle dashed center divider inside entry avenue
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
        ctx.lineWidth = 2.2;
        ctx.setLineDash([12, 10]);
        ctx.beginPath();
        ctx.moveTo((rb.entryRoadXMin + rb.entryRoadXMax) / 2, bottomCurbY + 40);
        ctx.lineTo((rb.entryRoadXMin + rb.entryRoadXMax) / 2, WORLD_HEIGHT);
        ctx.stroke();
        ctx.setLineDash([]);

        // Left & Right Boulevard Zebra Crosswalks
        drawZebraCrosswalk(ctx, 26, topCurbY + 92, bottomCurbY - topCurbY - 104, 30, 'vertical');
        drawZebraCrosswalk(
          ctx,
          WORLD_WIDTH - 56,
          topCurbY + 92,
          bottomCurbY - topCurbY - 104,
          30,
          'vertical'
        );

        // Central Roundabout Island (Curb Stones, Lawn, Flowers & Rippling Blue Fountain)
        drawRoundaboutPlaza(ctx, rb, nowSec);
      } else {
        // Straight Boulevard: Left & Right Pedestrian Zebra Crosswalks
        drawZebraCrosswalk(ctx, 26, topCurbY + 92, bottomCurbY - topCurbY - 104, 32, 'vertical');
        drawZebraCrosswalk(
          ctx,
          WORLD_WIDTH - 58,
          topCurbY + 92,
          bottomCurbY - topCurbY - 104,
          32,
          'vertical'
        );

        // Double yellow divider line separating traffic lane
        const dividerY = 300;
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.72)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(0, dividerY);
        ctx.lineTo(WORLD_WIDTH, dividerY);
        ctx.moveTo(0, dividerY + 6);
        ctx.lineTo(WORLD_WIDTH, dividerY + 6);
        ctx.stroke();

        // Subtle asphalt lane arrows
        ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
        const drawRoadArrow = (ax: number, ay: number) => {
          ctx.save();
          ctx.translate(ax, ay);
          ctx.beginPath();
          ctx.moveTo(-22, -4);
          ctx.lineTo(6, -4);
          ctx.lineTo(6, -11);
          ctx.lineTo(24, 0);
          ctx.lineTo(6, 11);
          ctx.lineTo(6, 4);
          ctx.lineTo(-22, 4);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        };
        drawRoadArrow(145, 224);
        drawRoadArrow(715, 224);
        drawRoadArrow(430, 360);
      }

      // 6. Target Parking Bay Box (L-Bracket Corners + Animated Glow + Subtle 'P')
      const spot = level.spot;
      const halfL = spot.length / 2;
      const halfW = spot.width / 2;
      const spotStroke =
        parkEval.status === 'ready'
          ? '#22C55E'
          : parkEval.status === 'near'
          ? '#84CC16'
          : '#FACC15';
      const spotFill =
        parkEval.status === 'ready'
          ? 'rgba(34, 197, 94, 0.25)'
          : parkEval.status === 'near'
          ? 'rgba(132, 204, 22, 0.16)'
          : 'rgba(250, 204, 21, 0.11)';

      ctx.save();
      ctx.translate(spot.x, spot.y);
      ctx.rotate(spot.targetHeading);

      ctx.fillStyle = spotFill;
      drawRoundedRectPath(ctx, -halfL, -halfW, spot.length, spot.width, 8);
      ctx.fill();

      // Dashed inner perimeter
      ctx.strokeStyle = spotStroke;
      ctx.lineWidth = parkEval.status === 'ready' ? 3 : 2.2;
      if (parkEval.status === 'ready') {
        ctx.shadowColor = '#22C55E';
        ctx.shadowBlur = 16;
      }
      ctx.setLineDash(parkEval.status === 'ready' ? [] : [9, 7]);
      ctx.lineDashOffset = -nowSec * 15;
      drawRoundedRectPath(ctx, -halfL, -halfW, spot.length, spot.width, 8);
      ctx.stroke();
      ctx.setLineDash([]);

      // 4 Bold L-Shaped Corner Brackets (Pulse gently when ready)
      const bracketPad = parkEval.status === 'ready' ? 1.5 + Math.sin(nowSec * 9) * 1.5 : 0;
      const bl = halfL + bracketPad;
      const bw = halfW + bracketPad;
      const arm = 15;
      ctx.strokeStyle = spotStroke;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      const cornersSigns: Array<[number, number]> = [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ];
      for (const [sxSign, sySign] of cornersSigns) {
        const cx = sxSign * bl;
        const cy = sySign * bw;
        ctx.beginPath();
        ctx.moveTo(cx - sxSign * arm, cy);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx, cy - sySign * arm);
        ctx.stroke();
      }
      ctx.shadowBlur = 0;

      // Subtle painted 'P' + direction chevron(s) kept upright inside bay
      ctx.rotate(-spot.targetHeading);
      const glyphColor =
        parkEval.status === 'ready'
          ? 'rgba(134, 239, 172, 0.85)'
          : 'rgba(254, 240, 138, 0.58)';
      ctx.fillStyle = glyphColor;
      ctx.font = '900 24px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const glyphX = spot.allowBidirectional ? 0 : -8;
      ctx.fillText('P', glyphX, 1);

      ctx.strokeStyle = glyphColor;
      ctx.lineWidth = 2.8;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (spot.allowBidirectional) {
        // Left & Right opposing chevrons
        ctx.beginPath();
        ctx.moveTo(20, -6);
        ctx.lineTo(27, 0);
        ctx.lineTo(20, 6);
        ctx.moveTo(-20, -6);
        ctx.lineTo(-27, 0);
        ctx.lineTo(-20, 6);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(10, -7);
        ctx.lineTo(19, 0);
        ctx.lineTo(10, 7);
        ctx.stroke();
      }
      ctx.restore();

      // 7. Fading Tire Skid Marks on Asphalt
      for (const mark of tireTracksRef.current) {
        ctx.strokeStyle = `rgba(10, 15, 25, ${mark.alpha.toFixed(3)})`;
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(mark.x1, mark.y1);
        ctx.lineTo(mark.x2, mark.y2);
        ctx.stroke();
      }

      // 8. Dual-Rail Backup Camera Steering Guide Arcs
      drawSteeringGuideArc(ctx, car);

      // 9. Parked Cars, Moving Traffic, and Municipal Cones
      for (const parked of parkedCars) {
        drawTopDownObstacleCar(ctx, parked, nowSec);
      }
      for (const t of traffic) {
        drawTopDownObstacleCar(ctx, t, nowSec);
      }
      for (const cone of cones) {
        drawMunicipalCone(ctx, cone);
      }

      // 10. Player Car
      drawPlayerCar(ctx, car);

      // 11. Circular 0.6s Parking Stabilization Ring
      if (holdProgress > 0.01) {
        const ringR = 32;
        ctx.save();
        ctx.translate(spot.x, spot.y);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.beginPath();
        ctx.arc(0, 0, ringR, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.lineWidth = 5.5;
        ctx.beginPath();
        ctx.arc(0, 0, ringR - 5, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = '#22C55E';
        ctx.lineWidth = 5.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(
          0,
          0,
          ringR - 5,
          -Math.PI / 2,
          -Math.PI / 2 + Math.PI * 2 * Math.min(1, holdProgress)
        );
        ctx.stroke();

        ctx.fillStyle = '#FFFFFF';
        ctx.font = '900 14px Vazirmatn, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(
          `${toPersianDigits(Math.min(100, Math.round(holdProgress * 100)))}٪`,
          0,
          1
        );
        ctx.restore();

        ctx.save();
        ctx.fillStyle = 'rgba(22, 163, 74, 0.95)';
        drawRoundedRectPath(ctx, spot.x - 84, spot.y + 40, 168, 25, 12.5);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '800 11.5px Vazirmatn, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('در حال تثبیت پارک... 🅿️', spot.x, spot.y + 52.5);
        ctx.restore();
      }
    };

    const tick = (now: number) => {
      const rawDt = (now - lastTimestamp) / 1000;
      lastTimestamp = now;
      const dt = Math.max(0, Math.min(0.05, rawDt));
      const nowSec = now / 1000;

      const level = PARALLEL_PARK_LEVELS[levelIdxRef.current] ?? PARALLEL_PARK_LEVELS[0];

      if (!stageTransitioningRef.current) {
        const combined: ControlInput = {
          throttle: keyInputRef.current.throttle || touchInputRef.current.throttle,
          reverse: keyInputRef.current.reverse || touchInputRef.current.reverse,
          steerLeft: keyInputRef.current.steerLeft || touchInputRef.current.steerLeft,
          steerRight: keyInputRef.current.steerRight || touchInputRef.current.steerRight,
          brake: keyInputRef.current.brake || touchInputRef.current.brake,
        };

        // 1. Step Player Bicycle Physics (using progressive per-stage steering & speed tuning)
        const nextCar = stepPlayerCarPhysics(
          playerCarRef.current,
          combined,
          dt,
          level.steerSensitivity,
          level.maxSpeedScale
        );
        playerCarRef.current = nextCar;

        // 2. Step Moving Traffic (straight + circular roundabout orbits) & Knocked Cones
        stepDynamicStreetObjects(obstaclesRef.current.traffic, obstaclesRef.current.cones, dt);

        // 3. Exact SAT OBB + Roundabout Island Collisions
        const collisionEvents = resolveStreetCollisions(
          playerCarRef.current,
          obstaclesRef.current.parkedCars,
          obstaclesRef.current.traffic,
          obstaclesRef.current.cones,
          curbCooldownRef,
          dt,
          {
            topCurbY: level.topCurbY,
            bottomCurbY: level.bottomCurbY,
            roundabout: level.roundabout,
          }
        );

        if (collisionEvents.length > 0) {
          let addedDamage = 0;
          let latestMsg = collisionEvents[0].message;
          let triggeredAlarm = false;

          for (const ev of collisionEvents) {
            addedDamage += ev.damageMillion;
            latestMsg = ev.message;
            if (ev.isAlarm) triggeredAlarm = true;
          }

          if (triggeredAlarm) {
            playGlitch();
            playError();
          } else if (collisionEvents[0].isCone) {
            playPop();
          } else {
            playCrack();
          }
          vibrate(triggeredAlarm ? [28, 30, 38] : 22);

          setTotalDamageMillion((prev) => prev + addedDamage);
          setCollisionsCount((prev) => prev + collisionEvents.length);
          setDamageToast({
            id: Date.now() + Math.random(),
            message: latestMsg,
            isAlarm: triggeredAlarm,
          });
          setDamageShake(false);
          window.requestAnimationFrame(() => setDamageShake(true));
          scheduleTimer(() => setDamageShake(false), 360);
        }

        // 4. Tire Skid Marks on sharp turns at speed
        const c = playerCarRef.current;
        const cos = Math.cos(c.heading);
        const sin = Math.sin(c.heading);
        const rearX = c.x - cos * (PLAYER_WHEELBASE / 2);
        const rearY = c.y - sin * (PLAYER_WHEELBASE / 2);
        const halfTrack = PLAYER_CAR_WIDTH / 2 - 4;
        const lx = rearX - sin * halfTrack;
        const ly = rearY + cos * halfTrack;
        const rx = rearX + sin * halfTrack;
        const ry = rearY - cos * halfTrack;

        const sharpTurn =
          Math.abs(c.speed) > 55 &&
          (Math.abs(c.steerAngle) > MAX_STEER_ANGLE * 0.52 || c.braking);
        if (sharpTurn && prevRearWheelsRef.current) {
          const prev = prevRearWheelsRef.current;
          if (Math.hypot(lx - prev.lx, ly - prev.ly) < 28) {
            tireTracksRef.current.push(
              { x1: prev.lx, y1: prev.ly, x2: lx, y2: ly, alpha: 0.34 },
              { x1: prev.rx, y1: prev.ry, x2: rx, y2: ry, alpha: 0.34 }
            );
            if (tireTracksRef.current.length > 140) {
              tireTracksRef.current.splice(0, tireTracksRef.current.length - 140);
            }
          }
        }
        prevRearWheelsRef.current = { lx, ly, rx, ry };

        for (let i = tireTracksRef.current.length - 1; i >= 0; i--) {
          tireTracksRef.current[i].alpha -= dt * 0.04;
          if (tireTracksRef.current[i].alpha <= 0.01) {
            tireTracksRef.current.splice(i, 1);
          }
        }

        // 5. Evaluate Parking Success & 0.6s Stabilization Progress
        const evalRes = evaluateParkingStatus(playerCarRef.current, level.spot);
        parkEvalRef.current = evalRes;

        if (evalRes.ready) {
          holdProgressRef.current = Math.min(
            1,
            holdProgressRef.current + dt / PARK_HOLD_DURATION_SEC
          );
          const bucket = Math.floor(holdProgressRef.current * 4);
          if (bucket !== lastHoldTickBucket && bucket > 0 && bucket < 4) {
            lastHoldTickBucket = bucket;
            playTick(1 + bucket * 0.2);
          }
          if (holdProgressRef.current >= 1) {
            handleStageSuccess();
          }
        } else {
          holdProgressRef.current = Math.max(0, holdProgressRef.current - dt * 2.5);
          if (holdProgressRef.current === 0) lastHoldTickBucket = -1;
        }

        // Update live steering wheel angle indicator (~15Hz)
        if (now - lastSteerUiUpdate > 65) {
          lastSteerUiUpdate = now;
          const deg = Math.round((playerCarRef.current.steerAngle * 180) / Math.PI);
          setSteerDegreesDisplay(deg);
        }
      }

      // 6. Crisp DPR-Scaled Canvas Render
      const canvas = canvasRef.current;
      if (canvas) {
        const rect = canvas.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          const targetW = Math.round(rect.width * dpr);
          const targetH = Math.round(rect.height * dpr);
          if (canvas.width !== targetW || canvas.height !== targetH) {
            canvas.width = targetW;
            canvas.height = targetH;
          }
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.save();
            ctx.scale(targetW / WORLD_WIDTH, targetH / WORLD_HEIGHT);
            renderScene(ctx, nowSec);
            ctx.restore();
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [finished, loadLevelIntoSimulation, onComplete, resetAllInputs, scheduleTimer]);

  useEffect(() => {
    if (!damageToast) return;
    const id = window.setTimeout(() => setDamageToast(null), 2600);
    return () => window.clearTimeout(id);
  }, [damageToast]);

  const currentLevel = PARALLEL_PARK_LEVELS[levelIdx] ?? PARALLEL_PARK_LEVELS[0];

  return (
    <div
      data-testid="parallel-park-game"
      className="min-h-screen bikar-dot-grid flex flex-col select-none"
    >
      <ConfettiCanvas active={showConfetti} />

      {/* Compact Sticky Top HUD */}
      <header className="sticky top-0 z-30 bg-white/95 border-b border-sky-900/10">
        <div className="max-w-5xl mx-auto px-2.5 sm:px-5 py-1.5 sm:py-2 flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => {
              playPress();
              onBackHome();
            }}
            data-testid="park-back-btn"
            className="order-1 tactile-btn inline-flex items-center gap-1 min-h-[36px] sm:min-h-[38px] px-2.5 sm:px-3.5 py-1 rounded-xl bg-white border-2 border-[#111827]/12 hover:border-sky-600/50 text-[#111827] text-xs sm:text-sm font-extrabold cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowRight className="w-4 h-4 text-sky-600 shrink-0" />
            <span>بازگشت به بیکاری</span>
          </button>

          <div className="order-2 sm:order-3 flex items-center gap-1.5 shrink-0">
            {!finished && (
              <button
                type="button"
                onClick={handleRestartCurrentLevel}
                data-testid="park-restart-level-btn"
                title="شروع مجدد همین مرحله"
                className="tactile-btn inline-flex items-center gap-1 min-h-[36px] sm:min-h-[38px] px-2.5 sm:px-3 py-1 rounded-xl bg-white border-2 border-[#111827]/12 hover:border-sky-500/50 text-[#111827] text-xs font-extrabold cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                <span className="hidden sm:inline">شروع مجدد همین مرحله</span>
              </button>
            )}

            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'وصل کردن صدا' : 'قطع کردن صدا'}
              className="tactile-btn inline-flex items-center justify-center min-w-[36px] min-h-[36px] sm:min-w-[38px] sm:min-h-[38px] px-2.5 rounded-xl bg-white border-2 border-[#111827]/12 hover:border-sky-500/40 text-[#111827] cursor-pointer"
            >
              {muted ? (
                <VolumeX className="w-4 h-4 text-red-600" />
              ) : (
                <Volume2 className="w-4 h-4 text-emerald-600" />
              )}
            </button>
          </div>

          {!finished && (
            <div className="order-3 sm:order-2 w-full sm:w-auto flex items-center justify-center gap-2 sm:gap-3 text-xs sm:text-sm font-black text-slate-800 flex-wrap">
              <span data-testid="park-level-label" className="text-sky-700 tabular-nums">
                مرحله {toPersianDigits(levelIdx + 1)} از {toPersianDigits(PARALLEL_PARK_LEVELS.length)}
              </span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span data-testid="park-timer" className="tabular-nums text-slate-700">
                ⏱ {formatClockPersian(elapsedSeconds)}
              </span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span
                data-testid="park-damage-counter"
                className={`tabular-nums transition-colors ${
                  totalDamageMillion > 0 ? 'text-red-600' : 'text-emerald-700'
                } ${damageShake ? 'animate-bikar-shake inline-block' : ''}`}
              >
                خسارت تصادفات: {toPersianDigits(totalDamageMillion)} میلیون تومان
              </span>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-2.5 sm:px-5 py-2 sm:py-3.5 flex flex-col items-center justify-start sm:justify-center">
        {finished ? (
          <DrivingLicenseCertificate
            totalSeconds={elapsedSeconds}
            collisionsCount={collisionsCount}
            totalDamageMillion={totalDamageMillion}
            onRestart={handleRestartFullGame}
            onBackHome={onBackHome}
          />
        ) : (
          <div className="w-full flex flex-col items-center gap-2 sm:gap-3">
            {/* Compact Level Title & Hint Line */}
            <div className="w-full max-w-4xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-1">
              <div className="flex items-baseline gap-1.5 flex-wrap min-w-0">
                <h1
                  data-testid="park-level-title"
                  className="text-sm sm:text-xl font-black text-[#111827]"
                >
                  {currentLevel.title}
                </h1>
                <span className="text-[11px] sm:text-sm font-semibold text-slate-600 leading-snug">
                  — {currentLevel.subtitle}
                </span>
              </div>
              <span className="hidden lg:inline-flex items-center px-2.5 py-1 rounded-xl bg-white/85 border border-slate-200/80 text-[11px] font-bold text-slate-600 whitespace-nowrap shrink-0">
                W/S یا ↑↓ گاز و عقب · A/D یا ←→ فرمان · Space ترمز
              </span>
            </div>

            {/* Responsive Top-Down Street Canvas Stage */}
            <div
              ref={containerRef}
              className={`relative w-full max-w-4xl aspect-[860/480] max-h-[45vh] sm:max-h-[56vh] rounded-2xl sm:rounded-3xl overflow-hidden border-[3px] border-slate-900 shadow-[0_12px_28px_-12px_rgba(15,23,42,0.4)] bg-[#27303F] ${
                damageShake ? 'animate-bikar-shake' : ''
              }`}
            >
              <canvas
                ref={canvasRef}
                data-testid="parallel-park-canvas"
                className="w-full h-full block touch-none"
              />

              {/* Floating Humorous Damage Alert Toast */}
              {damageToast && (
                <div
                  key={damageToast.id}
                  data-testid="park-damage-toast"
                  className={`pointer-events-none absolute top-2.5 left-1/2 -translate-x-1/2 z-20 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-2xl border-2 text-[11px] sm:text-sm font-black shadow-xl whitespace-nowrap animate-bikar-pop ${
                    damageToast.isAlarm
                      ? 'bg-red-600 border-red-200 text-white'
                      : 'bg-slate-900/95 border-amber-400 text-amber-200'
                  }`}
                >
                  {damageToast.message}
                </div>
              )}

              {/* Stage Clear Overlay Banner */}
              {stageClearBanner && (
                <div
                  data-testid="park-stage-clear"
                  className="absolute inset-0 z-30 bg-slate-900/60 flex items-center justify-center p-4"
                >
                  <div className="bg-white border-[3px] border-emerald-500 rounded-3xl px-6 py-4 text-center shadow-2xl animate-bikar-pop">
                    <p className="text-base sm:text-2xl font-black text-emerald-700">
                      {stageClearBanner}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Control Dock (RTL: Right = Pedals, Left = Steering + Live Wheel Angle) */}
            <div
              data-testid="park-controls-dock"
              className="w-full max-w-4xl bg-white border-2 border-[#111827]/12 rounded-2xl sm:rounded-3xl p-2 sm:p-3.5 shadow-sm flex items-center justify-between gap-2 sm:gap-4 touch-none"
            >
              {/* RIGHT SIDE: Gas, Reverse, Brake */}
              <div className="flex items-center gap-1.5 sm:gap-2.5">
                <div className="flex flex-col gap-1.5 sm:gap-2">
                  <button
                    type="button"
                    data-testid="ctrl-throttle"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      setTouchControl('throttle', true);
                    }}
                    onPointerUp={() => setTouchControl('throttle', false)}
                    onPointerCancel={() => setTouchControl('throttle', false)}
                    onPointerLeave={() => setTouchControl('throttle', false)}
                    className={`touch-none select-none min-w-[84px] sm:min-w-[116px] min-h-[44px] sm:min-h-[54px] px-2.5 sm:px-3 py-1.5 rounded-2xl border-2 font-black text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      activeTouches.throttle
                        ? 'bg-emerald-600 border-emerald-700 text-white translate-y-0.5'
                        : 'bg-emerald-50 border-emerald-300 text-emerald-950 hover:bg-emerald-100 shadow-[0_3px_0_0_rgba(5,150,105,0.28)]'
                    }`}
                  >
                    <ArrowUp className="w-4 h-4 shrink-0" />
                    <span>گاز</span>
                  </button>

                  <button
                    type="button"
                    data-testid="ctrl-reverse"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      setTouchControl('reverse', true);
                    }}
                    onPointerUp={() => setTouchControl('reverse', false)}
                    onPointerCancel={() => setTouchControl('reverse', false)}
                    onPointerLeave={() => setTouchControl('reverse', false)}
                    className={`touch-none select-none min-w-[84px] sm:min-w-[116px] min-h-[44px] sm:min-h-[54px] px-2.5 sm:px-3 py-1.5 rounded-2xl border-2 font-black text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      activeTouches.reverse
                        ? 'bg-amber-600 border-amber-700 text-white translate-y-0.5'
                        : 'bg-amber-50 border-amber-300 text-amber-950 hover:bg-amber-100 shadow-[0_3px_0_0_rgba(217,119,6,0.28)]'
                    }`}
                  >
                    <ArrowDown className="w-4 h-4 shrink-0" />
                    <span>دنده عقب</span>
                  </button>
                </div>

                <button
                  type="button"
                  data-testid="ctrl-brake"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    setTouchControl('brake', true);
                  }}
                  onPointerUp={() => setTouchControl('brake', false)}
                  onPointerCancel={() => setTouchControl('brake', false)}
                  onPointerLeave={() => setTouchControl('brake', false)}
                  className={`touch-none select-none min-w-[60px] sm:min-w-[82px] min-h-[94px] sm:min-h-[116px] px-2 sm:px-2.5 py-2 rounded-2xl border-2 font-black text-xs sm:text-sm flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    activeTouches.brake
                      ? 'bg-red-600 border-red-800 text-white translate-y-0.5'
                      : 'bg-red-50 border-red-300 text-red-900 hover:bg-red-100 shadow-[0_3px_0_0_rgba(220,38,38,0.25)]'
                  }`}
                >
                  <OctagonX className="w-5 h-5 shrink-0" />
                  <span>ترمز</span>
                </button>
              </div>

              {/* CENTER: Live Steering Wheel Angle Readout + Quick Tip */}
              <div className="hidden md:flex flex-col items-center justify-center gap-1 px-2 text-center">
                <div className="relative w-11 h-11 flex items-center justify-center">
                  <svg
                    viewBox="0 0 48 48"
                    aria-hidden="true"
                    style={{
                      transform: `rotate(${steerDegreesDisplay * 3.2}deg)`,
                    }}
                    className="w-10 h-10 text-slate-800 transition-transform duration-75"
                  >
                    <circle
                      cx="24"
                      cy="24"
                      r="19"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="4.5"
                    />
                    <circle cx="24" cy="24" r="4.5" fill="currentColor" />
                    <path
                      d="M7 24 H19 M29 24 H41 M24 28.5 V42"
                      stroke="currentColor"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                    <path
                      d="M24 3 V9"
                      stroke="#EF4444"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
                <span
                  data-testid="steer-angle-readout"
                  className="text-xs font-black text-slate-700 tabular-nums"
                >
                  زاویه فرمان:{' '}
                  <span dir="ltr" className="inline-block text-sky-700">
                    {steerDegreesDisplay > 0 ? '+' : ''}
                    {toPersianDigits(steerDegreesDisplay)}°
                  </span>
                </span>
                <p className="text-[11px] font-semibold text-slate-500 max-w-[240px] leading-snug">
                  {currentLevel.tip}
                </p>
              </div>

              {/* LEFT SIDE: Steering Left & Right */}
              <div className="flex flex-col items-center gap-1">
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <button
                    type="button"
                    data-testid="ctrl-steer-right"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      setTouchControl('steerRight', true);
                    }}
                    onPointerUp={() => setTouchControl('steerRight', false)}
                    onPointerCancel={() => setTouchControl('steerRight', false)}
                    onPointerLeave={() => setTouchControl('steerRight', false)}
                    className={`touch-none select-none min-w-[68px] sm:min-w-[102px] min-h-[70px] sm:min-h-[84px] px-2 sm:px-2.5 py-2 rounded-2xl border-2 font-black text-xs sm:text-sm flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                      activeTouches.steerRight
                        ? 'bg-sky-600 border-sky-800 text-white translate-y-0.5'
                        : 'bg-sky-50 border-sky-300 text-sky-950 hover:bg-sky-100 shadow-[0_3px_0_0_rgba(2,132,199,0.28)]'
                    }`}
                  >
                    <RotateCw className="w-5 h-5 shrink-0" />
                    <span>فرمان راست</span>
                  </button>

                  <button
                    type="button"
                    data-testid="ctrl-steer-left"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      setTouchControl('steerLeft', true);
                    }}
                    onPointerUp={() => setTouchControl('steerLeft', false)}
                    onPointerCancel={() => setTouchControl('steerLeft', false)}
                    onPointerLeave={() => setTouchControl('steerLeft', false)}
                    className={`touch-none select-none min-w-[68px] sm:min-w-[102px] min-h-[70px] sm:min-h-[84px] px-2 sm:px-2.5 py-2 rounded-2xl border-2 font-black text-xs sm:text-sm flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                      activeTouches.steerLeft
                        ? 'bg-sky-600 border-sky-800 text-white translate-y-0.5'
                        : 'bg-sky-50 border-sky-300 text-sky-950 hover:bg-sky-100 shadow-[0_3px_0_0_rgba(2,132,199,0.28)]'
                    }`}
                  >
                    <RotateCcw className="w-5 h-5 shrink-0" />
                    <span>فرمان چپ</span>
                  </button>
                </div>

                <span className="md:hidden text-[11px] font-extrabold text-slate-600 tabular-nums">
                  فرمان:{' '}
                  <span dir="ltr" className="inline-block text-sky-700">
                    {steerDegreesDisplay > 0 ? '+' : ''}
                    {toPersianDigits(steerDegreesDisplay)}°
                  </span>
                </span>
              </div>
            </div>

            {/* Compact Mobile Tip Line */}
            <p className="md:hidden w-full max-w-4xl text-center text-[11px] font-semibold text-slate-600 px-2 leading-relaxed">
              💡 {currentLevel.tip}
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
