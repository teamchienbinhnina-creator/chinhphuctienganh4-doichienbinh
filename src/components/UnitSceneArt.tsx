import React from 'react';

interface UnitSceneArtProps {
  unitId: string;
  className?: string;
}

/**
 * Richly shaded 3D-style non-island thematic scenes for Units 7–10
 * (Our timetables, My favourite subjects, Our sports day, Our summer holidays)
 */
export const UnitSceneArt: React.FC<UnitSceneArtProps> = ({ unitId, className = '' }) => {
  if (unitId === 'unit-7') {
    // Unit 7: Our timetables — Sunny classroom timetable board, colorful day columns & textbooks
    return (
      <svg
        viewBox="0 0 400 300"
        preserveAspectRatio="xMidYMid slice"
        className={`w-full h-full block ${className}`}
        role="img"
        aria-label="Minh họa chủ đề Unit 7: Thời khóa biểu và môn học"
      >
        <defs>
          <linearGradient id="u7-wall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#BAE6FD" />
            <stop offset="58%" stopColor="#E0F2FE" />
            <stop offset="100%" stopColor="#FED7AA" />
          </linearGradient>
          <linearGradient id="u7-board" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1E3A8A" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
          <linearGradient id="u7-desk" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
          <filter id="u7-shadow" x="-10%" y="-10%" width="120%" height="125%">
            <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#0F172A" floodOpacity="0.22" />
          </filter>
        </defs>

        <rect width="400" height="300" fill="url(#u7-wall)" />
        {/* Sunbeams from classroom window */}
        <polygon points="0,0 130,0 220,300 40,300" fill="#FFFFFF" opacity="0.25" />

        {/* Wooden Frame Timetable Board */}
        <g filter="url(#u7-shadow)">
          <rect x="44" y="28" width="312" height="178" rx="18" fill="#D97706" />
          <rect x="54" y="38" width="292" height="158" rx="12" fill="url(#u7-board)" />
        </g>

        {/* 5 Colorful Day Columns (Mon–Fri) */}
        {[
          { x: 66, c1: '#38BDF8', c2: '#F472B6', c3: '#FBBF24' },
          { x: 122, c1: '#34D399', c2: '#A78BFA', c3: '#FB923C' },
          { x: 178, c1: '#FBBF24', c2: '#38BDF8', c3: '#4ADE80' },
          { x: 234, c1: '#F472B6', c2: '#60A5FA', c3: '#FACC15' },
          { x: 290, c1: '#A78BFA', c2: '#34D399', c3: '#F87171' },
        ].map((col, idx) => (
          <g key={idx}>
            <rect x={col.x} y="50" width="44" height="18" rx="6" fill="#FFFFFF" opacity="0.92" />
            <rect x={col.x + 8} y="56" width="28" height="6" rx="3" fill={col.c1} />
            <rect x={col.x} y="76" width="44" height="30" rx="8" fill={col.c1} />
            <rect x={col.x + 8} y="87" width="28" height="8" rx="4" fill="#FFFFFF" opacity="0.7" />
            <rect x={col.x} y="114" width="44" height="30" rx="8" fill={col.c2} />
            <circle cx={col.x + 22} cy="129" r="7" fill="#FFFFFF" opacity="0.75" />
            <rect x={col.x} y="152" width="44" height="30" rx="8" fill={col.c3} />
            <rect x={col.x + 10} y="163" width="24" height="7" rx="3.5" fill="#FFFFFF" opacity="0.75" />
          </g>
        ))}

        {/* Desk Surface */}
        <rect x="0" y="226" width="400" height="74" fill="url(#u7-desk)" />
        <rect x="0" y="226" width="400" height="8" fill="#FCD34D" opacity="0.55" />

        {/* Stacked 3D Textbooks Left */}
        <g filter="url(#u7-shadow)">
          <rect x="46" y="216" width="96" height="22" rx="6" fill="#2563EB" />
          <rect x="52" y="221" width="84" height="12" rx="3" fill="#EFF6FF" />
          <rect x="58" y="196" width="84" height="22" rx="6" fill="#10B981" />
          <rect x="64" y="201" width="72" height="12" rx="3" fill="#ECFDF5" />
        </g>

        {/* Cute Desk Clock Center-Right */}
        <g filter="url(#u7-shadow)">
          <circle cx="298" cy="214" r="30" fill="#F43F5E" />
          <circle cx="298" cy="214" r="23" fill="#FFFFFF" />
          <line x1="298" y1="214" x2="298" y2="199" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="298" y1="214" x2="311" y2="214" stroke="#0284C7" strokeWidth="3" strokeLinecap="round" />
          <circle cx="298" cy="214" r="3.5" fill="#F59E0B" />
        </g>

        {/* Pencil Cup */}
        <g filter="url(#u7-shadow)">
          <rect x="342" y="206" width="30" height="36" rx="7" fill="#7C3AED" />
          <rect x="348" y="182" width="6" height="26" rx="2" fill="#FBBF24" />
          <rect x="358" y="178" width="6" height="30" rx="2" fill="#38BDF8" />
        </g>
      </svg>
    );
  }

  if (unitId === 'unit-8') {
    // Unit 8: My favourite subjects — Artist easel, music note, science beaker & star dream badges
    return (
      <svg
        viewBox="0 0 400 300"
        preserveAspectRatio="xMidYMid slice"
        className={`w-full h-full block ${className}`}
        role="img"
        aria-label="Minh họa chủ đề Unit 8: Môn học yêu thích và ước mơ"
      >
        <defs>
          <linearGradient id="u8-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#4F46E5" />
            <stop offset="50%" stopColor="#7C3AED" />
            <stop offset="100%" stopColor="#EC4899" />
          </linearGradient>
          <radialGradient id="u8-glow" cx="50%" cy="42%" r="55%">
            <stop offset="0%" stopColor="#FDE047" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#FDE047" stopOpacity="0" />
          </radialGradient>
          <filter id="u8-shadow" x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow dx="0" dy="8" stdDeviation="7" floodColor="#1E1B4B" floodOpacity="0.35" />
          </filter>
        </defs>

        <rect width="400" height="300" fill="url(#u8-bg)" />
        <rect width="400" height="300" fill="url(#u8-glow)" />

        {/* Sparkle Stars */}
        <circle cx="62" cy="52" r="4" fill="#FEF08A" />
        <circle cx="342" cy="48" r="5" fill="#FEF08A" />
        <circle cx="358" cy="154" r="3.5" fill="#BAE6FD" />
        <circle cx="44" cy="170" r="3.5" fill="#FBCFE8" />

        {/* Center Artist Palette (Art subject) */}
        <g filter="url(#u8-shadow)" transform="translate(115, 70)">
          <path
            d="M84,12 C132,12 168,44 168,86 C168,120 142,144 114,144 C98,144 92,132 98,122 C104,112 96,104 86,108 C72,114 66,142 44,136 C16,128 0,104 0,76 C0,36 38,12 84,12 Z"
            fill="#FEF3C7"
            stroke="#F59E0B"
            strokeWidth="5"
          />
          <circle cx="42" cy="64" r="14" fill="#EF4444" />
          <circle cx="78" cy="42" r="14" fill="#3B82F6" />
          <circle cx="118" cy="48" r="14" fill="#10B981" />
          <circle cx="140" cy="82" r="13" fill="#F59E0B" />
          <circle cx="122" cy="116" r="11" fill="#8B5CF6" />
          <circle cx="38" cy="102" r="12" fill="#4F46E5" />
        </g>

        {/* Left 3D Music Note Badge (Music) */}
        <g filter="url(#u8-shadow)">
          <rect x="26" y="84" width="72" height="72" rx="22" fill="#0EA5E9" stroke="#E0F2FE" strokeWidth="3" />
          <path d="M56 134 V102 L82 96 V126" fill="none" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="50" cy="134" r="8" fill="#FDE047" />
          <circle cx="76" cy="126" r="8" fill="#FDE047" />
        </g>

        {/* Right 3D Science Beaker Badge (Science) */}
        <g filter="url(#u8-shadow)">
          <rect x="302" y="84" width="72" height="72" rx="22" fill="#10B981" stroke="#D1FAE5" strokeWidth="3" />
          <path d="M331 100 H345 V114 L358 138 C360 142 357 146 352 146 H324 C319 146 316 142 318 138 L331 114 Z" fill="#FFFFFF" />
          <path d="M325 130 H351 L356 140 C357 142 355 144 352 144 H324 C321 144 319 142 320 140 Z" fill="#38BDF8" />
          <circle cx="336" cy="122" r="3" fill="#FDE047" />
        </g>

        {/* Bottom Open Book & Golden Star */}
        <g filter="url(#u8-shadow)">
          <path d="M96 238 Q148 220 200 238 Q252 220 304 238 L294 274 Q248 258 200 274 Q152 258 106 274 Z" fill="#FFFFFF" />
          <line x1="200" y1="238" x2="200" y2="274" stroke="#CBD5E1" strokeWidth="3" />
          <polygon
            points="200,20 208,38 228,40 213,52 217,70 200,60 183,70 187,52 172,40 192,38"
            fill="#FDE047"
            stroke="#F59E0B"
            strokeWidth="3"
          />
        </g>
      </svg>
    );
  }

  if (unitId === 'unit-9') {
    // Unit 9: Our sports day — Sunny stadium running track, golden trophy, soccer & volleyball
    return (
      <svg
        viewBox="0 0 400 300"
        preserveAspectRatio="xMidYMid slice"
        className={`w-full h-full block ${className}`}
        role="img"
        aria-label="Minh họa chủ đề Unit 9: Ngày hội thể thao"
      >
        <defs>
          <linearGradient id="u9-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0284C7" />
            <stop offset="55%" stopColor="#7DD3FC" />
            <stop offset="100%" stopColor="#BAE6FD" />
          </linearGradient>
          <linearGradient id="u9-grass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#22C55E" />
            <stop offset="100%" stopColor="#15803D" />
          </linearGradient>
          <linearGradient id="u9-track" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FB7185" />
            <stop offset="100%" stopColor="#E11D48" />
          </linearGradient>
          <linearGradient id="u9-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="50%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
          <filter id="u9-shadow" x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#0F172A" floodOpacity="0.3" />
          </filter>
        </defs>

        <rect width="400" height="300" fill="url(#u9-sky)" />
        {/* Bright Sun & Clouds */}
        <circle cx="342" cy="46" r="24" fill="#FEF08A" />
        <ellipse cx="95" cy="54" rx="44" ry="16" fill="#FFFFFF" opacity="0.88" />
        <ellipse cx="235" cy="42" rx="34" ry="13" fill="#FFFFFF" opacity="0.8" />

        {/* Festive Sports Day Pennant Flags */}
        <path d="M0 78 Q200 108 400 78" fill="none" stroke="#FFFFFF" strokeWidth="3" />
        {[24, 68, 112, 156, 200, 244, 288, 332, 376].map((x, i) => (
          <polygon
            key={x}
            points={`${x - 14},${82 + (i === 4 ? 12 : Math.abs(4 - i) < 2 ? 9 : 4)} ${x + 14},${82 + (i === 4 ? 12 : Math.abs(4 - i) < 2 ? 9 : 4)} ${x},${106 + (i === 4 ? 10 : 4)}`}
            fill={['#EF4444', '#FBBF24', '#22C55E', '#3B82F6', '#A855F7'][i % 5]}
          />
        ))}

        {/* Stadium Green Field & Red Running Track */}
        <rect x="0" y="156" width="400" height="144" fill="url(#u9-grass)" />
        <path d="M0 218 Q200 198 400 218 L400 300 L0 300 Z" fill="url(#u9-track)" />
        <path d="M0 245 Q200 227 400 245" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeDasharray="12 8" opacity="0.8" />
        <path d="M0 274 Q200 258 400 274" fill="none" stroke="#FFFFFF" strokeWidth="3" opacity="0.7" />

        {/* Center 3D Golden Trophy Cup */}
        <g filter="url(#u9-shadow)" transform="translate(152, 96)">
          <path d="M16 14 H80 V52 C80 76 66 92 48 92 C30 92 16 76 16 52 Z" fill="url(#u9-gold)" />
          <path d="M16 24 C2 24 0 54 20 58" fill="none" stroke="#FBBF24" strokeWidth="7" strokeLinecap="round" />
          <path d="M80 24 C94 24 96 54 76 58" fill="none" stroke="#FBBF24" strokeWidth="7" strokeLinecap="round" />
          <rect x="40" y="90" width="16" height="24" fill="#D97706" />
          <rect x="22" y="112" width="52" height="16" rx="5" fill="#92400E" />
          <polygon points="48,30 53,42 66,43 56,51 59,64 48,57 37,64 40,51 30,43 43,42" fill="#FFFFFF" opacity="0.92" />
        </g>

        {/* Left Soccer Ball */}
        <g filter="url(#u9-shadow)">
          <circle cx="84" cy="222" r="32" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
          <polygon points="84,205 97,215 92,230 76,230 71,215" fill="#1E293B" />
          <line x1="84" y1="205" x2="84" y2="191" stroke="#1E293B" strokeWidth="2.5" />
          <line x1="97" y1="215" x2="112" y2="210" stroke="#1E293B" strokeWidth="2.5" />
          <line x1="71" y1="215" x2="56" y2="210" stroke="#1E293B" strokeWidth="2.5" />
        </g>

        {/* Right Basketball / Volleyball */}
        <g filter="url(#u9-shadow)">
          <circle cx="318" cy="224" r="30" fill="#FB923C" stroke="#9A3412" strokeWidth="2.5" />
          <path d="M294 208 Q318 224 342 208" fill="none" stroke="#9A3412" strokeWidth="2.5" />
          <path d="M294 240 Q318 224 342 240" fill="none" stroke="#9A3412" strokeWidth="2.5" />
          <line x1="318" y1="194" x2="318" y2="254" stroke="#9A3412" strokeWidth="2.5" />
        </g>
      </svg>
    );
  }

  // Unit 10: Our summer holidays — Sunny tropical beach, ocean waves, beach umbrella, palm & sandcastle
  return (
    <svg
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      className={`w-full h-full block ${className}`}
      role="img"
      aria-label="Minh họa chủ đề Unit 10: Kỳ nghỉ hè và bãi biển"
    >
      <defs>
        <linearGradient id="u10-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0EA5E9" />
          <stop offset="65%" stopColor="#7DD3FC" />
          <stop offset="100%" stopColor="#FEF3C7" />
        </linearGradient>
        <linearGradient id="u10-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0284C7" />
          <stop offset="100%" stopColor="#06B6D4" />
        </linearGradient>
        <linearGradient id="u10-sand" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
        <filter id="u10-shadow" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#78350F" floodOpacity="0.28" />
        </filter>
      </defs>

      <rect width="400" height="300" fill="url(#u10-sky)" />
      {/* Glowing Summer Sun */}
      <circle cx="332" cy="54" r="30" fill="#FDE047" />
      <circle cx="332" cy="54" r="42" fill="#FEF08A" opacity="0.35" />

      {/* Fluffy Clouds */}
      <ellipse cx="96" cy="52" rx="42" ry="15" fill="#FFFFFF" opacity="0.9" />
      <ellipse cx="210" cy="40" rx="34" ry="12" fill="#FFFFFF" opacity="0.82" />

      {/* Turquoise Ocean & White Wave Foam */}
      <rect x="0" y="136" width="400" height="68" fill="url(#u10-sea)" />
      <path d="M0 194 Q100 178 200 194 T400 194 L400 300 L0 300 Z" fill="url(#u10-sand)" />
      <path d="M0 194 Q100 178 200 194 T400 194" fill="none" stroke="#FFFFFF" strokeWidth="6" opacity="0.85" />

      {/* Left Tropical Palm Tree */}
      <path d="M42 260 Q66 184 82 126" fill="none" stroke="#92400E" strokeWidth="14" strokeLinecap="round" />
      <g fill="#16A34A">
        <path d="M82 126 Q42 104 16 126 Q52 128 82 126 Z" />
        <path d="M82 126 Q56 80 34 86 Q66 104 82 126 Z" />
        <path d="M82 126 Q116 84 148 102 Q112 114 82 126 Z" />
        <path d="M82 126 Q130 116 154 144 Q114 136 82 126 Z" />
      </g>

      {/* Center-Right Striped Beach Umbrella */}
      <g filter="url(#u10-shadow)">
        <line x1="274" y1="146" x2="294" y2="256" stroke="#78350F" strokeWidth="7" strokeLinecap="round" />
        <path d="M196 164 C210 108 326 94 352 150 Z" fill="#EF4444" />
        <path d="M234 159 C244 114 294 108 312 153 Z" fill="#FFFFFF" />
        <path d="M262 156 C268 124 282 120 288 154 Z" fill="#3B82F6" />
      </g>

      {/* Golden Sandcastle with Red Flag */}
      <g filter="url(#u10-shadow)">
        <rect x="128" y="218" width="96" height="44" rx="6" fill="#FBBF24" />
        <rect x="136" y="192" width="24" height="32" rx="4" fill="#F59E0B" />
        <rect x="192" y="192" width="24" height="32" rx="4" fill="#F59E0B" />
        <rect x="162" y="182" width="28" height="42" rx="4" fill="#FBBF24" />
        <path d="M168 262 V240 A8 8 0 0 1 184 240 V262 Z" fill="#92400E" />
        <line x1="176" y1="182" x2="176" y2="156" stroke="#78350F" strokeWidth="3" />
        <polygon points="176,156 198,164 176,172" fill="#EF4444" />
      </g>

      {/* Colorful Beach Ball */}
      <g filter="url(#u10-shadow)">
        <circle cx="332" cy="252" r="22" fill="#FFFFFF" />
        <path d="M332 230 A22 22 0 0 1 354 252 H332 Z" fill="#EF4444" />
        <path d="M332 274 A22 22 0 0 1 310 252 H332 Z" fill="#3B82F6" />
        <circle cx="332" cy="252" r="5" fill="#FACC15" />
      </g>
    </svg>
  );
};
