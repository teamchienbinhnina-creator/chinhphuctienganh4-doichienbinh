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

  if (unitId === 'unit-11') {
    // Unit 11: My home — Cozy sunny street with colorful house, garden, trees & apartment flat
    return (
      <svg
        viewBox="0 0 400 300"
        preserveAspectRatio="xMidYMid slice"
        className={`w-full h-full block ${className}`}
        role="img"
        aria-label="Minh họa chủ đề Unit 11: Ngôi nhà và khu phố của em"
      >
        <defs>
          <linearGradient id="u11-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="65%" stopColor="#BAE6FD" />
            <stop offset="100%" stopColor="#FEF3C7" />
          </linearGradient>
          <linearGradient id="u11-lawn" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4ADE80" />
            <stop offset="100%" stopColor="#16A34A" />
          </linearGradient>
          <filter id="u11-shadow" x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#0F172A" floodOpacity="0.22" />
          </filter>
        </defs>
        <rect width="400" height="300" fill="url(#u11-sky)" />
        <circle cx="336" cy="52" r="24" fill="#FDE047" />
        <ellipse cx="92" cy="48" rx="38" ry="13" fill="#FFFFFF" opacity="0.9" />
        <ellipse cx="222" cy="38" rx="32" ry="11" fill="#FFFFFF" opacity="0.82" />
        {/* Green Hill & Road */}
        <path d="M0 205 Q200 185 400 205 L400 300 L0 300 Z" fill="url(#u11-lawn)" />
        <path d="M0 250 Q200 238 400 250 L400 300 L0 300 Z" fill="#64748B" />
        <path d="M0 274 Q200 264 400 274" fill="none" stroke="#FDE047" strokeWidth="4" strokeDasharray="16 12" />
        {/* Apartment Flat Right */}
        <g filter="url(#u11-shadow)">
          <rect x="272" y="96" width="84" height="128" rx="10" fill="#F97316" />
          <rect x="278" y="104" width="72" height="120" rx="6" fill="#FFEDD5" />
          {[114, 146, 178].map((y) => (
            <g key={y}>
              <rect x="288" y={y} width="20" height="22" rx="4" fill="#38BDF8" />
              <rect x="320" y={y} width="20" height="22" rx="4" fill="#38BDF8" />
            </g>
          ))}
        </g>
        {/* Main Cozy Family House */}
        <g filter="url(#u11-shadow)">
          <rect x="92" y="138" width="144" height="96" rx="10" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="3" />
          <polygon points="78,144 164,74 250,144" fill="#EF4444" stroke="#B91C1C" strokeWidth="3" strokeLinejoin="round" />
          <rect x="196" y="84" width="20" height="36" rx="3" fill="#DC2626" />
          <rect x="148" y="176" width="32" height="58" rx="6" fill="#D97706" />
          <circle cx="172" cy="206" r="3" fill="#FEF08A" />
          <rect x="108" y="160" width="28" height="28" rx="5" fill="#7DD3FC" stroke="#0284C7" strokeWidth="3" />
          <rect x="192" y="160" width="28" height="28" rx="5" fill="#7DD3FC" stroke="#0284C7" strokeWidth="3" />
        </g>
        {/* Trees & Flowers */}
        <rect x="42" y="182" width="12" height="46" rx="4" fill="#92400E" />
        <circle cx="48" cy="166" r="28" fill="#22C55E" />
        <circle cx="34" cy="176" r="18" fill="#16A34A" />
        <circle cx="64" cy="176" r="18" fill="#15803D" />
        {[82, 102, 224, 246].map((x, i) => (
          <circle key={x} cx={x} cy="238" r="6" fill={['#F43F5E', '#FACC15', '#EC4899', '#A855F7'][i]} />
        ))}
      </svg>
    );
  }

  if (unitId === 'unit-12') {
    // Unit 12: Jobs — Bright career plaza with hospital, school, farm & job icon badges
    return (
      <svg
        viewBox="0 0 400 300"
        preserveAspectRatio="xMidYMid slice"
        className={`w-full h-full block ${className}`}
        role="img"
        aria-label="Minh họa chủ đề Unit 12: Nghề nghiệp và nơi làm việc"
      >
        <defs>
          <linearGradient id="u12-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0284C7" />
            <stop offset="55%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#E0F2FE" />
          </linearGradient>
          <filter id="u12-shadow" x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#0F172A" floodOpacity="0.22" />
          </filter>
        </defs>
        <rect width="400" height="300" fill="url(#u12-bg)" />
        <rect x="0" y="220" width="400" height="80" fill="#10B981" />
        {/* Hospital Building Center */}
        <g filter="url(#u12-shadow)">
          <rect x="132" y="76" width="136" height="154" rx="14" fill="#FFFFFF" />
          <rect x="166" y="54" width="68" height="28" rx="8" fill="#EF4444" />
          <rect x="195" y="60" width="10" height="16" rx="2" fill="#FFFFFF" />
          <rect x="192" y="63" width="16" height="10" rx="2" fill="#FFFFFF" />
          {[104, 144].map((y) => (
            <g key={y}>
              <rect x="150" y={y} width="26" height="26" rx="5" fill="#7DD3FC" />
              <rect x="187" y={y} width="26" height="26" rx="5" fill="#7DD3FC" />
              <rect x="224" y={y} width="26" height="26" rx="5" fill="#7DD3FC" />
            </g>
          ))}
          <rect x="180" y="184" width="40" height="46" rx="6" fill="#0284C7" />
        </g>
        {/* Left Career Badge: Farmer Sun Hat */}
        <g filter="url(#u12-shadow)">
          <rect x="28" y="106" width="84" height="84" rx="22" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="3" />
          <ellipse cx="70" cy="158" rx="30" ry="9" fill="#FEF08A" />
          <path d="M48 156 C50 130 90 130 92 156 Z" fill="#FDE047" />
          <rect x="49" y="148" width="42" height="6" rx="3" fill="#EF4444" />
        </g>
        {/* Right Career Badge: Teacher Book & Star */}
        <g filter="url(#u12-shadow)">
          <rect x="288" y="106" width="84" height="84" rx="22" fill="#8B5CF6" stroke="#EDE9FE" strokeWidth="3" />
          <rect x="306" y="128" width="48" height="36" rx="6" fill="#FFFFFF" />
          <line x1="330" y1="128" x2="330" y2="164" stroke="#8B5CF6" strokeWidth="3" />
          <line x1="312" y1="138" x2="324" y2="138" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" />
          <line x1="336" y1="138" x2="348" y2="138" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
          <line x1="312" y1="148" x2="324" y2="148" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" />
          <line x1="336" y1="148" x2="348" y2="148" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
        </g>
        {/* Bottom Career Ribbon */}
        <rect x="74" y="242" width="252" height="36" rx="14" fill="#0F172A" opacity="0.82" />
        <circle cx="104" cy="260" r="8" fill="#EF4444" />
        <circle cx="168" cy="260" r="8" fill="#FACC15" />
        <circle cx="232" cy="260" r="8" fill="#38BDF8" />
        <circle cx="296" cy="260" r="8" fill="#A78BFA" />
      </svg>
    );
  }

  if (unitId === 'unit-13') {
    // Unit 13: Appearance — Cheerful portrait studio with tall/short characters & round mirror
    return (
      <svg
        viewBox="0 0 400 300"
        preserveAspectRatio="xMidYMid slice"
        className={`w-full h-full block ${className}`}
        role="img"
        aria-label="Minh họa chủ đề Unit 13: Ngoại hình"
      >
        <defs>
          <linearGradient id="u13-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#EC4899" />
            <stop offset="55%" stopColor="#F472B6" />
            <stop offset="100%" stopColor="#FDE68A" />
          </linearGradient>
          <filter id="u13-shadow" x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#831843" floodOpacity="0.28" />
          </filter>
        </defs>
        <rect width="400" height="300" fill="url(#u13-bg)" />
        {/* Height Ruler Left */}
        <rect x="26" y="34" width="32" height="232" rx="10" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="3" />
        {[58, 86, 114, 142, 170, 198, 226].map((y, idx) => (
          <line key={y} x1="28" y1={y} x2={idx % 2 === 0 ? 48 : 40} y2={y} stroke="#B45309" strokeWidth="3" strokeLinecap="round" />
        ))}
        {/* Center Oval Portrait Frame */}
        <g filter="url(#u13-shadow)">
          <rect x="90" y="36" width="220" height="228" rx="34" fill="#FFFFFF" stroke="#FDE047" strokeWidth="6" />
          {/* Tall Boy Left */}
          <rect x="128" y="164" width="46" height="74" rx="18" fill="#0EA5E9" />
          <circle cx="151" cy="128" r="30" fill="#FED7AA" />
          <path d="M122 122 C124 94 178 94 180 122 C168 110 134 110 122 122 Z" fill="#1E293B" />
          <circle cx="141" cy="128" r="4" fill="#0F172A" />
          <circle cx="161" cy="128" r="4" fill="#0F172A" />
          <path d="M142 142 Q151 150 160 142" fill="none" stroke="#9A3412" strokeWidth="3" strokeLinecap="round" />
          {/* Slim Girl with Long Hair Right */}
          <path d="M212 126 C210 92 276 92 274 126 L278 196 L208 196 Z" fill="#7C2D12" />
          <rect x="223" y="182" width="40" height="56" rx="16" fill="#A855F7" />
          <circle cx="243" cy="146" r="26" fill="#FFEDD5" />
          <circle cx="234" cy="144" r="4" fill="#0F172A" />
          <circle cx="252" cy="144" r="4" fill="#0F172A" />
          <path d="M235 157 Q243 164 251 157" fill="none" stroke="#BE185D" strokeWidth="3" strokeLinecap="round" />
        </g>
        {/* Sparkles */}
        <circle cx="348" cy="72" r="14" fill="#FEF08A" />
        <circle cx="358" cy="138" r="9" fill="#FFFFFF" opacity="0.85" />
        <circle cx="342" cy="212" r="12" fill="#BAE6FD" />
      </svg>
    );
  }

  if (unitId === 'unit-14') {
    // Unit 14: Daily activities — Sunny cozy room with TV, bookshelf, sparkling floor & cooking pot
    return (
      <svg
        viewBox="0 0 400 300"
        preserveAspectRatio="xMidYMid slice"
        className={`w-full h-full block ${className}`}
        role="img"
        aria-label="Minh họa chủ đề Unit 14: Hoạt động hằng ngày"
      >
        <defs>
          <linearGradient id="u14-wall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#DCFCE7" />
            <stop offset="70%" stopColor="#BBF7D0" />
            <stop offset="100%" stopColor="#86EFAC" />
          </linearGradient>
          <filter id="u14-shadow" x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#14532D" floodOpacity="0.22" />
          </filter>
        </defs>
        <rect width="400" height="300" fill="url(#u14-wall)" />
        <rect x="0" y="218" width="400" height="82" fill="#FDE68A" />
        {/* Window Top-Left */}
        <rect x="34" y="34" width="96" height="86" rx="12" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="6" />
        <circle cx="100" cy="62" r="14" fill="#FDE047" />
        <line x1="82" y1="34" x2="82" y2="120" stroke="#FFFFFF" strokeWidth="5" />
        <line x1="34" y1="77" x2="130" y2="77" stroke="#FFFFFF" strokeWidth="5" />
        {/* TV Console Center */}
        <g filter="url(#u14-shadow)">
          <rect x="164" y="64" width="136" height="90" rx="14" fill="#1E293B" />
          <rect x="174" y="74" width="116" height="70" rx="8" fill="#38BDF8" />
          <polygon points="222,94 248,109 222,124" fill="#FFFFFF" />
          <rect x="180" y="162" width="104" height="58" rx="10" fill="#D97706" />
        </g>
        {/* Colorful Book Stack Right */}
        <g filter="url(#u14-shadow)">
          <rect x="318" y="138" width="54" height="86" rx="10" fill="#FFFFFF" stroke="#16A34A" strokeWidth="3" />
          <rect x="326" y="150" width="38" height="16" rx="4" fill="#EF4444" />
          <rect x="326" y="172" width="38" height="16" rx="4" fill="#3B82F6" />
          <rect x="326" y="194" width="38" height="16" rx="4" fill="#F59E0B" />
        </g>
        {/* Sparkling Clean Floor Broom & Bubbles Left */}
        <g filter="url(#u14-shadow)">
          <line x1="74" y1="150" x2="108" y2="254" stroke="#92400E" strokeWidth="8" strokeLinecap="round" />
          <path d="M90 248 L130 236 L142 268 L98 280 Z" fill="#F59E0B" />
          <circle cx="52" cy="240" r="14" fill="#FFFFFF" opacity="0.8" />
          <circle cx="72" cy="264" r="9" fill="#BAE6FD" opacity="0.9" />
        </g>
      </svg>
    );
  }

  if (unitId === 'unit-15') {
    // Unit 15: My family's weekends — Cinema ticket, swimming pool & sunny park weekend fun
    return (
      <svg
        viewBox="0 0 400 300"
        preserveAspectRatio="xMidYMid slice"
        className={`w-full h-full block ${className}`}
        role="img"
        aria-label="Minh họa chủ đề Unit 15: Cuối tuần của gia đình"
      >
        <defs>
          <linearGradient id="u15-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#6D28D9" />
            <stop offset="55%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#38BDF8" />
          </linearGradient>
          <filter id="u15-shadow" x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#1E1B4B" floodOpacity="0.3" />
          </filter>
        </defs>
        <rect width="400" height="300" fill="url(#u15-bg)" />
        {/* Swimming Pool Bottom */}
        <rect x="28" y="182" width="344" height="92" rx="24" fill="#0EA5E9" stroke="#E0F2FE" strokeWidth="6" />
        <path d="M52 214 Q100 202 148 214 T244 214 T348 214" fill="none" stroke="#BAE6FD" strokeWidth="4" strokeLinecap="round" />
        <path d="M52 246 Q100 234 148 246 T244 246 T348 246" fill="none" stroke="#E0F2FE" strokeWidth="4" strokeLinecap="round" />
        {/* Float Ring */}
        <circle cx="292" cy="226" r="24" fill="none" stroke="#FB7185" strokeWidth="11" />
        <circle cx="292" cy="226" r="24" fill="none" stroke="#FFFFFF" strokeWidth="11" strokeDasharray="16 20" />
        {/* Cinema Clapperboard Left */}
        <g filter="url(#u15-shadow)">
          <rect x="40" y="46" width="138" height="108" rx="16" fill="#1E293B" stroke="#FDE047" strokeWidth="3" />
          <rect x="40" y="46" width="138" height="28" rx="8" fill="#F59E0B" />
          <polygon points="94,94 128,112 94,130" fill="#FDE047" />
        </g>
        {/* Tennis Racket & Bakery Croissant Right */}
        <g filter="url(#u15-shadow)">
          <rect x="220" y="46" width="140" height="108" rx="16" fill="#FFFFFF" />
          <ellipse cx="268" cy="92" rx="22" ry="28" fill="#FEF08A" stroke="#16A34A" strokeWidth="6" />
          <line x1="268" y1="120" x2="268" y2="142" stroke="#15803D" strokeWidth="7" strokeLinecap="round" />
          <circle cx="326" cy="96" r="18" fill="#A3E635" stroke="#4D7C0F" strokeWidth="3" />
          <path d="M312 86 Q326 96 312 106" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
          <path d="M340 86 Q326 96 340 106" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
        </g>
      </svg>
    );
  }

  if (unitId === 'unit-16') {
    // Unit 16: Weather — Split sky showcasing sunny, cloudy, rainy & rainbow weather
    return (
      <svg
        viewBox="0 0 400 300"
        preserveAspectRatio="xMidYMid slice"
        className={`w-full h-full block ${className}`}
        role="img"
        aria-label="Minh họa chủ đề Unit 16: Thời tiết"
      >
        <defs>
          <linearGradient id="u16-sky" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0284C7" />
            <stop offset="50%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#BAE6FD" />
          </linearGradient>
          <filter id="u16-shadow" x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#0C4A6E" floodOpacity="0.24" />
          </filter>
        </defs>
        <rect width="400" height="300" fill="url(#u16-sky)" />
        {/* Rainbow Arc */}
        <path d="M36 252 A164 164 0 0 1 364 252" fill="none" stroke="#EF4444" strokeWidth="14" opacity="0.85" />
        <path d="M50 252 A150 150 0 0 1 350 252" fill="none" stroke="#F59E0B" strokeWidth="14" opacity="0.85" />
        <path d="M64 252 A136 136 0 0 1 336 252" fill="none" stroke="#FACC15" strokeWidth="14" opacity="0.85" />
        <path d="M78 252 A122 122 0 0 1 322 252" fill="none" stroke="#22C55E" strokeWidth="14" opacity="0.85" />
        <path d="M92 252 A108 108 0 0 1 308 252" fill="none" stroke="#3B82F6" strokeWidth="14" opacity="0.85" />
        {/* Bright Sun Left */}
        <g filter="url(#u16-shadow)">
          <circle cx="96" cy="86" r="34" fill="#FDE047" stroke="#F59E0B" strokeWidth="4" />
        </g>
        {/* Rain Cloud Right */}
        <g filter="url(#u16-shadow)">
          <circle cx="268" cy="118" r="28" fill="#FFFFFF" />
          <circle cx="304" cy="108" r="34" fill="#FFFFFF" />
          <circle cx="338" cy="122" r="24" fill="#FFFFFF" />
          <rect x="266" y="120" width="76" height="26" rx="12" fill="#FFFFFF" />
        </g>
        {/* Raindrops */}
        {[264, 290, 316, 340].map((x, idx) => (
          <path
            key={x}
            d={`M${x} ${164 + (idx % 2) * 14} C${x - 7} ${178 + (idx % 2) * 14} ${x + 7} ${178 + (idx % 2) * 14} ${x} ${164 + (idx % 2) * 14} Z`}
            fill="#E0F2FE"
            stroke="#0369A1"
            strokeWidth="2"
          />
        ))}
        {/* Wind Swirls Center */}
        <path d="M120 198 H222 C238 198 238 176 222 176" fill="none" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" />
        <path d="M142 224 H246 C260 224 260 244 246 244" fill="none" stroke="#E0F2FE" strokeWidth="6" strokeLinecap="round" />
        {/* Green Meadow */}
        <path d="M0 248 Q200 226 400 248 L400 300 L0 300 Z" fill="#22C55E" />
      </svg>
    );
  }

  if (unitId === 'unit-17') {
    // Unit 17: In the city — City skyline, zebra crosswalk & directional traffic signs
    return (
      <svg
        viewBox="0 0 400 300"
        preserveAspectRatio="xMidYMid slice"
        className={`w-full h-full block ${className}`}
        role="img"
        aria-label="Minh họa chủ đề Unit 17: Trong thành phố và biển báo chỉ đường"
      >
        <defs>
          <linearGradient id="u17-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0D9488" />
            <stop offset="65%" stopColor="#5EEAD4" />
            <stop offset="100%" stopColor="#CCFBF1" />
          </linearGradient>
          <filter id="u17-shadow" x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#0F172A" floodOpacity="0.28" />
          </filter>
        </defs>
        <rect width="400" height="300" fill="url(#u17-sky)" />
        {/* City Buildings Silhouette */}
        <rect x="24" y="68" width="66" height="136" rx="8" fill="#1E3A8A" />
        <rect x="104" y="42" width="76" height="162" rx="8" fill="#0F766E" />
        <rect x="294" y="54" width="82" height="150" rx="8" fill="#2563EB" />
        {[82, 112, 142].map((y) => (
          <g key={y}>
            <rect x="38" y={y} width="14" height="16" rx="2" fill="#FDE047" />
            <rect x="62" y={y} width="14" height="16" rx="2" fill="#BAE6FD" />
            <rect x="120" y={y - 14} width="16" height="18" rx="2" fill="#FEF08A" />
            <rect x="148" y={y - 14} width="16" height="18" rx="2" fill="#FFFFFF" />
            <rect x="312" y={y - 6} width="16" height="18" rx="2" fill="#FDE047" />
            <rect x="342" y={y - 6} width="16" height="18" rx="2" fill="#BAE6FD" />
          </g>
        ))}
        {/* City Road & Crosswalk */}
        <rect x="0" y="198" width="400" height="102" fill="#334155" />
        {[40, 108, 176, 244, 312].map((x) => (
          <rect key={x} x={x} y="232" width="44" height="18" rx="4" fill="#FFFFFF" />
        ))}
        {/* Center Traffic Signpost (Turn Right / Left / Stop) */}
        <g filter="url(#u17-shadow)">
          <rect x="226" y="72" width="12" height="148" rx="5" fill="#94A3B8" />
          {/* Blue Directional Arrow Board */}
          <path d="M168 82 H276 L296 102 L276 122 H168 Z" fill="#0284C7" stroke="#FFFFFF" strokeWidth="3" />
          <path d="M204 102 H256 M244 92 L256 102 L244 112" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          {/* Red Stop Octagon */}
          <circle cx="116" cy="146" r="32" fill="#EF4444" stroke="#FFFFFF" strokeWidth="4" />
          <rect x="96" y="140" width="40" height="12" rx="4" fill="#FFFFFF" />
        </g>
      </svg>
    );
  }

  if (unitId === 'unit-18') {
    // Unit 18: At the shopping centre — Colorful mall shops, shopping bags & price tags
    return (
      <svg
        viewBox="0 0 400 300"
        preserveAspectRatio="xMidYMid slice"
        className={`w-full h-full block ${className}`}
        role="img"
        aria-label="Minh họa chủ đề Unit 18: Tại trung tâm mua sắm"
      >
        <defs>
          <linearGradient id="u18-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FB7185" />
            <stop offset="55%" stopColor="#F43F5E" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
          <filter id="u18-shadow" x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#881337" floodOpacity="0.28" />
          </filter>
        </defs>
        <rect width="400" height="300" fill="url(#u18-bg)" />
        {/* Mall Floor */}
        <rect x="0" y="218" width="400" height="82" fill="#FFF1F2" />
        {/* Storefront with Striped Awning */}
        <g filter="url(#u18-shadow)">
          <rect x="52" y="54" width="296" height="174" rx="18" fill="#FFFFFF" />
          <rect x="52" y="54" width="296" height="44" rx="12" fill="#E11D48" />
          {[76, 128, 180, 232, 284].map((x) => (
            <rect key={x} x={x} y="54" width="26" height="44" fill="#FFFFFF" opacity="0.9" />
          ))}
          {/* Shop Windows */}
          <rect x="74" y="114" width="76" height="92" rx="10" fill="#BAE6FD" stroke="#0284C7" strokeWidth="3" />
          <rect x="250" y="114" width="76" height="92" rx="10" fill="#FDE68A" stroke="#D97706" strokeWidth="3" />
          {/* Center Shopping Bag */}
          <rect x="166" y="130" width="68" height="80" rx="12" fill="#8B5CF6" />
          <path d="M182 132 C182 106 218 106 218 132" fill="none" stroke="#FDE047" strokeWidth="6" strokeLinecap="round" />
          <polygon points="200,152 205,163 217,164 208,172 211,184 200,178 189,184 192,172 183,164 195,163" fill="#FDE047" />
        </g>
        {/* Golden Price Tag */}
        <g filter="url(#u18-shadow)" transform="rotate(-12 316 170)">
          <rect x="276" y="152" width="78" height="42" rx="10" fill="#10B981" stroke="#FFFFFF" strokeWidth="3" />
          <circle cx="290" cy="173" r="4" fill="#FFFFFF" />
          <rect x="302" y="167" width="40" height="12" rx="4" fill="#FEF08A" />
        </g>
      </svg>
    );
  }

  if (unitId === 'unit-19') {
    // Unit 19: The animal world — Sunny safari with friendly lion, giraffe & colorful peacock feathers
    return (
      <svg
        viewBox="0 0 400 300"
        preserveAspectRatio="xMidYMid slice"
        className={`w-full h-full block ${className}`}
        role="img"
        aria-label="Minh họa chủ đề Unit 19: Thế giới động vật"
      >
        <defs>
          <linearGradient id="u19-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F59E0B" />
            <stop offset="55%" stopColor="#FDE68A" />
            <stop offset="100%" stopColor="#FEF3C7" />
          </linearGradient>
          <linearGradient id="u19-grass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#84CC16" />
            <stop offset="100%" stopColor="#15803D" />
          </linearGradient>
          <filter id="u19-shadow" x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#78350F" floodOpacity="0.28" />
          </filter>
        </defs>
        <rect width="400" height="300" fill="url(#u19-sky)" />
        <circle cx="332" cy="56" r="28" fill="#FEF08A" />
        <path d="M0 190 Q200 162 400 190 L400 300 L0 300 Z" fill="url(#u19-grass)" />
        {/* Giraffe Neck & Head Left */}
        <g filter="url(#u19-shadow)">
          <rect x="64" y="102" width="28" height="132" rx="12" fill="#FACC15" />
          <ellipse cx="78" cy="96" rx="24" ry="18" fill="#FACC15" />
          <circle cx="72" cy="94" r="3.5" fill="#1E293B" />
          <circle cx="88" cy="94" r="3.5" fill="#1E293B" />
          <circle cx="76" cy="138" r="6" fill="#B45309" />
          <circle cx="82" cy="166" r="7" fill="#B45309" />
          <circle cx="72" cy="196" r="6" fill="#B45309" />
        </g>
        {/* Friendly Lion Center */}
        <g filter="url(#u19-shadow)">
          <circle cx="204" cy="166" r="56" fill="#D97706" />
          <circle cx="204" cy="166" r="40" fill="#FDE047" />
          <circle cx="174" cy="134" r="12" fill="#F59E0B" />
          <circle cx="234" cy="134" r="12" fill="#F59E0B" />
          <circle cx="190" cy="160" r="5" fill="#1E293B" />
          <circle cx="218" cy="160" r="5" fill="#1E293B" />
          <polygon points="196,172 212,172 204,182" fill="#92400E" />
          <path d="M194 188 Q204 196 214 188" fill="none" stroke="#92400E" strokeWidth="3.5" strokeLinecap="round" />
        </g>
        {/* Peacock Fan Right */}
        <g filter="url(#u19-shadow)">
          {[-40, -20, 0, 20, 40].map((deg) => (
            <g key={deg} transform={`rotate(${deg} 326 218)`}>
              <ellipse cx="326" cy="164" rx="12" ry="40" fill="#0D9488" />
              <circle cx="326" cy="144" r="7" fill="#38BDF8" />
              <circle cx="326" cy="144" r="3.5" fill="#FDE047" />
            </g>
          ))}
          <ellipse cx="326" cy="214" rx="18" ry="26" fill="#2563EB" />
          <circle cx="326" cy="186" r="12" fill="#1D4ED8" />
          <polygon points="334,184 346,188 334,192" fill="#F59E0B" />
        </g>
      </svg>
    );
  }

  if (unitId === 'unit-20') {
    // Unit 20: At summer camp — Starry twilight campsite with glowing campfire, tent & pines
    return (
      <svg
        viewBox="0 0 400 300"
        preserveAspectRatio="xMidYMid slice"
        className={`w-full h-full block ${className}`}
        role="img"
        aria-label="Minh họa chủ đề Unit 20: Tại trại hè"
      >
        <defs>
          <linearGradient id="u20-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1E3A8A" />
            <stop offset="55%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#7DD3FC" />
          </linearGradient>
          <linearGradient id="u20-ground" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#22C55E" />
            <stop offset="100%" stopColor="#15803D" />
          </linearGradient>
          <filter id="u20-shadow" x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#0F172A" floodOpacity="0.34" />
          </filter>
        </defs>
        <rect width="400" height="300" fill="url(#u20-sky)" />
        {/* Crescent Moon & Twinkling Stars */}
        <circle cx="332" cy="54" r="22" fill="#FEF08A" />
        <circle cx="342" cy="48" r="19" fill="#1E3A8A" />
        <circle cx="64" cy="44" r="3.5" fill="#FEF08A" />
        <circle cx="144" cy="36" r="4" fill="#FFFFFF" />
        <circle cx="226" cy="52" r="3.5" fill="#FEF08A" />
        <circle cx="282" cy="32" r="3" fill="#BAE6FD" />
        {/* Pine Trees */}
        {[46, 354].map((x) => (
          <g key={x}>
            <polygon points={`${x},72 ${x - 32},144 ${x + 32},144`} fill="#166534" />
            <polygon points={`${x},108 ${x - 38},188 ${x + 38},188`} fill="#15803D" />
          </g>
        ))}
        {/* Meadow */}
        <path d="M0 198 Q200 176 400 198 L400 300 L0 300 Z" fill="url(#u20-ground)" />
        {/* Bright Camping Tent Left */}
        <g filter="url(#u20-shadow)">
          <polygon points="74,236 146,118 218,236" fill="#F97316" stroke="#FFFFFF" strokeWidth="3" strokeLinejoin="round" />
          <polygon points="122,236 146,166 170,236" fill="#FEF08A" />
          <line x1="146" y1="118" x2="146" y2="96" stroke="#FFFFFF" strokeWidth="3" />
          <polygon points="146,96 170,104 146,112" fill="#38BDF8" />
        </g>
        {/* Glowing Campfire Right */}
        <g filter="url(#u20-shadow)">
          <circle cx="282" cy="210" r="46" fill="#FDE047" opacity="0.25" />
          <rect x="250" y="232" width="64" height="14" rx="6" fill="#92400E" transform="rotate(-10 282 239)" />
          <rect x="250" y="232" width="64" height="14" rx="6" fill="#78350F" transform="rotate(10 282 239)" />
          <path d="M282 162 C310 192 308 228 282 234 C256 228 254 192 282 162 Z" fill="#F97316" />
          <path d="M282 184 C298 202 296 226 282 232 C268 226 266 202 282 184 Z" fill="#FDE047" />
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
