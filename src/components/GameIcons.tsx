export function RedButtonSvg({ className = 'w-full h-full' }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 150" fill="none" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="rb-shadow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0F172A" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="rb-metal-rim" x1="60" y1="84" x2="180" y2="132" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F8FAFC" />
          <stop offset="45%" stopColor="#CBD5E1" />
          <stop offset="100%" stopColor="#64748B" />
        </linearGradient>
        <linearGradient id="rb-metal-side" x1="62" y1="104" x2="178" y2="122" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#64748B" />
          <stop offset="50%" stopColor="#94A3B8" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
        <linearGradient id="rb-stem" x1="76" y1="76" x2="164" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7F1D1D" />
          <stop offset="40%" stopColor="#B91C1C" />
          <stop offset="100%" stopColor="#7F1D1D" />
        </linearGradient>
        <radialGradient id="rb-dome" cx="38%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#FCA5A5" />
          <stop offset="28%" stopColor="#EF4444" />
          <stop offset="76%" stopColor="#DC2626" />
          <stop offset="100%" stopColor="#991B1B" />
        </radialGradient>
      </defs>

      {/* Soft ground shadow */}
      <ellipse cx="120" cy="127" rx="74" ry="15" fill="url(#rb-shadow)" />

      {/* Polished Metallic 3D Pedestal Base */}
      <path
        d="M58 103 V112 C58 124 85.8 133 120 133 C154.2 133 182 124 182 112 V103 Z"
        fill="url(#rb-metal-side)"
        stroke="#1E293B"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <ellipse
        cx="120"
        cy="103"
        rx="62"
        ry="21"
        fill="url(#rb-metal-rim)"
        stroke="#1E293B"
        strokeWidth="3"
      />
      {/* Recessed dark metallic socket */}
      <ellipse cx="120" cy="100" rx="47" ry="14" fill="#334155" stroke="#1E293B" strokeWidth="2" />

      {/* 3D Slotted Mounting Screws */}
      {[
        { cx: 70, cy: 103 },
        { cx: 170, cy: 103 },
        { cx: 92, cy: 117 },
        { cx: 148, cy: 117 },
      ].map((s, idx) => (
        <g key={idx}>
          <ellipse cx={s.cx} cy={s.cy} rx="4.5" ry="2.8" fill="#E2E8F0" stroke="#334155" strokeWidth="1.4" />
          <line x1={s.cx - 2.3} y1={s.cy - 0.5} x2={s.cx + 2.3} y2={s.cy + 0.5} stroke="#475569" strokeWidth="1.2" />
        </g>
      ))}

      {/* Button 3D Extruded Stem */}
      <path
        d="M77 73 V95 C77 104 96.3 111 120 111 C143.7 111 163 104 163 95 V73 Z"
        fill="url(#rb-stem)"
        stroke="#1E293B"
        strokeWidth="3"
        strokeLinejoin="round"
      />

      {/* Glossy Pixar-style Red Dome */}
      <ellipse
        cx="120"
        cy="71"
        rx="43"
        ry="28"
        fill="url(#rb-dome)"
        stroke="#1E293B"
        strokeWidth="3"
      />
      {/* Top glossy glass reflection */}
      <ellipse
        cx="106"
        cy="54"
        rx="20"
        ry="6.5"
        transform="rotate(-12 106 54)"
        fill="#FFFFFF"
        fillOpacity="0.48"
      />
      {/* Bottom ambient bounce rim */}
      <path
        d="M84 82 C98 95 142 95 156 82"
        stroke="#FCA5A5"
        strokeWidth="2.2"
        strokeOpacity="0.55"
        strokeLinecap="round"
      />

      {/* Expressive Living Cartoon Face */}
      <g>
        {/* Left & Right White Oval Eyes with Upper Lid Shade */}
        <ellipse cx="106" cy="68" rx="9" ry="10.5" fill="#FFFFFF" stroke="#111827" strokeWidth="2.4" />
        <path d="M97 64 C99 58 113 58 115 64" fill="#E2E8F0" />
        <ellipse cx="134" cy="68" rx="9" ry="10.5" fill="#FFFFFF" stroke="#111827" strokeWidth="2.4" />
        <path d="M125 64 C127 58 141 58 143 64" fill="#E2E8F0" />

        {/* Glossy Pupils + Specular Dot */}
        <circle cx="108" cy="68.5" r="4.4" fill="#0F172A" />
        <circle cx="109.6" cy="66.6" r="1.6" fill="#FFFFFF" />
        <circle cx="136" cy="68.5" r="4.4" fill="#0F172A" />
        <circle cx="137.6" cy="66.6" r="1.6" fill="#FFFFFF" />

        {/* Mischievous Eyebrows */}
        <path d="M95 55 Q106 52 115 58" stroke="#111827" strokeWidth="2.8" strokeLinecap="round" fill="none" />
        <path d="M125 57 Q134 50 145 54" stroke="#111827" strokeWidth="2.8" strokeLinecap="round" fill="none" />

        {/* Cheeky Smirk */}
        <path d="M111 84 Q121 89 130 82" stroke="#111827" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      </g>

      {/* Playful Energy Sparks */}
      <path d="M52 44 L41 35" stroke="#EF4444" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M188 44 L199 35" stroke="#EF4444" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M120 31 L120 18" stroke="#F97316" strokeWidth="3.4" strokeLinecap="round" />
    </svg>
  );
}

export function DrawMemorySvg({ className = 'w-full h-full' }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 150" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="dm-paper" x1="44" y1="20" x2="188" y2="128" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#F5F3FF" />
        </linearGradient>
        <linearGradient id="dm-pencil-body" x1="0" y1="0" x2="18" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="50%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>

      {/* Drop shadow under sketchbook */}
      <rect x="50" y="29" width="140" height="102" rx="14" fill="#4C1D95" fillOpacity="0.12" />
      {/* Back cover board */}
      <rect x="44" y="23" width="144" height="104" rx="13" fill="#DDD6FE" stroke="#1E293B" strokeWidth="3" />
      {/* Top white sketch sheet */}
      <rect x="44" y="20" width="142" height="102" rx="12" fill="url(#dm-paper)" stroke="#1E293B" strokeWidth="3" />

      {/* Subtle grid lines on paper */}
      <path d="M54 50 H176 M54 74 H176 M54 98 H176" stroke="#EDE9FE" strokeWidth="1.5" />

      {/* Metallic Spiral Binding Coils along top */}
      {[62, 78, 94, 110, 126, 142, 158].map((x) => (
        <g key={x}>
          <circle cx={x} cy="27" r="2.8" fill="#4C1D95" />
          <path
            d={`M${x - 2} 27 C${x - 4} 14, ${x + 5} 14, ${x + 3} 27`}
            stroke="#64748B"
            strokeWidth="2.8"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d={`M${x - 1.5} 23 C${x - 2} 16, ${x + 3} 16, ${x + 2.5} 23`}
            stroke="#E2E8F0"
            strokeWidth="1.2"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      ))}

      {/* Stylized Drawn Iran Map Silhouette on Sheet */}
      <path
        d="M72 62 C78 52 94 48 106 56 C116 62 128 52 142 57 C154 61 158 78 148 92 C142 100 130 107 118 105 C104 103 98 92 86 91 C74 90 66 74 72 62 Z"
        fill="#C4B5FD"
        fillOpacity="0.55"
        stroke="#6D28D9"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="6 4.5"
      />
      {/* Sparkling memory star pin */}
      <circle cx="110" cy="76" r="4.5" fill="#7C3AED" stroke="#FFFFFF" strokeWidth="1.6" />

      {/* Cast pencil shadow on paper */}
      <path d="M140 108 L184 52" stroke="#4C1D95" strokeOpacity="0.16" strokeWidth="10" strokeLinecap="round" />

      {/* 3D Faceted Yellow Pencil */}
      <g transform="translate(174 52) rotate(36)">
        {/* Eraser */}
        <rect x="-9" y="-36" width="18" height="12" rx="3" fill="#FB7185" stroke="#1E293B" strokeWidth="2.6" />
        {/* Silver ferrule */}
        <rect x="-9" y="-25" width="18" height="8" fill="#CBD5E1" stroke="#1E293B" strokeWidth="2.4" />
        {/* Faceted yellow wood barrel */}
        <rect x="-9" y="-17" width="18" height="54" fill="url(#dm-pencil-body)" stroke="#1E293B" strokeWidth="2.6" />
        <line x1="-3" y1="-16" x2="-3" y2="36" stroke="#FEF08A" strokeWidth="2" />
        <line x1="3" y1="-16" x2="3" y2="36" stroke="#B45309" strokeOpacity="0.45" strokeWidth="2" />
        {/* Sharpened wood cone */}
        <path d="M-9 37 L0 56 L9 37 Z" fill="#FDE68A" stroke="#1E293B" strokeWidth="2.6" strokeLinejoin="round" />
        {/* Graphite tip */}
        <path d="M-3.5 49 L0 56 L3.5 49 Z" fill="#0F172A" />
      </g>
    </svg>
  );
}

export function TahdigVoteSvg({ className = 'w-full h-full' }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 150" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="tv-brass" x1="80" y1="30" x2="160" y2="132" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="50%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#92400E" />
        </linearGradient>
        <radialGradient id="tv-tahdig" cx="40%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="55%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </radialGradient>
      </defs>

      {/* Ground shadow */}
      <ellipse cx="120" cy="133" rx="68" ry="10" fill="#0F172A" fillOpacity="0.12" />

      {/* Ornate Scale Base & Pillar */}
      <path d="M90 130 C92 120 148 120 150 130 Z" fill="url(#tv-brass)" stroke="#1E293B" strokeWidth="2.8" />
      <rect x="84" y="128" width="72" height="7" rx="3.5" fill="#78350F" stroke="#1E293B" strokeWidth="2.5" />
      <rect x="116" y="40" width="8" height="82" rx="4" fill="url(#tv-brass)" stroke="#1E293B" strokeWidth="2.6" />

      {/* Tilted Balance Beam (Tahdig slightly heavier!) */}
      <g transform="translate(120 44) rotate(-8)">
        <path
          d="M-68 0 L68 0"
          stroke="#1E293B"
          strokeWidth="6.5"
          strokeLinecap="round"
        />
        <path
          d="M-68 0 L68 0"
          stroke="#FBBF24"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx="-68" cy="0" r="4.5" fill="#FDE047" stroke="#1E293B" strokeWidth="2" />
        <circle cx="68" cy="0" r="4.5" fill="#FDE047" stroke="#1E293B" strokeWidth="2" />
      </g>

      {/* Center Brass Pivot Medallion */}
      <circle cx="120" cy="44" r="9.5" fill="#10B981" stroke="#1E293B" strokeWidth="3" />
      <circle cx="120" cy="44" r="3.5" fill="#ECFDF5" />

      {/* Left Pan (Lower — Crispy Golden Saffron Tahdig!) */}
      <path d="M53 54 L34 94 M53 54 L72 94" stroke="#64748B" strokeWidth="2" />
      {/* Crispy Potato/Rice Tahdig Wedge & Circles */}
      <circle cx="53" cy="83" r="17" fill="url(#tv-tahdig)" stroke="#78350F" strokeWidth="2.6" />
      <circle cx="47" cy="78" r="3" fill="#FEF3C7" />
      <circle cx="59" cy="84" r="2.6" fill="#92400E" />
      <circle cx="50" cy="89" r="2.2" fill="#92400E" />
      {/* Brass pan bowl */}
      <path d="M27 93 H79 C76 104 66 109 53 109 C40 109 30 104 27 93 Z" fill="url(#tv-brass)" stroke="#1E293B" strokeWidth="2.8" />

      {/* Right Pan (Higher — Steaming Ghormeh Sabzi Bowl + Bread) */}
      <path d="M187 35 L168 75 M187 35 L206 75" stroke="#64748B" strokeWidth="2" />
      {/* Crispy Bread Slice tucked behind bowl */}
      <rect x="191" y="51" width="16" height="20" rx="4" transform="rotate(14 191 51)" fill="#FDE68A" stroke="#78350F" strokeWidth="2.2" />
      {/* Rich Emerald Ghormeh Sabzi Stew Bowl */}
      <ellipse cx="184" cy="68" rx="18" ry="8.5" fill="#065F46" stroke="#1E293B" strokeWidth="2.4" />
      <circle cx="179" cy="67" r="2.5" fill="#991B1B" />
      <circle cx="187" cy="69" r="2.2" fill="#991B1B" />
      <circle cx="191" cy="66" r="2" fill="#34D399" />
      {/* Steam wisps */}
      <path d="M177 54 Q174 48 178 43" stroke="#10B981" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
      <path d="M188 53 Q191 47 187 42" stroke="#10B981" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
      {/* Brass pan bowl */}
      <path d="M161 74 H213 C210 85 200 90 187 90 C174 90 164 85 161 74 Z" fill="url(#tv-brass)" stroke="#1E293B" strokeWidth="2.8" />
    </svg>
  );
}

export function ParallelParkSvg({ className = 'w-full h-full' }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 150" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="pp-road" x1="120" y1="22" x2="120" y2="128" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="100%" stopColor="#1E293B" />
        </linearGradient>
        <linearGradient id="pp-headlight" x1="0" y1="0" x2="40" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#FEF08A" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Top-down Asphalt Street Frame */}
      <rect x="20" y="20" width="200" height="110" rx="16" fill="url(#pp-road)" stroke="#0F172A" strokeWidth="3.2" />
      {/* Sidewalk Curb along bottom */}
      <rect x="22" y="114" width="196" height="14" rx="5" fill="#CBD5E1" />
      <path d="M22 114 H218" stroke="#94A3B8" strokeWidth="2.5" />
      {/* Center Road Dashed Lane Line */}
      <path d="M28 66 H212" stroke="#FBBF24" strokeWidth="2.8" strokeDasharray="10 8" strokeOpacity="0.85" />

      {/* Target Parking Bay */}
      <rect
        x="86"
        y="78"
        width="68"
        height="32"
        rx="6"
        fill="#0EA5E9"
        fillOpacity="0.2"
        stroke="#38BDF8"
        strokeWidth="2.4"
        strokeDasharray="6 4"
      />

      {/* Left Parked Luxury Mercedes-Style Sedan */}
      <g>
        <rect x="30" y="80" width="48" height="28" rx="8" fill="#0F172A" stroke="#64748B" strokeWidth="2.2" />
        <rect x="42" y="84" width="22" height="20" rx="4" fill="#38BDF8" fillOpacity="0.55" />
        <rect x="48" y="86" width="11" height="16" rx="2" fill="#1E293B" />
        <circle cx="75" cy="86" r="2.2" fill="#FEF08A" />
        <circle cx="75" cy="102" r="2.2" fill="#FEF08A" />
      </g>

      {/* Right Parked Silver Luxury Benz */}
      <g>
        <rect x="162" y="80" width="48" height="28" rx="8" fill="#E2E8F0" stroke="#475569" strokeWidth="2.2" />
        <rect x="174" y="84" width="22" height="20" rx="4" fill="#0EA5E9" fillOpacity="0.55" />
        <rect x="180" y="86" width="11" height="16" rx="2" fill="#CBD5E1" />
        <circle cx="165" cy="86" r="2.3" fill="#EF4444" />
        <circle cx="165" cy="102" r="2.3" fill="#EF4444" />
      </g>

      {/* Curved Trajectory Guide Arc */}
      <path
        d="M114 48 C104 60 108 82 118 92"
        stroke="#38BDF8"
        strokeWidth="2.4"
        strokeDasharray="4 4"
        strokeLinecap="round"
      />

      {/* Sporty Red Player Car Angling Into Tight Spot */}
      <g transform="translate(122 50) rotate(24)">
        {/* Glowing Headlight Cones */}
        <path d="M26 -9 L56 -16 L56 -2 Z" fill="url(#pp-headlight)" />
        <path d="M26 9 L56 2 L56 16 Z" fill="url(#pp-headlight)" />
        {/* Side Mirrors */}
        <rect x="6" y="-16" width="4" height="4" rx="1" fill="#DC2626" />
        <rect x="6" y="12" width="4" height="4" rx="1" fill="#DC2626" />
        {/* Car Body */}
        <rect x="-27" y="-14" width="54" height="28" rx="8" fill="#EF4444" stroke="#1E293B" strokeWidth="2.6" />
        {/* Racing Stripe */}
        <rect x="-25" y="-2.5" width="50" height="5" fill="#FFFFFF" fillOpacity="0.88" />
        {/* Cabin & Windshields */}
        <rect x="-12" y="-10" width="24" height="20" rx="4.5" fill="#BAE6FD" stroke="#1E293B" strokeWidth="1.8" />
        <rect x="-7" y="-7.5" width="12" height="15" rx="2" fill="#DC2626" />
        {/* Headlights & Taillights */}
        <circle cx="24" cy="-8" r="2.4" fill="#FEF08A" />
        <circle cx="24" cy="8" r="2.4" fill="#FEF08A" />
        <rect x="-26" y="-10" width="3" height="6" rx="1" fill="#991B1B" />
        <rect x="-26" y="4" width="3" height="6" rx="1" fill="#991B1B" />
      </g>

      {/* Proximity Radar Alert Waves near Benz */}
      <path d="M150 74 C155 70, 160 70, 164 74" stroke="#F97316" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M147 68 C154 62, 162 62, 168 68" stroke="#EF4444" strokeWidth="2.2" strokeLinecap="round" />

      {/* Crisp P Sign */}
      <circle cx="44" cy="42" r="12" fill="#0284C7" stroke="#FFFFFF" strokeWidth="2.4" />
      <path d="M40.5 48 V36 H46 C49 36, 49 42, 46 42 H40.5" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function FindCrowdSvg({ className = 'w-full h-full' }: { className?: string }) {
  const crowd = [
    { x: 40, y: 44, skin: '#FDE68A', shirt: '#60A5FA', hat: '#3B82F6', type: 'hat' },
    { x: 80, y: 36, skin: '#FED7AA', shirt: '#A78BFA', glasses: true },
    { x: 164, y: 38, skin: '#FECACA', shirt: '#34D399', hat: '#059669', type: 'beanie' },
    { x: 202, y: 48, skin: '#F59E0B', shirt: '#FDBA74', type: 'cat' },
    { x: 38, y: 98, skin: '#E9D5FF', shirt: '#F472B6', glasses: true, mustache: true },
    { x: 78, y: 112, skin: '#BFDBFE', shirt: '#FB923C', hat: '#EA580C', type: 'hat' },
    { x: 196, y: 100, skin: '#FDE68A', shirt: '#38BDF8', mustache: true },
    { x: 158, y: 116, skin: '#FED7AA', shirt: '#F87171', glasses: true },
  ];

  return (
    <svg viewBox="0 0 240 150" fill="none" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="fc-lens-glow" cx="40%" cy="35%" r="68%">
          <stop offset="0%" stopColor="#FFFBEB" />
          <stop offset="65%" stopColor="#FEF08A" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.65" />
        </radialGradient>
        <linearGradient id="fc-rim-gold" x1="88" y1="36" x2="156" y2="104" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="50%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
        <linearGradient id="fc-handle" x1="145" y1="88" x2="178" y2="122" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6366F1" />
          <stop offset="100%" stopColor="#312E81" />
        </linearGradient>
      </defs>

      {/* Subtle warm dot paper pattern */}
      <circle cx="24" cy="24" r="2.2" fill="#CBD5E1" fillOpacity="0.55" />
      <circle cx="218" cy="24" r="2.2" fill="#CBD5E1" fillOpacity="0.55" />
      <circle cx="22" cy="130" r="2.2" fill="#CBD5E1" fillOpacity="0.55" />
      <circle cx="218" cy="130" r="2.2" fill="#CBD5E1" fillOpacity="0.55" />

      {/* Colorful Layered Where's-Waldo Style Crowd */}
      {crowd.map((p, idx) => (
        <g key={idx} opacity="0.88">
          <ellipse cx={p.x} cy={p.y + 23} rx="12" ry="3.6" fill="#0F172A" fillOpacity="0.1" />
          <path
            d={`M${p.x - 13} ${p.y + 23} C${p.x - 13} ${p.y + 11}, ${p.x + 13} ${p.y + 11}, ${p.x + 13} ${p.y + 23}`}
            fill={p.shirt}
            stroke="#1E293B"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          {p.type === 'cat' && (
            <g>
              <path d={`M${p.x - 9} ${p.y - 4} L${p.x - 11} ${p.y - 16} L${p.x - 2} ${p.y - 9} Z`} fill={p.skin} stroke="#1E293B" strokeWidth="1.8" />
              <path d={`M${p.x + 9} ${p.y - 4} L${p.x + 11} ${p.y - 16} L${p.x + 2} ${p.y - 9} Z`} fill={p.skin} stroke="#1E293B" strokeWidth="1.8" />
            </g>
          )}
          <circle cx={p.x} cy={p.y} r="10.5" fill={p.skin} stroke="#1E293B" strokeWidth="2.1" />
          {p.type === 'beanie' && (
            <g>
              <path d={`M${p.x - 9.5} ${p.y - 5} C${p.x - 7} ${p.y - 16}, ${p.x + 7} ${p.y - 16}, ${p.x + 9.5} ${p.y - 5} Z`} fill={p.hat} stroke="#1E293B" strokeWidth="1.8" />
              <circle cx={p.x} cy={p.y - 16.5} r="2.8" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.5" />
            </g>
          )}
          {p.type === 'hat' && (
            <g>
              <path d={`M${p.x - 9} ${p.y - 6} C${p.x - 6} ${p.y - 14}, ${p.x + 6} ${p.y - 14}, ${p.x + 9} ${p.y - 6} Z`} fill={p.hat} stroke="#1E293B" strokeWidth="1.8" />
              <rect x={p.x - 14} y={p.y - 7.5} width="10" height="3.4" rx="1.5" fill={p.hat} stroke="#1E293B" strokeWidth="1.5" />
            </g>
          )}
          {p.glasses ? (
            <g stroke="#1E293B" strokeWidth="1.7" fill="#FFFFFF" fillOpacity="0.65">
              <circle cx={p.x - 4} cy={p.y - 1} r="3.4" />
              <circle cx={p.x + 4} cy={p.y - 1} r="3.4" />
            </g>
          ) : (
            <g fill="#1E293B">
              <circle cx={p.x - 3.3} cy={p.y - 1.2} r="1.4" />
              <circle cx={p.x + 3.3} cy={p.y - 1.2} r="1.4" />
            </g>
          )}
          {p.mustache && (
            <path d={`M${p.x - 5} ${p.y + 4.5} Q${p.x} ${p.y + 1.5} ${p.x + 5} ${p.y + 4.5}`} stroke="#334155" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          )}
        </g>
      ))}

      {/* Glowing Magnifying Lens Halo */}
      <circle cx="122" cy="70" r="41" fill="#4F46E5" fillOpacity="0.16" />
      <circle cx="122" cy="70" r="35" fill="url(#fc-rim-gold)" stroke="#1E293B" strokeWidth="3.2" />
      <circle cx="122" cy="70" r="29.5" fill="url(#fc-lens-glow)" stroke="#1E293B" strokeWidth="2.4" />

      {/* Crowned + Sunglass-Wearing Target Character Highlighted Inside Lens */}
      <g>
        {/* Golden 3-Pronged Jeweled Crown */}
        <path
          d="M111 53 L109 40 L116 47 L122 37 L128 47 L135 40 L133 53 Z"
          fill="#FACC15"
          stroke="#1E293B"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <circle cx="122" cy="48.5" r="2.1" fill="#EF4444" />
        {/* Warm Face with Rosy Cheeks */}
        <circle cx="122" cy="69" r="14.5" fill="#FDBA74" stroke="#1E293B" strokeWidth="2.6" />
        <ellipse cx="113" cy="73" rx="2.6" ry="1.6" fill="#F472B6" fillOpacity="0.55" />
        <ellipse cx="131" cy="73" rx="2.6" ry="1.6" fill="#F472B6" fillOpacity="0.55" />
        {/* Glossy Black Sunglasses */}
        <rect x="110" y="62.5" width="10.5" height="7" rx="2.2" fill="#0F172A" />
        <rect x="123.5" y="62.5" width="10.5" height="7" rx="2.2" fill="#0F172A" />
        <path d="M120.5 65.5 H123.5" stroke="#0F172A" strokeWidth="2" />
        <path d="M112.5 67 L117 63.8" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M126 67 L130.5 63.8" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" />
        {/* Big Joyful Smile */}
        <path d="M116 76 Q122 81.5 128 76" stroke="#1E293B" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      </g>

      {/* Glass Lens Glare & Sparkle Stars */}
      <path d="M99 54 C104 46, 114 43, 122 43" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" strokeOpacity="0.85" />
      <path d="M158 36 L160 41 L165 43 L160 45 L158 50 L156 45 L151 43 L156 41 Z" fill="#FACC15" stroke="#1E293B" strokeWidth="1" />

      {/* Metallic Collar & 3D Indigo Handle */}
      <path d="M148 96 L177 125" stroke="#1E293B" strokeWidth="13" strokeLinecap="round" />
      <path d="M148 96 L177 125" stroke="url(#fc-handle)" strokeWidth="7.5" strokeLinecap="round" />
      <rect x="142" y="89" width="10" height="8" rx="3" transform="rotate(45 147 93)" fill="#CBD5E1" stroke="#1E293B" strokeWidth="2" />
    </svg>
  );
}

export function RealPriceSvg({ className = 'w-full h-full' }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 150" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="rp-gavel-wood" x1="0" y1="-16" x2="0" y2="16" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="50%" stopColor="#B45309" />
          <stop offset="100%" stopColor="#78350F" />
        </linearGradient>
        <linearGradient id="rp-tag-gold" x1="154" y1="42" x2="206" y2="122" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="55%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>

      {/* Ground shadow */}
      <ellipse cx="120" cy="134" rx="84" ry="10" fill="#0F172A" fillOpacity="0.14" />

      {/* Framed Gallery Artwork (Duct-Taped Banana) */}
      <rect x="34" y="16" width="96" height="96" rx="12" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3" />
      <rect x="42" y="24" width="80" height="80" rx="6" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.5" />
      {/* Banana */}
      <path
        d="M58 78 C74 92 104 80 110 48 C111 42 105 40 102 46 C94 66 76 74 62 70 C56 69 53 74 58 78 Z"
        fill="#FACC15"
        stroke="#1E293B"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <path d="M107 43 L112 37" stroke="#78350F" strokeWidth="3" strokeLinecap="round" />
      {/* Silver Duct Tape */}
      <rect
        x="73"
        y="37"
        width="22"
        height="48"
        rx="2"
        transform="rotate(28 84 61)"
        fill="#CBD5E1"
        fillOpacity="0.94"
        stroke="#475569"
        strokeWidth="2"
      />

      {/* Wooden Auctioneer Sound Block & Striking Gavel */}
      <path d="M72 118 H156 L162 130 H66 Z" fill="#78350F" stroke="#1E293B" strokeWidth="2.8" strokeLinejoin="round" />
      <rect x="74" y="114" width="80" height="7" rx="3" fill="#B45309" stroke="#1E293B" strokeWidth="2.4" />

      <g transform="translate(114 88) rotate(-26)">
        {/* Handle */}
        <rect x="6" y="-4" width="46" height="9" rx="4" fill="#92400E" stroke="#1E293B" strokeWidth="2.5" />
        {/* Hammer Head */}
        <rect x="-18" y="-17" width="36" height="34" rx="6" fill="url(#rp-gavel-wood)" stroke="#1E293B" strokeWidth="2.8" />
        <rect x="-21" y="-19" width="7" height="38" rx="3" fill="#FDE68A" stroke="#1E293B" strokeWidth="2.2" />
        <rect x="14" y="-19" width="7" height="38" rx="3" fill="#FDE68A" stroke="#1E293B" strokeWidth="2.2" />
      </g>

      {/* Golden Impact Sparks */}
      <path d="M98 106 L88 100 M128 106 L138 100 M113 104 L113 96" stroke="#F59E0B" strokeWidth="2.6" strokeLinecap="round" />

      {/* Hanging Golden Auction Price Tag */}
      <path d="M164 26 C176 26, 180 34, 180 46" stroke="#94A3B8" strokeWidth="2.4" strokeLinecap="round" />
      <g transform="rotate(8 182 86)">
        <path
          d="M156 54 L182 40 L208 54 V112 C208 117 204 121 199 121 H165 C160 121 156 117 156 112 Z"
          fill="url(#rp-tag-gold)"
          stroke="#1E293B"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <circle cx="182" cy="54" r="4.5" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.2" />
        <text
          x="182"
          y="96"
          textAnchor="middle"
          fill="#111827"
          fontSize="23"
          fontWeight="900"
          fontFamily="sans-serif"
          direction="ltr"
          unicodeBidi="bidi-override"
        >
          $???
        </text>
      </g>
    </svg>
  );
}

export function IranDinoSvg({ className = 'w-full h-full' }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 150" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="id-sky" x1="0" y1="0" x2="0" y2="115" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E0F2FE" />
          <stop offset="100%" stopColor="#FEF3C7" />
        </linearGradient>
        <linearGradient id="id-carpet" x1="0" y1="112" x2="0" y2="142" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E11D48" />
          <stop offset="100%" stopColor="#9F1239" />
        </linearGradient>
      </defs>

      {/* Soft Stage Backdrop */}
      <rect x="18" y="12" width="204" height="114" rx="20" fill="url(#id-sky)" stroke="#1E293B" strokeWidth="2.6" />

      {/* Ground Rug Strip */}
      <rect x="14" y="112" width="212" height="22" rx="9" fill="url(#id-carpet)" stroke="#1E293B" strokeWidth="2.8" />
      <path d="M30 123 H210" stroke="#FDE68A" strokeWidth="2.5" strokeDasharray="8 6" />

      {/* Speed Dust Puffs */}
      <circle cx="42" cy="109" r="5" fill="#FFFFFF" fillOpacity="0.85" />
      <circle cx="52" cy="112" r="3.5" fill="#FFFFFF" fillOpacity="0.75" />

      {/* Running Schoolchild with Giant Orange Backpack */}
      <g transform="translate(86, 84)">
        {/* Back Leg */}
        <path d="M-4 12 L-14 25" stroke="#1E293B" strokeWidth="6" strokeLinecap="round" />
        {/* Front Leg */}
        <path d="M4 12 L15 24" stroke="#1E293B" strokeWidth="6" strokeLinecap="round" />
        {/* Big Backpack */}
        <rect x="-20" y="-12" width="14" height="22" rx="5" fill="#F97316" stroke="#1E293B" strokeWidth="2.6" />
        <rect x="-17" y="-3" width="8" height="7" rx="2" fill="#FACC15" stroke="#1E293B" strokeWidth="1.6" />
        {/* School Uniform Body */}
        <rect x="-10" y="-13" width="22" height="24" rx="7" fill="#0EA5E9" stroke="#1E293B" strokeWidth="2.6" />
        {/* White Collar */}
        <path d="M-2 -13 L3 -7 L8 -13 Z" fill="#FFFFFF" />
        {/* Head */}
        <circle cx="2" cy="-24" r="11.5" fill="#FDBA74" stroke="#1E293B" strokeWidth="2.6" />
        {/* Spiky Hair */}
        <path
          d="M-9 -27 L-11 -36 L-3 -32 L2 -40 L8 -32 L14 -36 L11 -26 Z"
          fill="#1E293B"
        />
        {/* Wide-Eyed Expressive Look */}
        <circle cx="7" cy="-25" r="2.8" fill="#FFFFFF" />
        <circle cx="8" cy="-25" r="1.5" fill="#1E293B" />
        <path d="M5 -18 Q8 -16 10 -18" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* Flying Mom Cloud Slipper ("دمپایی ابری پرنده") */}
      <g transform="translate(148, 36) rotate(-20)">
        <path d="M22 -5 L42 -8 M20 3 L45 1" stroke="#F43F5E" strokeWidth="2.5" strokeLinecap="round" />
        <ellipse cx="0" cy="4" rx="20" ry="7.5" fill="#FB7185" stroke="#1E293B" strokeWidth="2.6" />
        <path d="M-12 2 C-10 -12 10 -12 12 2 Z" fill="#FECDD3" stroke="#1E293B" strokeWidth="2.4" />
        <circle cx="-3" cy="-3" r="2.8" fill="#FFFFFF" />
      </g>

      {/* Grumpy Mustached Bald Dad with Shiny Head & Newspaper on Right */}
      <g transform="translate(184, 92)">
        {/* Blue Striped Shirt */}
        <rect x="-18" y="-4" width="36" height="24" rx="8" fill="#38BDF8" stroke="#1E293B" strokeWidth="2.6" />
        <path d="M-9 -2 V18 M0 -2 V18 M9 -2 V18" stroke="#E0F2FE" strokeWidth="3" />
        {/* Bald Head */}
        <circle cx="0" cy="-14" r="13.5" fill="#FDBA74" stroke="#1E293B" strokeWidth="2.6" />
        {/* Shiny Bald Specular Highlight */}
        <ellipse cx="-4.5" cy="-22" rx="4.5" ry="2.2" transform="rotate(-20 -4.5 -22)" fill="#FFFFFF" fillOpacity="0.92" />
        {/* Scowling Eyes & Thick Handlebar Mustache */}
        <path d="M-8 -18 L-2 -15 M8 -18 L2 -15" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="-5" cy="-14" r="1.7" fill="#1E293B" />
        <circle cx="5" cy="-14" r="1.7" fill="#1E293B" />
        <path
          d="M-11 -6 Q-5 -11 0 -7 Q5 -11 11 -6 Q5 -2 0 -5 Q-5 -2 -11 -6 Z"
          fill="#0F172A"
        />
        {/* Folded Newspaper */}
        <rect x="-25" y="1" width="18" height="16" rx="2" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.2" />
        <path d="M-22 5 H-10 M-22 9 H-12 M-22 13 H-11" stroke="#64748B" strokeWidth="1.8" strokeLinecap="round" />
      </g>
    </svg>
  );
}

