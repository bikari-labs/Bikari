import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import type { ButtonMood } from '../games/redButtonEngine';

export type ButtonVariant = 'red' | 'green' | 'overheat';

interface RedButton3DProps {
  label?: string;
  onClick: () => void;
  onPointerDown?: (e: ReactPointerEvent<HTMLButtonElement>) => void;
  onPointerUp?: (e: ReactPointerEvent<HTMLButtonElement>) => void;
  onPointerLeave?: (e: ReactPointerEvent<HTMLButtonElement>) => void;
  onPointerCancel?: (e: ReactPointerEvent<HTMLButtonElement>) => void;
  size?: number;
  variant?: ButtonVariant;
  mood?: ButtonMood;
  showEyes?: boolean;
  lookTarget?: { x: number; y: number } | null;
  miniMode?: boolean;
  upsideDown?: boolean;
  heatLevel?: number;
  ariaLabel?: string;
  dataTestId?: string;
  dataRealButton?: boolean;
  className?: string;
  style?: CSSProperties;
}

export function RedButton3D({
  label = 'کلیک نکن!',
  onClick,
  onPointerDown,
  onPointerUp,
  onPointerLeave,
  onPointerCancel,
  size = 188,
  variant = 'red',
  mood = 'calm',
  showEyes = true,
  lookTarget = null,
  miniMode = false,
  upsideDown = false,
  heatLevel = 0,
  ariaLabel,
  dataTestId,
  dataRealButton,
  className = '',
  style,
}: RedButton3DProps) {
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const uid = useId().replace(/:/g, '');
  const [pupilOffset, setPupilOffset] = useState({ x: 0, y: 0 });
  const [isBlinking, setIsBlinking] = useState(false);

  const shouldRenderEyes = showEyes && !miniMode && size >= 58;

  // Natural blinking interval (skipped when eyes are already closed/covered/special)
  useEffect(() => {
    if (
      !shouldRenderEyes ||
      mood === 'cool' ||
      mood === 'dizzy' ||
      mood === 'love' ||
      mood === 'sleeping'
    ) {
      setIsBlinking(false);
      return;
    }

    let blinkTimer: number | null = null;
    let openTimer: number | null = null;

    const scheduleBlink = () => {
      const delay = mood === 'rage' ? 3800 + Math.random() * 2400 : 2500 + Math.random() * 2400;
      blinkTimer = window.setTimeout(() => {
        setIsBlinking(true);
        openTimer = window.setTimeout(() => {
          setIsBlinking(false);
          scheduleBlink();
        }, 125);
      }, delay);
    };

    scheduleBlink();
    return () => {
      if (blinkTimer !== null) window.clearTimeout(blinkTimer);
      if (openTimer !== null) window.clearTimeout(openTimer);
    };
  }, [shouldRenderEyes, mood]);

  // Real-time pupil tracking toward cursor or last touch coordinate
  useEffect(() => {
    if (!shouldRenderEyes || !lookTarget || !buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height * 0.36;
    const dx = lookTarget.x - cx;
    const dy = lookTarget.y - cy;
    const angle = Math.atan2(dy, dx);
    const maxRadius = 4.2;
    const dist = Math.min(maxRadius, Math.hypot(dx, dy) / 36);
    setPupilOffset({
      x: Math.cos(angle) * dist,
      y: Math.sin(angle) * dist,
    });
  }, [lookTarget, shouldRenderEyes]);

  const palette =
    variant === 'green'
      ? {
          base: '#14532D',
          stemMid: '#15803D',
          domeHighlight: '#86EFAC',
          domeTop: '#4ADE80',
          domeMid: '#22C55E',
          domeBottom: '#15803D',
          rimBounce: 'rgba(134, 239, 172, 0.36)',
          glow: 'rgba(34, 197, 94, 0.38)',
        }
      : variant === 'overheat'
      ? {
          base: '#7C2D12',
          stemMid: '#9A3412',
          domeHighlight: '#FEF08A',
          domeTop: '#FB923C',
          domeMid: '#EF4444',
          domeBottom: '#991B1B',
          rimBounce: 'rgba(253, 224, 71, 0.42)',
          glow: `rgba(249, 115, 22, ${0.42 + heatLevel * 0.14})`,
        }
      : {
          base: '#7F1D1D',
          stemMid: '#991B1B',
          domeHighlight: '#FCA5A5',
          domeTop: '#F87171',
          domeMid: '#EF4444',
          domeBottom: '#B91C1C',
          rimBounce: 'rgba(254, 202, 202, 0.3)',
          glow: 'rgba(239, 68, 68, 0.28)',
        };

  if (miniMode) {
    return (
      <button
        ref={buttonRef}
        type="button"
        onClick={onClick}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerLeave}
        onPointerCancel={onPointerCancel}
        aria-label={ariaLabel || 'دکمه قرمز مینیاتوری'}
        data-testid={dataTestId}
        style={style}
        className={`group relative inline-flex items-center justify-center w-12 h-12 rounded-full cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-red-400/60 select-none ${className}`}
      >
        <span className="relative flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-slate-200 via-slate-300 to-slate-400 border border-slate-500 shadow-sm">
          <span
            className="w-5 h-5 rounded-full transition-transform duration-100 group-active:translate-y-0.5"
            style={{
              background: `radial-gradient(circle at 35% 26%, ${palette.domeHighlight}, ${palette.domeMid} 52%, ${palette.domeBottom})`,
              boxShadow: `0 3px 0 0 ${palette.base}`,
            }}
          />
        </span>
      </button>
    );
  }

  const bezelSize = size;
  const domeSize = Math.round(size * 0.78);
  const stemDepth = Math.max(4, Math.round(size * 0.088));

  // Strict proportional sizing so label NEVER collides with the face
  const labelFontSize =
    size >= 240
      ? Math.round(size * 0.082)
      : size <= 66
      ? 8.5
      : size <= 86
      ? 9.5
      : size <= 120
      ? 11
      : shouldRenderEyes
      ? Math.round(size * 0.084)
      : Math.round(size * 0.105);

  const faceSvgWidth = Math.round(domeSize * 0.74);
  const faceSvgHeight = Math.round(faceSvgWidth * 0.62);

  // Scared/Rage micro-expression modifiers
  const isAngryOrRage = mood === 'angry' || mood === 'rage';
  const isWideEyed = mood === 'surprised' || mood === 'scared';
  const pupilRadius = mood === 'rage' ? 4.4 : mood === 'scared' ? 4.8 : mood === 'surprised' ? 5.6 : 7.4;
  const eyeRy = isBlinking ? 1.8 : isWideEyed ? 19.5 : isAngryOrRage ? 14.5 : 16.5;

  const screwOffsets =
    size >= 150
      ? [
          'top-2.5 left-1/2 -translate-x-1/2',
          'bottom-2.5 left-1/2 -translate-x-1/2',
          'left-2.5 top-1/2 -translate-y-1/2',
          'right-2.5 top-1/2 -translate-y-1/2',
        ]
      : size >= 104
      ? [
          'top-1.5 left-1/2 -translate-x-1/2',
          'bottom-1.5 left-1/2 -translate-x-1/2',
          'left-1.5 top-1/2 -translate-y-1/2',
          'right-1.5 top-1/2 -translate-y-1/2',
        ]
      : [];

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={onClick}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerLeave}
      onPointerCancel={onPointerCancel}
      aria-label={ariaLabel || label || 'دکمه قرمز'}
      data-testid={dataTestId}
      data-real-button={dataRealButton ? 'true' : undefined}
      data-mood={mood}
      style={{
        width: bezelSize,
        height: bezelSize,
        transform: upsideDown ? 'rotate(180deg)' : undefined,
        ...style,
      }}
      className={`group relative inline-flex items-center justify-center rounded-full cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-red-400/60 select-none touch-manipulation ${className}`}
    >
      {/* Ground Ambient Contact Shadow */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-2 inset-x-3 h-5 rounded-full blur-md"
        style={{
          background:
            variant === 'overheat'
              ? `radial-gradient(ellipse, ${palette.glow} 0%, rgba(15,23,42,0.45) 75%)`
              : 'radial-gradient(ellipse, rgba(15,23,42,0.34) 0%, transparent 72%)',
        }}
      />

      {/* Brushed Metallic Outer Pedestal Housing */}
      <span
        aria-hidden="true"
        className="absolute inset-0 rounded-full border-2 border-slate-500/85"
        style={{
          background:
            'linear-gradient(145deg, #F8FAFC 0%, #CBD5E1 38%, #94A3B8 74%, #64748B 100%)',
          boxShadow:
            variant === 'overheat'
              ? `0 12px 28px -4px ${palette.glow}, 0 6px 0 0 #475569, inset 0 2px 4px rgba(255,255,255,0.9), inset 0 -4px 8px rgba(15,23,42,0.28)`
              : '0 10px 20px -8px rgba(15, 23, 42, 0.36), 0 6px 0 0 #475569, inset 0 2px 4px rgba(255,255,255,0.9), inset 0 -4px 6px rgba(15,23,42,0.24)',
        }}
      />

      {/* Precision Chamfer Ring */}
      <span
        aria-hidden="true"
        className="absolute rounded-full pointer-events-none"
        style={{
          width: domeSize + 14,
          height: domeSize + 14,
          background: 'linear-gradient(160deg, #94A3B8 0%, #E2E8F0 55%, #CBD5E1 100%)',
          boxShadow: 'inset 0 2px 3px rgba(15,23,42,0.22)',
        }}
      />

      {/* Deep Recessed Metallic Well */}
      <span
        aria-hidden="true"
        className="absolute rounded-full bg-slate-800"
        style={{
          width: domeSize + 6,
          height: domeSize + 6,
          boxShadow: 'inset 0 5px 10px rgba(0,0,0,0.65), 0 1px 0 rgba(255,255,255,0.5)',
        }}
      />

      {/* 3D Slotted Screws */}
      {screwOffsets.map((posClass, idx) => (
        <span
          key={idx}
          aria-hidden="true"
          className={`pointer-events-none absolute ${posClass} w-2.5 h-2.5 rounded-full border border-slate-600/80 flex items-center justify-center`}
          style={{
            background: 'linear-gradient(135deg, #F1F5F9 0%, #94A3B8 100%)',
            boxShadow: '0 1px 1px rgba(15,23,42,0.35), inset 0 1px 1px rgba(255,255,255,0.85)',
          }}
        >
          <span
            className="w-1.5 h-[1.5px] bg-slate-600 rounded-full"
            style={{ transform: `rotate(${idx * 35 - 20}deg)` }}
          />
        </span>
      ))}

      {/* 3D Extruded Pixar-Style Dome Cap */}
      <span
        className="relative flex flex-col items-center justify-center rounded-full text-white font-black text-center px-1.5 transition-transform duration-100 spring-transition group-hover:-translate-y-0.5 group-active:translate-y-1.5 overflow-hidden"
        style={{
          width: domeSize,
          height: domeSize,
          marginTop: -Math.round(stemDepth * 0.65),
          background: `radial-gradient(circle at 36% 24%, ${palette.domeHighlight} 0%, ${palette.domeTop} 20%, ${palette.domeMid} 56%, ${palette.domeBottom} 100%)`,
          boxShadow: `0 ${stemDepth}px 0 0 ${palette.base}, 0 ${stemDepth + 5}px 14px rgba(15, 23, 42, 0.34), inset 0 4px 8px rgba(255,255,255,0.45), inset 0 -6px 12px rgba(69,10,10,0.42)`,
          fontSize: `${labelFontSize}px`,
          textShadow: '0 1.5px 3px rgba(0,0,0,0.35)',
        }}
      >
        {/* Top Curved Glass Specular Reflection */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-[6%] left-[19%] w-[46%] h-[18%] rounded-full -rotate-12"
          style={{
            background:
              'linear-gradient(180deg, rgba(255,255,255,0.68) 0%, rgba(255,255,255,0.04) 100%)',
          }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-[14%] right-[16%] w-[10%] h-[8%] rounded-full bg-white/55"
        />
        {/* Bottom Subtle Subsurface Rim Bounce */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[6%] left-[25%] w-[50%] h-[9%] rounded-full blur-[2px]"
          style={{ background: palette.rimBounce }}
        />

        {/* Living Expressive Pixar Face SVG (Strictly Above Label Text) */}
        {shouldRenderEyes && (
          <svg
            viewBox="0 0 120 76"
            width={faceSvgWidth}
            height={faceSvgHeight}
            aria-hidden="true"
            data-testid="button-living-eyes"
            className={`pointer-events-none relative z-10 shrink-0 overflow-visible ${
              label ? '-mt-1' : ''
            }`}
          >
            <defs>
              <radialGradient id={`eyeShade-${uid}`} cx="50%" cy="38%" r="60%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="78%" stopColor="#F8FAFC" />
                <stop offset="100%" stopColor="#CBD5E1" />
              </radialGradient>
              <linearGradient id={`shadesGrad-${uid}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#1E293B" />
                <stop offset="55%" stopColor="#020617" />
                <stop offset="100%" stopColor="#0F172A" />
              </linearGradient>
              <linearGradient id={`heartGrad-${uid}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFF1F2" />
                <stop offset="35%" stopColor="#FB7185" />
                <stop offset="100%" stopColor="#E11D48" />
              </linearGradient>
            </defs>

            {/* === MOOD: COOL SUNGLASSES === */}
            {mood === 'cool' ? (
              <g>
                {/* Sunglasses frame shadow */}
                <path
                  d="M11 21 H53 L56 26 L64 26 L67 21 H109 V33 C109 42 101 47 90 47 H74 C65 47 62 40 62 32 H58 C58 40 55 47 46 47 H30 C19 47 11 42 11 33 Z"
                  fill="#000000"
                  fillOpacity="0.22"
                  transform="translate(0, 2.5)"
                />
                {/* Left & Right Aviator/Wayfarer Frames */}
                <rect
                  x="11"
                  y="19"
                  width="42"
                  height="25"
                  rx="7"
                  fill={`url(#shadesGrad-${uid})`}
                  stroke="#F8FAFC"
                  strokeWidth="2.5"
                />
                <rect
                  x="67"
                  y="19"
                  width="42"
                  height="25"
                  rx="7"
                  fill={`url(#shadesGrad-${uid})`}
                  stroke="#F8FAFC"
                  strokeWidth="2.5"
                />
                <path d="M53 26 H67" stroke="#0F172A" strokeWidth="5.5" strokeLinecap="round" />
                {/* Crisp Lens Glare */}
                <path d="M19 40 L34 22" stroke="#FFFFFF" strokeOpacity="0.72" strokeWidth="4" strokeLinecap="round" />
                <path d="M29 41 L39 28" stroke="#FFFFFF" strokeOpacity="0.4" strokeWidth="2.2" strokeLinecap="round" />
                <path d="M75 40 L90 22" stroke="#FFFFFF" strokeOpacity="0.72" strokeWidth="4" strokeLinecap="round" />
                <path d="M85 41 L95 28" stroke="#FFFFFF" strokeOpacity="0.4" strokeWidth="2.2" strokeLinecap="round" />
                {/* Confident half-smirk */}
                <path
                  d="M48 59 Q62 66 75 55"
                  stroke="#111827"
                  strokeWidth="3.6"
                  strokeLinecap="round"
                  fill="none"
                />
              </g>
            ) : mood === 'love' ? (
              /* === MOOD: LOVE (HEART EYES + ROSY BLUSH + HAPPY SMILE) === */
              <g>
                {/* Rosy Cheeks */}
                <ellipse cx="18" cy="48" rx="10.5" ry="5.5" fill="#FDA4AF" fillOpacity="0.88" />
                <ellipse cx="102" cy="48" rx="10.5" ry="5.5" fill="#FDA4AF" fillOpacity="0.88" />
                {/* Left Heart Eye */}
                <path
                  d="M36 45 C22 36 16 26 22 19 C26 14 33 16 36 22 C39 16 46 14 50 19 C56 26 50 36 36 45 Z"
                  fill={`url(#heartGrad-${uid})`}
                  stroke="#881337"
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                />
                <circle cx="28" cy="24" r="3" fill="#FFFFFF" fillOpacity="0.88" />
                {/* Right Heart Eye */}
                <path
                  d="M84 45 C70 36 64 26 70 19 C74 14 81 16 84 22 C87 16 94 14 98 19 C104 26 98 36 84 45 Z"
                  fill={`url(#heartGrad-${uid})`}
                  stroke="#881337"
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                />
                <circle cx="76" cy="24" r="3" fill="#FFFFFF" fillOpacity="0.88" />
                {/* Joyful Open Sweet Smile */}
                <path
                  d="M46 56 Q60 69 74 56 Z"
                  fill="#881337"
                  stroke="#111827"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
                <path d="M53 62 Q60 58 67 62 Q60 66 53 62 Z" fill="#FB7185" />
              </g>
            ) : mood === 'sleeping' ? (
              /* === MOOD: SLEEPING (CLOSED EYELIDS WITH LASHES + Zzz) === */
              <g>
                {/* Relaxed Brows */}
                <path d="M23 18 Q37 14 50 18" stroke="#450A0A" strokeWidth="2.8" strokeLinecap="round" fill="none" />
                <path d="M70 18 Q83 14 97 18" stroke="#450A0A" strokeWidth="2.8" strokeLinecap="round" fill="none" />
                {/* Closed Eyelids + Cute Lashes */}
                <g stroke="#111827" strokeWidth="3.8" strokeLinecap="round" fill="none">
                  <path d="M21 33 Q37 42 53 33" />
                  <path d="M67 33 Q83 42 99 33" />
                </g>
                <g stroke="#111827" strokeWidth="2.4" strokeLinecap="round">
                  <path d="M27 37 L24 42" />
                  <path d="M37 39 L37 44" />
                  <path d="M47 37 L50 42" />
                  <path d="M73 37 L70 42" />
                  <path d="M83 39 L83 44" />
                  <path d="M93 37 L96 42" />
                </g>
                {/* Tiny Peaceful Breathing Mouth */}
                <ellipse cx="60" cy="60" rx="4.5" ry="5.5" fill="#450A0A" stroke="#111827" strokeWidth="2" />
                {/* Floating Zzz */}
                <text x="103" y="18" fill="#FEF08A" fontSize="13" fontWeight="900" className="animate-pulse">
                  z
                </text>
                <text x="111" y="9" fill="#FFFFFF" fontSize="16" fontWeight="900">
                  Z
                </text>
              </g>
            ) : (
              /* === PIXAR TRACKING EYEBALLS & EXPRESSIVE MOUTH === */
              <g>
                {/* Soft eye socket shadow */}
                <ellipse cx="37" cy="34.5" rx="16.5" ry={eyeRy} fill="#450A0A" fillOpacity="0.24" />
                <ellipse cx="83" cy="34.5" rx="16.5" ry={eyeRy} fill="#450A0A" fillOpacity="0.24" />

                {/* Left & Right Eyeballs */}
                <ellipse
                  cx="37"
                  cy="32"
                  rx="16"
                  ry={eyeRy}
                  fill={`url(#eyeShade-${uid})`}
                  stroke="#111827"
                  strokeWidth="2.8"
                />
                <ellipse
                  cx="83"
                  cy="32"
                  rx="16"
                  ry={eyeRy}
                  fill={`url(#eyeShade-${uid})`}
                  stroke="#111827"
                  strokeWidth="2.8"
                />

                {/* Pupils or Dizzy Spirals */}
                {!isBlinking && mood === 'dizzy' ? (
                  <g stroke="#111827" strokeWidth="2.6" strokeLinecap="round" fill="none">
                    <path d="M37 32 m0 -1 a1 1 0 1 0 2 0 a3 3 0 1 0 -6 0 a5.5 5.5 0 1 0 11 0 a8 8 0 1 0 -16 0" />
                    <path d="M83 32 m0 -1 a1 1 0 1 0 2 0 a3 3 0 1 0 -6 0 a5.5 5.5 0 1 0 11 0 a8 8 0 1 0 -16 0" />
                  </g>
                ) : !isBlinking ? (
                  <g>
                    {/* Subtle Iris Ring */}
                    <circle
                      cx={37 + pupilOffset.x}
                      cy={32 + pupilOffset.y}
                      r={pupilRadius + 2}
                      fill={mood === 'rage' ? '#DC2626' : '#334155'}
                      fillOpacity={mood === 'rage' ? '0.65' : '0.35'}
                    />
                    <circle
                      cx={83 + pupilOffset.x}
                      cy={32 + pupilOffset.y}
                      r={pupilRadius + 2}
                      fill={mood === 'rage' ? '#DC2626' : '#334155'}
                      fillOpacity={mood === 'rage' ? '0.65' : '0.35'}
                    />
                    {/* Crisp Jet-Black Pupils */}
                    <circle
                      cx={37 + pupilOffset.x}
                      cy={32 + pupilOffset.y}
                      r={pupilRadius}
                      fill="#090D16"
                    />
                    <circle
                      cx={83 + pupilOffset.x}
                      cy={32 + pupilOffset.y}
                      r={pupilRadius}
                      fill="#090D16"
                    />
                    {/* Double Pixar Specular Catchlights */}
                    <circle
                      cx={37 + pupilOffset.x + 2.4}
                      cy={32 + pupilOffset.y - 2.6}
                      r={2.4}
                      fill="#FFFFFF"
                    />
                    <circle
                      cx={37 + pupilOffset.x - 1.8}
                      cy={32 + pupilOffset.y + 2.1}
                      r={1.1}
                      fill="#FFFFFF"
                      fillOpacity="0.8"
                    />
                    <circle
                      cx={83 + pupilOffset.x + 2.4}
                      cy={32 + pupilOffset.y - 2.6}
                      r={2.4}
                      fill="#FFFFFF"
                    />
                    <circle
                      cx={83 + pupilOffset.x - 1.8}
                      cy={32 + pupilOffset.y + 2.1}
                      r={1.1}
                      fill="#FFFFFF"
                      fillOpacity="0.8"
                    />
                  </g>
                ) : null}

                {/* === EYEBROWS & EYELIDS PER MOOD === */}
                {mood === 'calm' && (
                  <g stroke="#111827" strokeWidth="3.2" strokeLinecap="round" fill="none">
                    <path d="M23 11 Q37 7 50 11" />
                    <path d="M70 11 Q83 7 97 11" />
                  </g>
                )}

                {mood === 'annoyed' && (
                  <g>
                    {/* Drooping flat half-closed eyelids */}
                    <path d="M20 26 H54 C54 16 45 14 37 14 C29 14 20 16 20 26 Z" fill="#B91C1C" stroke="#111827" strokeWidth="2.5" />
                    <path d="M66 26 H100 C100 16 91 14 83 14 C75 14 66 16 66 26 Z" fill="#B91C1C" stroke="#111827" strokeWidth="2.5" />
                    <path d="M19 25 H55" stroke="#111827" strokeWidth="3.8" strokeLinecap="round" />
                    <path d="M65 25 H101" stroke="#111827" strokeWidth="3.8" strokeLinecap="round" />
                  </g>
                )}

                {mood === 'mischievous' && (
                  <g>
                    <path d="M20 14 L52 20" stroke="#111827" strokeWidth="4.2" strokeLinecap="round" />
                    <path d="M68 15 Q84 4 101 11" stroke="#111827" strokeWidth="4.2" strokeLinecap="round" fill="none" />
                  </g>
                )}

                {mood === 'angry' && (
                  <g>
                    <path d="M18 11 L54 24" stroke="#111827" strokeWidth="5" strokeLinecap="round" />
                    <path d="M102 11 L66 24" stroke="#111827" strokeWidth="5" strokeLinecap="round" />
                  </g>
                )}

                {mood === 'rage' && (
                  <g>
                    <path d="M17 10 L55 25" stroke="#111827" strokeWidth="5.5" strokeLinecap="round" />
                    <path d="M103 10 L65 25" stroke="#111827" strokeWidth="5.5" strokeLinecap="round" />
                    {/* Pulsing Cartoon Anger Cross-Vein (💢) */}
                    <g
                      className="animate-pulse"
                      stroke="#FEF08A"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                      fill="none"
                    >
                      <path d="M104 4 Q107 10 101 11" />
                      <path d="M114 4 Q111 10 117 11" />
                      <path d="M101 15 Q107 14 104 20" />
                      <path d="M117 15 Q111 14 114 20" />
                    </g>
                  </g>
                )}

                {(mood === 'surprised' || mood === 'scared') && (
                  <g stroke="#111827" strokeWidth="3.4" strokeLinecap="round" fill="none">
                    <path d={mood === 'scared' ? 'M21 10 Q37 2 51 12' : 'M22 7 Q37 -1 51 7'} />
                    <path d={mood === 'scared' ? 'M69 12 Q83 2 99 10' : 'M69 7 Q83 -1 98 7'} />
                  </g>
                )}

                {(mood === 'sweating' || mood === 'scared') && (
                  <g>
                    {mood === 'sweating' && (
                      <>
                        <path d="M21 13 Q36 6 51 15" stroke="#111827" strokeWidth="3.4" strokeLinecap="round" fill="none" />
                        <path d="M99 13 Q84 6 69 15" stroke="#111827" strokeWidth="3.4" strokeLinecap="round" fill="none" />
                      </>
                    )}
                    {/* Glossy Blue Sweat Drop (Right Temple) */}
                    <path
                      d="M109 6 C109 6, 117 16, 117 22 C117 26.5, 113.5 29, 109 29 C104.5 29, 101 26.5, 101 22 C101 16, 109 6, 109 6 Z"
                      fill="#38BDF8"
                      stroke="#0369A1"
                      strokeWidth="2"
                    />
                    <circle cx="106.5" cy="21" r="1.8" fill="#FFFFFF" />
                    {/* Secondary Mini Sweat Drop (Left Temple) */}
                    {mood === 'sweating' && (
                      <>
                        <path
                          d="M10 14 C10 14, 15 21, 15 25 C15 28, 13 30, 10 30 C7 30, 5 28, 5 25 C5 21, 10 14, 10 14 Z"
                          fill="#38BDF8"
                          stroke="#0369A1"
                          strokeWidth="1.6"
                        />
                        <circle cx="8.5" cy="24.5" r="1.2" fill="#FFFFFF" />
                      </>
                    )}
                  </g>
                )}

                {mood === 'dizzy' && (
                  <g stroke="#111827" strokeWidth="3.4" strokeLinecap="round" fill="none">
                    <path d="M21 9 Q36 14 50 7" />
                    <path d="M70 12 Q84 4 99 11" />
                  </g>
                )}

                {/* === EXPRESSIVE MOUTHS === */}
                {mood === 'calm' && (
                  <path
                    d="M49 58 Q60 65 71 58"
                    stroke="#111827"
                    strokeWidth="3.4"
                    strokeLinecap="round"
                    fill="none"
                  />
                )}

                {mood === 'surprised' && (
                  <g>
                    <ellipse cx="60" cy="61" rx="6.8" ry="8.2" fill="#450A0A" stroke="#111827" strokeWidth="2.6" />
                    <ellipse cx="60" cy="65" rx="3.8" ry="2.4" fill="#FB7185" />
                  </g>
                )}

                {mood === 'annoyed' && (
                  <path
                    d="M47 60 Q58 58 73 61"
                    stroke="#111827"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    fill="none"
                  />
                )}

                {mood === 'mischievous' && (
                  <path
                    d="M47 58 Q61 66 75 54"
                    stroke="#111827"
                    strokeWidth="3.6"
                    strokeLinecap="round"
                    fill="none"
                  />
                )}

                {mood === 'sweating' && (
                  <path
                    d="M46 61 Q53 56 60 61 Q67 65 74 59"
                    stroke="#111827"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    fill="none"
                  />
                )}

                {mood === 'scared' && (
                  <g>
                    <path
                      d="M44 61 Q49 54 54 61 T64 61 T76 61"
                      stroke="#111827"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      fill="none"
                    />
                  </g>
                )}

                {mood === 'angry' && (
                  <path
                    d="M45 64 Q60 54 75 64"
                    stroke="#111827"
                    strokeWidth="4"
                    strokeLinecap="round"
                    fill="none"
                  />
                )}

                {mood === 'rage' && (
                  /* Clenched Gritting Teeth */
                  <g>
                    <rect
                      x="41"
                      y="54"
                      width="38"
                      height="15"
                      rx="6"
                      fill="#FFFFFF"
                      stroke="#111827"
                      strokeWidth="2.8"
                    />
                    <line x1="42" y1="61.5" x2="78" y2="61.5" stroke="#111827" strokeWidth="2.2" />
                    <line x1="51" y1="54.5" x2="51" y2="68.5" stroke="#CBD5E1" strokeWidth="1.8" />
                    <line x1="60" y1="54.5" x2="60" y2="68.5" stroke="#CBD5E1" strokeWidth="1.8" />
                    <line x1="69" y1="54.5" x2="69" y2="68.5" stroke="#CBD5E1" strokeWidth="1.8" />
                  </g>
                )}

                {mood === 'dizzy' && (
                  /* Wobbly Mouth with Cute Pink Tongue Out */
                  <g>
                    <path
                      d="M45 58 Q52 63 60 59 Q68 55 75 60"
                      stroke="#111827"
                      strokeWidth="3.4"
                      strokeLinecap="round"
                      fill="none"
                    />
                    <path
                      d="M61 59 V68 C61 72 69 72 69 68 V58 Z"
                      fill="#FB7185"
                      stroke="#111827"
                      strokeWidth="2.2"
                    />
                    <line x1="65" y1="59" x2="65" y2="66" stroke="#BE123C" strokeWidth="1.4" strokeLinecap="round" />
                  </g>
                )}
              </g>
            )}
          </svg>
        )}

        {/* Crisp Button Text Strictly Below the Face */}
        {label && (
          <span
            className={`relative z-10 pointer-events-none px-1.5 leading-[1.15] max-w-[92%] truncate ${
              shouldRenderEyes ? 'mt-0.5' : ''
            }`}
          >
            {label}
          </span>
        )}
      </span>
    </button>
  );
}
