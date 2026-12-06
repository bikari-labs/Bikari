interface ItemIllustrationProps {
  itemId: string;
  className?: string;
}

export function RealPriceIllustration({
  itemId,
  className = 'w-full h-full',
}: ItemIllustrationProps) {
  switch (itemId) {
    case 'supreme-brick':
      return (
        <svg viewBox="0 0 280 180" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="sb-top" x1="44" y1="24" x2="236" y2="94" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F87171" />
              <stop offset="55%" stopColor="#EF4444" />
              <stop offset="100%" stopColor="#DC2626" />
            </linearGradient>
            <linearGradient id="sb-front" x1="44" y1="58" x2="172" y2="132" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#DC2626" />
              <stop offset="100%" stopColor="#991B1B" />
            </linearGradient>
            <linearGradient id="sb-side" x1="172" y1="94" x2="236" y2="100" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#991B1B" />
              <stop offset="100%" stopColor="#450A0A" />
            </linearGradient>
            <radialGradient id="sb-shadow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#0F172A" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx="140" cy="148" rx="102" ry="18" fill="url(#sb-shadow)" />
          {/* Ambient warm glow */}
          <ellipse cx="140" cy="84" rx="78" ry="44" fill="#FEE2E2" fillOpacity="0.45" />
          {/* Right shaded face */}
          <path d="M172 132 L236 96 V58 L172 94 Z" fill="url(#sb-side)" stroke="#1E293B" strokeWidth="2.8" strokeLinejoin="round" />
          {/* Front clay face */}
          <path d="M44 96 L172 132 V94 L44 58 Z" fill="url(#sb-front)" stroke="#1E293B" strokeWidth="2.8" strokeLinejoin="round" />
          {/* Top illuminated face */}
          <path d="M44 58 L108 24 L236 58 L172 94 Z" fill="url(#sb-top)" stroke="#1E293B" strokeWidth="2.8" strokeLinejoin="round" />
          {/* Clay grain & porous speckles */}
          <g fill="#450A0A" fillOpacity="0.35">
            <circle cx="72" cy="84" r="1.8" />
            <circle cx="96" cy="100" r="2.3" />
            <circle cx="128" cy="108" r="1.9" />
            <circle cx="152" cy="118" r="2.2" />
            <circle cx="196" cy="96" r="2.2" />
            <circle cx="218" cy="80" r="1.7" />
          </g>
          {/* Recessed bevel cavity */}
          <path d="M80 55 L118 35 L198 57 L160 78 Z" fill="#991B1B" stroke="#7F1D1D" strokeWidth="2" />
          <path d="M84 56 L118 38 L194 58" stroke="#450A0A" strokeOpacity="0.45" strokeWidth="2" />
          {/* Embossed Supreme Box Logo */}
          <g transform="translate(138 56) rotate(14.5) skewX(-28)">
            <rect x="-47" y="-13" width="94" height="26" rx="2.5" fill="#FFFFFF" stroke="#7F1D1D" strokeWidth="1.2" />
            <text x="0" y="6" textAnchor="middle" fill="#DC2626" fontFamily="Georgia, serif" fontWeight="900" fontStyle="italic" fontSize="16.5">
              Supreme
            </text>
          </g>
          {/* Edge catchlight */}
          <path d="M48 59 L108 27 L230 57" stroke="#FECACA" strokeWidth="2.2" strokeLinecap="round" strokeOpacity="0.7" />
        </svg>
      );

    case 'apple-pro-stand':
      return (
        <svg viewBox="0 0 280 180" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="aps-alu" x1="150" y1="40" x2="198" y2="144" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F8FAFC" />
              <stop offset="45%" stopColor="#CBD5E1" />
              <stop offset="100%" stopColor="#64748B" />
            </linearGradient>
            <linearGradient id="aps-base" x1="78" y1="140" x2="224" y2="154" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#E2E8F0" />
              <stop offset="50%" stopColor="#94A3B8" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>
            <radialGradient id="aps-shadow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#0F172A" stopOpacity="0.26" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx="148" cy="154" rx="84" ry="13" fill="url(#aps-shadow)" />
          {/* Ghost missing monitor outline */}
          <rect x="34" y="20" width="90" height="86" rx="10" stroke="#64748B" strokeWidth="2.2" strokeDasharray="6 5" fill="#F8FAFC" fillOpacity="0.5" />
          <rect x="42" y="28" width="74" height="60" rx="5" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="4 4" />
          <text x="79" y="100" textAnchor="middle" fill="#475569" fontSize="10.5" fontWeight="800">
            بدون مانیتور!
          </text>
          {/* Milled aluminum base */}
          <path d="M78 147 L210 147 L226 138 L96 138 Z" fill="url(#aps-base)" stroke="#1E293B" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="78" y="147" width="132" height="7" rx="2.5" fill="#64748B" stroke="#1E293B" strokeWidth="2.4" />
          {/* Main vertical anodized aluminum arm */}
          <path d="M150 140 L176 42 L200 42 L174 140 Z" fill="url(#aps-alu)" stroke="#1E293B" strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M160 136 L183 47" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeOpacity="0.85" />
          <path d="M168 136 L191 49" stroke="#64748B" strokeWidth="1.8" strokeLinecap="round" strokeOpacity="0.5" />
          {/* Precision counterbalance hinge */}
          <circle cx="186" cy="48" r="15" fill="url(#aps-alu)" stroke="#1E293B" strokeWidth="2.8" />
          <circle cx="186" cy="48" r="7" fill="#E2E8F0" stroke="#334155" strokeWidth="2" />
          {/* Cantilever arm */}
          <path d="M174 44 L104 60 L108 75 L178 58 Z" fill="url(#aps-alu)" stroke="#1E293B" strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M170 48 L112 61" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
          {/* Magnetic VESA connector */}
          <rect x="84" y="50" width="28" height="36" rx="6" fill="#334155" stroke="#0F172A" strokeWidth="2.6" />
          <circle cx="98" cy="68" r="8" fill="#E2E8F0" stroke="#0F172A" strokeWidth="2" />
          <circle cx="98" cy="68" r="3" fill="#0F172A" />
        </svg>
      );

    case 'tiffany-tin-can':
      return (
        <svg viewBox="0 0 280 180" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="ttc-silver" x1="88" y1="46" x2="192" y2="155" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#CBD5E1" />
              <stop offset="22%" stopColor="#FFFFFF" />
              <stop offset="48%" stopColor="#E2E8F0" />
              <stop offset="76%" stopColor="#94A3B8" />
              <stop offset="100%" stopColor="#CBD5E1" />
            </linearGradient>
            <linearGradient id="ttc-gold" x1="97" y1="36" x2="183" y2="56" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F59E0B" />
              <stop offset="50%" stopColor="#FEF08A" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
            <linearGradient id="ttc-blue" x1="166" y1="84" x2="218" y2="112" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#5EEAD4" />
              <stop offset="100%" stopColor="#14B8A6" />
            </linearGradient>
          </defs>
          <ellipse cx="140" cy="155" rx="68" ry="12" fill="#0F172A" fillOpacity="0.16" />
          {/* Sterling Silver 925 Tin Body */}
          <path d="M88 46 V136 C88 147 111 155 140 155 C169 155 192 147 192 136 V46 Z" fill="url(#ttc-silver)" stroke="#1E293B" strokeWidth="2.8" />
          {/* Mirror specular vertical bands */}
          <path d="M104 56 V146" stroke="#FFFFFF" strokeWidth="9" strokeOpacity="0.9" />
          <path d="M166 56 V147" stroke="#64748B" strokeWidth="8" strokeOpacity="0.35" />
          {/* Corrugated silver ribs */}
          {[72, 88, 104, 120].map((y) => (
            <g key={y}>
              <path d={`M89 ${y} C104 ${y + 8} 176 ${y + 8} 191 ${y}`} stroke="#475569" strokeWidth="2.4" fill="none" />
              <path d={`M89 ${y + 2} C104 ${y + 10} 176 ${y + 10} 191 ${y + 2}`} stroke="#FFFFFF" strokeWidth="1.4" strokeOpacity="0.7" fill="none" />
            </g>
          ))}
          {/* Top Rim & Vermeil Gold Interior */}
          <ellipse cx="140" cy="46" rx="52" ry="15" fill="#F8FAFC" stroke="#1E293B" strokeWidth="2.8" />
          <ellipse cx="140" cy="46" rx="43" ry="10.5" fill="url(#ttc-gold)" stroke="#92400E" strokeWidth="2" />
          <ellipse cx="140" cy="44" rx="28" ry="5.5" fill="#FFFBEB" fillOpacity="0.4" />
          {/* Signature Tiffany Blue Tag */}
          <path d="M188 52 L192 85" stroke="#0F766E" strokeWidth="2" />
          <rect x="166" y="84" width="54" height="29" rx="5" transform="rotate(-10 166 84)" fill="url(#ttc-blue)" stroke="#0F766E" strokeWidth="2.2" />
          <text x="195" y="100" textAnchor="middle" transform="rotate(-10 195 100)" fill="#042F2E" fontFamily="Georgia, serif" fontWeight="900" fontSize="10.5">
            T &amp; Co.
          </text>
          {/* Sparkles */}
          <path d="M74 44 L78 33 L82 44 L93 48 L82 52 L78 63 L74 52 L63 48 Z" fill="#06B6D4" />
          <path d="M208 36 L211 28 L214 36 L222 39 L214 42 L211 50 L208 42 L200 39 Z" fill="#F59E0B" />
        </svg>
      );

    case 'balenciaga-trash-pouch':
      return (
        <svg viewBox="0 0 280 180" fill="none" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="btp-leather" cx="38%" cy="32%" r="65%">
              <stop offset="0%" stopColor="#475569" />
              <stop offset="45%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#020617" />
            </radialGradient>
          </defs>
          <ellipse cx="140" cy="156" rx="74" ry="12" fill="#020617" fillOpacity="0.2" />
          {/* Drawstring loops */}
          <path d="M126 42 C110 16 140 12 140 40" stroke="#334155" strokeWidth="5" strokeLinecap="round" />
          <path d="M154 42 C170 16 140 12 140 40" stroke="#64748B" strokeWidth="5" strokeLinecap="round" />
          {/* Crinkled leather collar */}
          <path d="M114 40 L125 52 L155 52 L166 40 L153 33 L140 42 L127 33 Z" fill="#1E293B" stroke="#020617" strokeWidth="2.8" strokeLinejoin="round" />
          {/* Soft glossy calfskin body */}
          <path d="M124 52 C90 64 74 96 79 132 C84 152 110 157 140 157 C170 157 196 152 201 132 C206 96 190 64 156 52 Z" fill="url(#btp-leather)" stroke="#020617" strokeWidth="3" strokeLinejoin="round" />
          {/* Realistic leather sheen highlights */}
          <path d="M103 70 C92 94 92 118 103 138" stroke="#94A3B8" strokeOpacity="0.55" strokeWidth="6" strokeLinecap="round" />
          <path d="M132 68 C126 95 129 124 139 144" stroke="#64748B" strokeOpacity="0.45" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M174 76 C185 96 186 118 178 136" stroke="#CBD5E1" strokeOpacity="0.35" strokeWidth="4" strokeLinecap="round" />
          <path d="M120 54 H160" stroke="#CBD5E1" strokeWidth="3.5" strokeLinecap="round" />
          <text x="140" y="112" textAnchor="middle" fill="#F8FAFC" fontFamily="sans-serif" fontWeight="800" fontSize="9.5" letterSpacing="2">
            BALENCIAGA
          </text>
          {/* Luxury hangtag */}
          <path d="M158 54 L196 64" stroke="#94A3B8" strokeWidth="2" />
          <rect x="193" y="56" width="32" height="19" rx="3.5" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.2" />
          <circle cx="199" cy="65.5" r="2" fill="#1E293B" />
          <line x1="205" y1="63" x2="219" y2="63" stroke="#64748B" strokeWidth="1.8" />
          <line x1="205" y1="68" x2="215" y2="68" stroke="#94A3B8" strokeWidth="1.8" />
        </svg>
      );

    case 'densuke-watermelon':
      return (
        <svg viewBox="0 0 280 180" fill="none" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="dw-skin" cx="34%" cy="28%" r="68%">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="35%" stopColor="#0F172A" />
              <stop offset="85%" stopColor="#020617" />
              <stop offset="100%" stopColor="#052E16" />
            </radialGradient>
            <linearGradient id="dw-box" x1="64" y1="112" x2="216" y2="154" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#991B1B" />
              <stop offset="50%" stopColor="#7F1D1D" />
              <stop offset="100%" stopColor="#450A0A" />
            </linearGradient>
          </defs>
          <ellipse cx="140" cy="156" rx="88" ry="12" fill="#0F172A" fillOpacity="0.16" />
          {/* Japanese auction box */}
          <rect x="64" y="112" width="152" height="42" rx="6" fill="url(#dw-box)" stroke="#1E293B" strokeWidth="2.8" />
          <rect x="64" y="112" width="152" height="12" rx="4" fill="#DC2626" stroke="#1E293B" strokeWidth="2.4" />
          <path d="M84 113 Q140 128 196 113" stroke="#FBBF24" strokeWidth="4.5" fill="none" />
          {/* Glossy jet-black Densuke sphere */}
          <circle cx="140" cy="83" r="53" fill="url(#dw-skin)" stroke="#020617" strokeWidth="3.2" />
          <path d="M118 35 C98 62 98 105 118 132" stroke="#14532D" strokeWidth="6" strokeOpacity="0.65" fill="none" />
          <path d="M162 35 C182 62 182 105 162 132" stroke="#14532D" strokeWidth="6" strokeOpacity="0.65" fill="none" />
          {/* Specular gleam */}
          <ellipse cx="117" cy="58" rx="16" ry="9" transform="rotate(-32 117 58)" fill="#FFFFFF" fillOpacity="0.4" />
          <circle cx="104" cy="72" r="3" fill="#FFFFFF" fillOpacity="0.35" />
          {/* Curled fresh stem */}
          <path d="M140 30 C140 16 157 14 160 23" stroke="#22C55E" strokeWidth="5" strokeLinecap="round" fill="none" />
          {/* Gold Hokkaido Seal */}
          <circle cx="160" cy="76" r="15" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="2.4" />
          <circle cx="160" cy="76" r="11.5" stroke="#B45309" strokeWidth="1" fill="none" />
          <text x="160" y="80" textAnchor="middle" fill="#451A03" fontSize="11" fontWeight="900">
            特選
          </text>
        </svg>
      );

    case 'tiffany-yarn-ball':
      return (
        <svg viewBox="0 0 280 180" fill="none" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="tyb-ball" cx="35%" cy="30%" r="65%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="55%" stopColor="#CBD5E1" />
              <stop offset="100%" stopColor="#64748B" />
            </radialGradient>
          </defs>
          <ellipse cx="136" cy="151" rx="70" ry="12" fill="#0F172A" fillOpacity="0.16" />
          <path d="M174 134 C198 148 228 142 238 124 C244 112 228 104 218 114 C210 122 226 138 248 134" stroke="#94A3B8" strokeWidth="4.2" strokeLinecap="round" fill="none" />
          <circle cx="136" cy="90" r="54" fill="url(#tyb-ball)" stroke="#1E293B" strokeWidth="3" />
          <path d="M90 66 C116 54 158 58 184 74" stroke="#64748B" strokeWidth="3.5" fill="none" />
          <path d="M84 82 C116 70 160 76 188 94" stroke="#334155" strokeWidth="3.5" fill="none" />
          <path d="M86 102 C120 92 158 98 184 116" stroke="#64748B" strokeWidth="3.5" fill="none" />
          <path d="M104 44 C124 72 128 114 116 140" stroke="#94A3B8" strokeWidth="3.8" fill="none" />
          <path d="M136 36 C154 68 156 112 142 144" stroke="#FFFFFF" strokeWidth="4.2" fill="none" />
          <path d="M162 46 C144 76 122 108 98 128" stroke="#475569" strokeWidth="3.2" fill="none" />
          <path d="M178 66 C156 96 132 122 112 138" stroke="#FFFFFF" strokeWidth="3" fill="none" />
          <rect x="44" y="112" width="52" height="23" rx="5" transform="rotate(-14 44 112)" fill="#2DD4BF" stroke="#0F766E" strokeWidth="2.4" />
          <text x="71" y="126" textAnchor="middle" transform="rotate(-14 71 126)" fill="#042F2E" fontWeight="900" fontSize="10.5">
            925
          </text>
          <path d="M100 32 L103 23 L106 32 L115 35 L106 38 L103 47 L100 38 L91 35 Z" fill="#38BDF8" />
        </svg>
      );

    case 'lv-airplane-bag':
      return (
        <svg viewBox="0 0 280 180" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="lv-leather" x1="42" y1="72" x2="236" y2="118" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#92400E" />
              <stop offset="55%" stopColor="#78350F" />
              <stop offset="100%" stopColor="#451A03" />
            </linearGradient>
          </defs>
          <ellipse cx="140" cy="154" rx="92" ry="12" fill="#0F172A" fillOpacity="0.16" />
          <path d="M118 68 C118 42 160 42 160 68" stroke="#78350F" strokeWidth="6.5" strokeLinecap="round" fill="none" />
          <path d="M118 68 C118 42 160 42 160 68" stroke="#FBBF24" strokeWidth="1.8" strokeDasharray="3 3" fill="none" />
          <path d="M148 84 L196 52 L214 58 L172 90 Z" fill="#78350F" stroke="#1E293B" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M204 86 L236 48 L248 52 L228 96 Z" fill="#92400E" stroke="#1E293B" strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M42 104 C42 84 82 72 138 72 L228 84 C236 86 238 98 228 104 L144 118 C88 122 42 118 42 104 Z" fill="url(#lv-leather)" stroke="#1E293B" strokeWidth="3" strokeLinejoin="round" />
          {[78, 102, 126, 150, 174, 198].map((x, idx) => (
            <g key={x} fill="#FCD34D" fillOpacity="0.9">
              <circle cx={x} cy={idx % 2 === 0 ? 90 : 96} r="3" />
              <rect x={x + 9} y={idx % 2 === 0 ? 96 : 86} width="5" height="5" transform={`rotate(45 ${x + 11.5} ${idx % 2 === 0 ? 98.5 : 88.5})`} />
            </g>
          ))}
          <path d="M126 102 L72 142 L94 148 L156 108 Z" fill="#92400E" stroke="#1E293B" strokeWidth="2.8" strokeLinejoin="round" />
          <ellipse cx="102" cy="134" rx="12" ry="7" fill="#451A03" stroke="#1E293B" strokeWidth="2.4" />
          <ellipse cx="130" cy="118" rx="11" ry="6.5" fill="#451A03" stroke="#1E293B" strokeWidth="2.4" />
          <path d="M56 92 Q68 85 80 88 L74 96 Q62 96 56 92 Z" fill="#FDE68A" stroke="#1E293B" strokeWidth="2" />
        </svg>
      );

    case 'first-gen-iphone':
      return (
        <svg viewBox="0 0 280 180" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="ip-box" x1="64" y1="28" x2="168" y2="154" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#020617" />
            </linearGradient>
            <linearGradient id="ip-screen" x1="92" y1="54" x2="140" y2="122" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#0369A1" />
            </linearGradient>
          </defs>
          <ellipse cx="140" cy="156" rx="84" ry="11" fill="#0F172A" fillOpacity="0.18" />
          <rect x="64" y="28" width="104" height="126" rx="10" fill="url(#ip-box)" stroke="#334155" strokeWidth="2.8" />
          {/* Phone body on box */}
          <rect x="86" y="42" width="60" height="98" rx="10" fill="#1E293B" stroke="#CBD5E1" strokeWidth="2.4" />
          <rect x="92" y="54" width="48" height="68" rx="3" fill="url(#ip-screen)" />
          {[0, 1, 2, 3].map((col) =>
            [0, 1, 2].map((row) => (
              <rect
                key={`${col}-${row}`}
                x={96 + col * 10.5}
                y={60 + row * 12}
                width="7.5"
                height="7.5"
                rx="1.8"
                fill={['#22C55E', '#F59E0B', '#EF4444', '#F8FAFC'][(col + row) % 4]}
              />
            ))
          )}
          <circle cx="116" cy="131" r="4.5" stroke="#94A3B8" strokeWidth="1.6" />
          {/* Cellophane sealed wrap sheen */}
          <path d="M70 36 L158 148" stroke="#FFFFFF" strokeWidth="14" strokeOpacity="0.09" />
          <path d="M98 32 L162 122" stroke="#FFFFFF" strokeWidth="5" strokeOpacity="0.16" />
          {/* Factory Sealed 4GB Badge */}
          <rect x="148" y="88" width="80" height="54" rx="10" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.6" />
          <text x="188" y="109" textAnchor="middle" fill="#0F172A" fontSize="13" fontWeight="900">
            2007 • 4GB
          </text>
          <text x="188" y="128" textAnchor="middle" fill="#DC2626" fontSize="11" fontWeight="900">
            پلمپ کارخانه
          </text>
        </svg>
      );

    case 'white-truffle':
      return (
        <svg viewBox="0 0 280 180" fill="none" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="wt-truffle" cx="38%" cy="34%" r="62%">
              <stop offset="0%" stopColor="#FEF3C7" />
              <stop offset="55%" stopColor="#FDE68A" />
              <stop offset="100%" stopColor="#D97706" />
            </radialGradient>
            <linearGradient id="wt-glass" x1="78" y1="24" x2="202" y2="128" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.5" />
              <stop offset="50%" stopColor="#E0F2FE" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#BAE6FD" stopOpacity="0.3" />
            </linearGradient>
          </defs>
          <ellipse cx="140" cy="154" rx="86" ry="12" fill="#0F172A" fillOpacity="0.16" />
          <rect x="66" y="128" width="148" height="22" rx="8" fill="#78350F" stroke="#1E293B" strokeWidth="2.8" />
          <ellipse cx="140" cy="128" rx="64" ry="8" fill="#991B1B" stroke="#1E293B" strokeWidth="2.2" />
          <path d="M98 118 C86 102 92 78 110 72 C116 58 142 54 156 66 C176 66 190 84 184 106 C182 122 162 128 140 128 C118 128 104 126 98 118 Z" fill="url(#wt-truffle)" stroke="#78350F" strokeWidth="2.8" />
          <path d="M112 88 C122 82 134 86 140 94" stroke="#B45309" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d="M148 80 C160 78 168 86 170 98" stroke="#B45309" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d="M118 108 C132 102 152 106 164 114" stroke="#B45309" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <circle cx="128" cy="74" r="3" fill="#B45309" fillOpacity="0.55" />
          <circle cx="158" cy="100" r="3.5" fill="#B45309" fillOpacity="0.55" />
          <path d="M78 128 V86 C78 46 106 24 140 24 C174 24 202 46 202 86 V128" fill="url(#wt-glass)" stroke="#475569" strokeWidth="2.6" />
          <circle cx="140" cy="20" r="6" fill="#E2E8F0" stroke="#475569" strokeWidth="2.4" />
          <path d="M94 82 C96 56 110 40 126 36" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" strokeOpacity="0.82" />
          <text x="140" y="143" textAnchor="middle" fill="#FEF3C7" fontSize="11" fontWeight="900">
            ALBA • 1.5 KG
          </text>
        </svg>
      );

    case 'moon-pebbles':
      return (
        <svg viewBox="0 0 280 180" fill="none" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="mp-space" cx="45%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#020617" />
            </radialGradient>
            <linearGradient id="mp-brass" x1="94" y1="46" x2="186" y2="138" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="50%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
          </defs>
          <circle cx="140" cy="90" r="72" fill="url(#mp-space)" stroke="#334155" strokeWidth="3.2" />
          <circle cx="94" cy="48" r="2" fill="#FDE68A" />
          <circle cx="186" cy="54" r="2.2" fill="#E0E7FF" />
          <circle cx="194" cy="116" r="1.8" fill="#FDE68A" />
          <circle cx="88" cy="122" r="2" fill="#E0E7FF" />
          <circle cx="140" cy="92" r="46" fill="#1E293B" stroke="url(#mp-brass)" strokeWidth="5" />
          <circle cx="140" cy="92" r="38" fill="#0F172A" stroke="#FDE68A" strokeWidth="1.6" strokeDasharray="4 4" />
          <path d="M140 58 V126 M106 92 H174" stroke="#38BDF8" strokeOpacity="0.35" strokeWidth="1.5" />
          <path d="M118 96 L124 88 L133 91 L130 101 L120 102 Z" fill="#94A3B8" stroke="#E2E8F0" strokeWidth="1.8" />
          <path d="M138 84 L147 78 L154 85 L150 93 L140 92 Z" fill="#CBD5E1" stroke="#F8FAFC" strokeWidth="1.8" />
          <path d="M142 104 L151 100 L158 106 L153 114 L144 112 Z" fill="#64748B" stroke="#CBD5E1" strokeWidth="1.8" />
          {/* Curved lens reflection */}
          <path d="M114 66 A32 32 0 0 1 162 64" stroke="#FFFFFF" strokeOpacity="0.28" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <rect x="92" y="144" width="96" height="22" rx="6" fill="url(#mp-brass)" stroke="#1E293B" strokeWidth="2.2" />
          <text x="140" y="159" textAnchor="middle" fill="#451A03" fontSize="10.5" fontWeight="900">
            LUNA-16 • 0.02g
          </text>
        </svg>
      );

    case 'titanic-violin':
      return (
        <svg viewBox="0 0 280 180" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="tv-wood" x1="-64" y1="-34" x2="40" y2="34" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#D97706" />
              <stop offset="50%" stopColor="#B45309" />
              <stop offset="100%" stopColor="#78350F" />
            </linearGradient>
          </defs>
          <ellipse cx="140" cy="156" rx="84" ry="11" fill="#0F172A" fillOpacity="0.16" />
          <path d="M36 140 Q68 128 100 140 T164 140 T228 140" stroke="#38BDF8" strokeWidth="3.5" strokeOpacity="0.5" strokeLinecap="round" fill="none" />
          <path d="M52 142 L226 36" stroke="#78350F" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M56 146 L228 42" stroke="#F8FAFC" strokeWidth="1.8" />
          <g transform="translate(140 90) rotate(-32)">
            <rect x="30" y="-5" width="56" height="10" rx="3" fill="#451A03" stroke="#1E293B" strokeWidth="2.2" />
            <circle cx="90" cy="0" r="6.5" fill="#78350F" stroke="#1E293B" strokeWidth="2.2" />
            <path d="M-64 0 C-64 -26 -38 -34 -18 -24 C-8 -18 2 -16 10 -22 C24 -30 40 -20 40 0 C40 20 24 30 10 22 C2 16 -8 18 -18 24 C-38 34 -64 26 -64 0 Z" fill="url(#tv-wood)" stroke="#1E293B" strokeWidth="2.8" />
            <ellipse cx="-20" cy="0" rx="28" ry="15" fill="#F59E0B" fillOpacity="0.35" />
            <path d="M-12 -12 C-4 -14 2 -10 6 -12" stroke="#1E293B" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M-12 12 C-4 14 2 10 6 12" stroke="#1E293B" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M-58 -5 L-30 -7 L-30 7 L-58 5 Z" fill="#1E293B" />
            <rect x="-50" y="-3.5" width="14" height="7" rx="1.5" fill="#E2E8F0" />
            <line x1="-30" y1="-2.5" x2="80" y2="-2.5" stroke="#FEF3C7" strokeWidth="1.2" />
            <line x1="-30" y1="0" x2="80" y2="0" stroke="#FEF3C7" strokeWidth="1.2" />
            <line x1="-30" y1="2.5" x2="80" y2="2.5" stroke="#FEF3C7" strokeWidth="1.2" />
          </g>
        </svg>
      );

    case 'super-mario-cartridge':
      return (
        <svg viewBox="0 0 280 180" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="smc-slab" x1="78" y1="14" x2="202" y2="162" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F0F9FF" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#BAE6FD" stopOpacity="0.7" />
            </linearGradient>
          </defs>
          <ellipse cx="140" cy="158" rx="68" ry="10" fill="#0F172A" fillOpacity="0.16" />
          <rect x="78" y="14" width="124" height="148" rx="12" fill="url(#smc-slab)" stroke="#0284C7" strokeWidth="2.8" />
          <rect x="86" y="22" width="108" height="24" rx="5" fill="#0F172A" />
          <text x="116" y="38" textAnchor="middle" fill="#F8FAFC" fontSize="10" fontWeight="800">
            1985 • SEALED
          </text>
          <rect x="160" y="25" width="30" height="18" rx="4" fill="#F59E0B" />
          <text x="175" y="38" textAnchor="middle" fill="#451A03" fontSize="11" fontWeight="900">
            9.8
          </text>
          <rect x="92" y="54" width="96" height="98" rx="5" fill="#CBD5E1" stroke="#1E293B" strokeWidth="2.8" />
          {[62, 70, 78, 86, 94, 102].map((y) => (
            <line key={y} x1="98" y1={y} x2="112" y2={y} stroke="#64748B" strokeWidth="2.5" />
          ))}
          <rect x="118" y="58" width="62" height="72" rx="3" fill="#0284C7" stroke="#1E293B" strokeWidth="2" />
          <rect x="118" y="112" width="62" height="18" fill="#B45309" />
          <rect x="128" y="88" width="14" height="14" rx="2" fill="#FACC15" stroke="#1E293B" strokeWidth="1.6" />
          <text x="135" y="99" textAnchor="middle" fill="#78350F" fontSize="11" fontWeight="900">
            ?
          </text>
          <path d="M150 96 C150 86 168 86 168 96 Z" fill="#DC2626" stroke="#1E293B" strokeWidth="1.6" />
          <rect x="148" y="95" width="24" height="4" rx="2" fill="#DC2626" />
          <path d="M134 137 L146 137 L140 145 Z" fill="#64748B" />
          <path d="M84 26 L192 152" stroke="#FFFFFF" strokeWidth="10" strokeOpacity="0.16" />
        </svg>
      );

    case 'air-jordan-13':
      return (
        <svg viewBox="0 0 280 180" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="aj-upper" x1="54" y1="40" x2="226" y2="126" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="100%" stopColor="#090D16" />
            </linearGradient>
          </defs>
          <ellipse cx="140" cy="152" rx="92" ry="12" fill="#0F172A" fillOpacity="0.18" />
          <path d="M46 134 C46 122 64 118 82 122 C104 126 128 124 148 122 C176 120 210 120 230 130 C236 134 234 146 218 148 L56 148 C48 148 44 142 46 134 Z" fill="#F8FAFC" stroke="#1E293B" strokeWidth="2.8" />
          <path d="M50 126 C64 112 96 106 134 108 C166 110 202 114 228 128 L224 136 C192 126 154 126 120 130 C92 134 66 132 50 126 Z" fill="#DC2626" stroke="#1E293B" strokeWidth="2.6" />
          <path d="M54 120 C56 96 76 62 104 42 C116 34 134 38 142 54 C156 76 184 86 218 98 C230 102 234 116 226 126 C194 114 148 110 110 112 C86 114 66 118 54 120 Z" fill="url(#aj-upper)" stroke="#020617" strokeWidth="3" strokeLinejoin="round" />
          <path d="M96 64 L126 106 M114 58 L146 108 M136 72 L166 110" stroke="#64748B" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M142 56 L160 66 M152 68 L172 78 M166 80 L186 88" stroke="#F8FAFC" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="84" cy="86" r="10" fill="#10B981" stroke="#064E3B" strokeWidth="2.5" />
          <circle cx="84" cy="86" r="4.5" fill="#A7F3D0" />
          <rect x="192" y="34" width="44" height="24" rx="6" fill="#DC2626" stroke="#1E293B" strokeWidth="2.4" />
          <text x="214" y="51" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="900">
            #23
          </text>
        </svg>
      );

    case 'einstein-god-letter':
      return (
        <svg viewBox="0 0 280 180" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="egl-paper" x1="70" y1="20" x2="204" y2="154" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFBEB" />
              <stop offset="100%" stopColor="#FDE68A" />
            </linearGradient>
          </defs>
          <ellipse cx="140" cy="156" rx="82" ry="10" fill="#0F172A" fillOpacity="0.16" />
          <path d="M74 22 L198 20 L204 152 L70 154 Z" fill="url(#egl-paper)" stroke="#78350F" strokeWidth="2.8" strokeLinejoin="round" />
          <line x1="72" y1="88" x2="201" y2="86" stroke="#D97706" strokeOpacity="0.38" strokeWidth="2" />
          <text x="184" y="42" textAnchor="end" fill="#78350F" fontFamily="Georgia, serif" fontStyle="italic" fontSize="11" fontWeight="700">
            Princeton, 1954
          </text>
          {[56, 68, 80, 98, 110, 122].map((y, idx) => (
            <path key={y} d={`M86 ${y} Q116 ${y - 4} 146 ${y + 1} T${idx === 5 ? 156 : 186} ${y - 1}`} stroke="#451A03" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          ))}
          <path d="M138 138 C146 130 156 144 166 136 C174 130 182 140 190 134" stroke="#1E293B" strokeWidth="2.6" strokeLinecap="round" fill="none" />
          <g transform="translate(216 94) rotate(22)">
            <rect x="-5" y="-44" width="10" height="72" rx="4" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
            <rect x="-5" y="-12" width="10" height="6" fill="#F59E0B" />
            <path d="M-4 28 L0 44 L4 28 Z" fill="#FBBF24" stroke="#1E293B" strokeWidth="1.6" />
          </g>
          <circle cx="94" cy="136" r="12" fill="#B91C1C" stroke="#7F1D1D" strokeWidth="2.2" />
          <text x="94" y="140" textAnchor="middle" fill="#FEE2E2" fontSize="10" fontWeight="900">
            AE
          </text>
        </svg>
      );

    case 'action-comics-1':
      return (
        <svg viewBox="0 0 280 180" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="ac-sky" x1="90" y1="58" x2="190" y2="152" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#0284C7" />
            </linearGradient>
          </defs>
          <ellipse cx="140" cy="158" rx="68" ry="10" fill="#0F172A" fillOpacity="0.18" />
          <rect x="82" y="18" width="116" height="142" rx="6" fill="#FEF08A" stroke="#1E293B" strokeWidth="3" />
          <rect x="88" y="24" width="104" height="28" rx="3" fill="#DC2626" stroke="#1E293B" strokeWidth="2" />
          <text x="140" y="42" textAnchor="middle" fill="#FEF08A" fontFamily="sans-serif" fontWeight="900" fontSize="13">
            ACTION #1
          </text>
          <circle cx="100" cy="38" r="10" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.8" />
          <text x="100" y="42" textAnchor="middle" fill="#0F172A" fontSize="9.5" fontWeight="900">
            10¢
          </text>
          <rect x="90" y="58" width="100" height="94" rx="3" fill="url(#ac-sky)" stroke="#1E293B" strokeWidth="2" />
          <path d="M140 104 L92 60 M140 104 L188 60 M140 104 L140 58" stroke="#FEF08A" strokeWidth="4" strokeOpacity="0.6" />
          <g transform="translate(140 84) rotate(-14)">
            <rect x="-32" y="-12" width="64" height="20" rx="6" fill="#16A34A" stroke="#1E293B" strokeWidth="2.4" />
            <rect x="-18" y="-20" width="34" height="12" rx="4" fill="#22C55E" stroke="#1E293B" strokeWidth="2" />
            <circle cx="-18" cy="10" r="6" fill="#1E293B" />
            <circle cx="18" cy="10" r="6" fill="#1E293B" />
          </g>
          <path d="M126 116 L154 116 L166 148 L114 148 Z" fill="#DC2626" />
          <rect x="131" y="108" width="18" height="24" rx="4" fill="#2563EB" stroke="#1E293B" strokeWidth="2" />
          <circle cx="140" cy="102" r="7" fill="#FDBA74" stroke="#1E293B" strokeWidth="2" />
          <rect x="148" y="138" width="40" height="14" rx="3" fill="#F59E0B" stroke="#1E293B" strokeWidth="1.6" />
          <text x="168" y="148" textAnchor="middle" fill="#451A03" fontSize="9.5" fontWeight="900">
            1938
          </text>
        </svg>
      );

    case 'comedian-banana':
      return (
        <svg viewBox="0 0 280 180" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="cb-banana" x1="82" y1="80" x2="198" y2="128" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="50%" stopColor="#FACC15" />
              <stop offset="100%" stopColor="#CA8A04" />
            </linearGradient>
            <linearGradient id="cb-tape" x1="-16" y1="-54" x2="16" y2="54" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#E2E8F0" />
              <stop offset="50%" stopColor="#CBD5E1" />
              <stop offset="100%" stopColor="#94A3B8" />
            </linearGradient>
          </defs>
          <rect x="38" y="14" width="204" height="152" rx="14" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="3" />
          <path d="M108 16 L172 16 L216 164 L64 164 Z" fill="#FEF9C3" fillOpacity="0.52" />
          <path d="M84 114 C106 138 158 140 198 92 C172 118 118 122 92 104 Z" fill="#0F172A" fillOpacity="0.16" />
          <path d="M82 102 C102 132 158 134 198 78 C202 72 196 64 190 68 C160 100 116 106 90 88 C82 84 76 94 82 102 Z" fill="url(#cb-banana)" stroke="#1E293B" strokeWidth="3" strokeLinejoin="round" />
          <path d="M96 98 C122 116 160 112 186 82" stroke="#FEF9C3" strokeWidth="4.5" strokeLinecap="round" fill="none" />
          <path d="M192 70 L204 58 L208 63 L197 76 Z" fill="#713F12" stroke="#1E293B" strokeWidth="2.2" />
          <circle cx="84" cy="96" r="4" fill="#713F12" />
          <g transform="translate(142 98) rotate(34)">
            <rect x="-16" y="-54" width="32" height="108" rx="1.5" fill="url(#cb-tape)" fillOpacity="0.94" stroke="#475569" strokeWidth="2.4" />
            <line x1="-8" y1="-50" x2="-8" y2="50" stroke="#FFFFFF" strokeWidth="3.5" strokeOpacity="0.6" />
            <line x1="6" y1="-50" x2="6" y2="50" stroke="#64748B" strokeWidth="2.2" strokeOpacity="0.45" />
          </g>
          <rect x="206" y="138" width="24" height="14" rx="2" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.5" />
          <line x1="210" y1="143" x2="226" y2="143" stroke="#64748B" strokeWidth="1.6" />
          <line x1="210" y1="148" x2="222" y2="148" stroke="#94A3B8" strokeWidth="1.6" />
        </svg>
      );

    case 'maradona-jersey':
      return (
        <svg viewBox="0 0 280 180" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="mj-stripe" x1="0" y1="45" x2="0" y2="152" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#0284C7" />
            </linearGradient>
          </defs>
          <ellipse cx="140" cy="158" rx="76" ry="10" fill="#0F172A" fillOpacity="0.16" />
          <path d="M140 16 C146 16 146 25 140 27 L110 38 H170 L140 27" stroke="#78350F" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M112 36 L68 54 L54 88 L82 98 L92 78 V152 H188 V78 L198 98 L226 88 L212 54 L168 36 C160 48 120 48 112 36 Z" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3" strokeLinejoin="round" />
          <rect x="98" y="45" width="18" height="105" fill="url(#mj-stripe)" />
          <rect x="131" y="46" width="18" height="104" fill="url(#mj-stripe)" />
          <rect x="164" y="45" width="18" height="105" fill="url(#mj-stripe)" />
          <path d="M68 56 L84 64 L76 86 L60 80 Z" fill="#38BDF8" />
          <path d="M212 56 L196 64 L204 86 L220 80 Z" fill="#38BDF8" />
          <path d="M112 36 C122 50 158 50 168 36" stroke="#0F172A" strokeWidth="5" fill="none" />
          <circle cx="166" cy="68" r="8" fill="#F59E0B" stroke="#1E293B" strokeWidth="1.8" />
          <text x="140" y="124" textAnchor="middle" fill="#0F172A" stroke="#FFFFFF" strokeWidth="3.8" paintOrder="stroke" fontFamily="sans-serif" fontWeight="900" fontSize="44">
            10
          </text>
        </svg>
      );

    case 'salvator-mundi':
      return (
        <svg viewBox="0 0 280 180" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="sm-frame" x1="76" y1="14" x2="204" y2="160" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="45%" stopColor="#D97706" />
              <stop offset="100%" stopColor="#78350F" />
            </linearGradient>
            <radialGradient id="sm-orb" cx="35%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="50%" stopColor="#7DD3FC" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#0284C7" stopOpacity="0.3" />
            </radialGradient>
          </defs>
          <ellipse cx="140" cy="162" rx="74" ry="9" fill="#0F172A" fillOpacity="0.18" />
          <rect x="76" y="14" width="128" height="146" rx="8" fill="url(#sm-frame)" stroke="#451A03" strokeWidth="3" />
          <rect x="84" y="22" width="112" height="130" rx="4" fill="#F59E0B" stroke="#78350F" strokeWidth="2.2" />
          <rect x="92" y="30" width="96" height="114" fill="#0F172A" stroke="#451A03" strokeWidth="2" />
          <circle cx="140" cy="70" r="34" fill="#F59E0B" fillOpacity="0.18" />
          <path d="M98 144 C102 110 118 98 140 98 C162 98 178 110 182 144 Z" fill="#1D4ED8" />
          <path d="M126 100 L140 124 L154 100 Z" fill="#991B1B" />
          <path d="M116 108 L162 144" stroke="#FBBF24" strokeWidth="5" strokeOpacity="0.88" />
          <path d="M120 74 C118 52 128 42 140 42 C152 42 162 52 160 74 C162 88 158 98 150 100 H130 C122 98 118 88 120 74 Z" fill="#78350F" />
          <ellipse cx="140" cy="68" rx="13" ry="17" fill="#FDBA74" />
          <circle cx="135" cy="66" r="1.6" fill="#1E293B" />
          <circle cx="145" cy="66" r="1.6" fill="#1E293B" />
          <circle cx="158" cy="122" r="13" fill="url(#sm-orb)" stroke="#BAE6FD" strokeWidth="2.2" />
          <circle cx="154" cy="117" r="3.5" fill="#FFFFFF" fillOpacity="0.9" />
          <circle cx="84" cy="22" r="5" fill="#FEF3C7" stroke="#78350F" strokeWidth="1.6" />
          <circle cx="196" cy="22" r="5" fill="#FEF3C7" stroke="#78350F" strokeWidth="1.6" />
          <circle cx="84" cy="152" r="5" fill="#FEF3C7" stroke="#78350F" strokeWidth="1.6" />
          <circle cx="196" cy="152" r="5" fill="#FEF3C7" stroke="#78350F" strokeWidth="1.6" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 280 180" fill="none" className={className} aria-hidden="true">
          <circle cx="140" cy="90" r="54" fill="#FEF3C7" stroke="#D97706" strokeWidth="3.5" />
          <text x="140" y="106" textAnchor="middle" fill="#92400E" fontSize="48" fontWeight="900">
            $
          </text>
        </svg>
      );
  }
}
