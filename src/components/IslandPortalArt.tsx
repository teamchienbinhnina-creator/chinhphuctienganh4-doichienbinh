import React from 'react';

export type PortalIslandVariant =
  | 'official-review'
  | 'extended-practice'
  | 'adventure-map'
  | 'interactive-lab'
  | 'mini-games'
  | 'boss-battle';

interface IslandPortalArtProps {
  variant: PortalIslandVariant;
}

/**
 * Rich sunlit 3D-shaded floating island miniature illustrations inspired by
 * fantasy storybook worlds — lightweight inline SVG for instant rendering & smooth mobile performance.
 */
export const IslandPortalArt: React.FC<IslandPortalArtProps> = ({ variant }) => {
  switch (variant) {
    case 'official-review':
      // Clock Tower & Storybook Cottage Island (inspired by English Language Island)
      return (
        <svg viewBox="0 0 420 210" className="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="sky-off" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#93C5FD" />
              <stop offset="55%" stopColor="#E0F2FE" />
              <stop offset="100%" stopColor="#FEF3C7" />
            </linearGradient>
            <linearGradient id="rock-off" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#785A46" />
              <stop offset="100%" stopColor="#3F2E22" />
            </linearGradient>
          </defs>
          <rect width="420" height="210" fill="url(#sky-off)" />
          {/* Soft sun & distant clouds */}
          <circle cx="348" cy="36" r="24" fill="#FEF08A" opacity="0.85" />
          <ellipse cx="75" cy="48" rx="46" ry="15" fill="#FFFFFF" opacity="0.85" />
          <ellipse cx="105" cy="42" rx="28" ry="12" fill="#FFFFFF" opacity="0.9" />
          <ellipse cx="325" cy="64" rx="42" ry="13" fill="#FFFFFF" opacity="0.75" />

          {/* Distant mini floating islets */}
          <g opacity="0.65">
            <polygon points="34,116 66,116 54,132 44,132" fill="#64748B" />
            <ellipse cx="50" cy="115" rx="18" ry="7" fill="#4ADE80" />
            <polygon points="354,104 388,104 376,122 366,122" fill="#64748B" />
            <ellipse cx="371" cy="103" rx="19" ry="7" fill="#4ADE80" />
          </g>

          {/* Hot air balloon in the sky */}
          <g transform="translate(222, 16)">
            <ellipse cx="18" cy="20" rx="16" ry="18" fill="#F97316" stroke="#C2410C" strokeWidth="1.5" />
            <path d="M18 2 C10 10, 10 30, 18 38 C26 30, 26 10, 18 2 Z" fill="#FDE047" />
            <rect x="13" y="42" width="10" height="7" rx="2" fill="#92400E" />
            <line x1="14" y1="36" x2="15" y2="42" stroke="#78350F" strokeWidth="1.2" />
            <line x1="22" y1="36" x2="21" y2="42" stroke="#78350F" strokeWidth="1.2" />
          </g>

          {/* Main Floating Island Base */}
          <polygon points="88,140 334,140 284,198 144,196" fill="url(#rock-off)" />
          <polygon points="116,142 225,142 204,194 148,192" fill="#9A7258" opacity="0.55" />
          {/* Lush green terrace */}
          <ellipse cx="210" cy="138" rx="132" ry="30" fill="#22C55E" />
          <ellipse cx="210" cy="133" rx="122" ry="25" fill="#4ADE80" />
          {/* Winding golden stone path */}
          <path d="M188 158 Q210 144 232 130 Q246 122 256 124" fill="none" stroke="#FDE68A" strokeWidth="11" strokeLinecap="round" />

          {/* Iconic Clock Tower (Unit 2 & English Kingdom) */}
          <g transform="translate(128, 36)">
            <rect x="10" y="34" width="42" height="72" rx="4" fill="#D97706" stroke="#92400E" strokeWidth="2" />
            <rect x="14" y="36" width="18" height="68" fill="#F59E0B" opacity="0.55" />
            <polygon points="4,36 31,4 58,36" fill="#EA580C" stroke="#9A3412" strokeWidth="2" />
            <circle cx="31" cy="54" r="13" fill="#FFFBEB" stroke="#78350F" strokeWidth="2.5" />
            <line x1="31" y1="54" x2="31" y2="45" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="31" y1="54" x2="38" y2="54" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" />
            <rect x="24" y="82" width="14" height="22" rx="7" fill="#78350F" />
          </g>

          {/* Storybook Cottage */}
          <g transform="translate(232, 66)">
            <rect x="10" y="28" width="66" height="44" rx="4" fill="#FEF3C7" stroke="#B45309" strokeWidth="2" />
            <polygon points="2,32 43,4 84,32" fill="#B45309" stroke="#78350F" strokeWidth="2" />
            <rect x="20" y="42" width="16" height="16" rx="3" fill="#38BDF8" stroke="#78350F" strokeWidth="1.8" />
            <rect x="46" y="44" width="18" height="28" rx="4" fill="#92400E" />
            <circle cx="60" cy="58" r="2" fill="#FDE047" />
          </g>

          {/* Fluffy cartoon trees */}
          <circle cx="114" cy="124" r="16" fill="#15803D" />
          <circle cx="122" cy="116" r="13" fill="#22C55E" />
          <circle cx="316" cy="120" r="17" fill="#15803D" />
          <circle cx="308" cy="112" r="13" fill="#22C55E" />
          <circle cx="198" cy="112" r="12" fill="#16A34A" />
        </svg>
      );

    case 'extended-practice':
      // Crystal Academy & Star Observatory Island (inspired by Screenshot 2 middle island)
      return (
        <svg viewBox="0 0 420 210" className="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="sky-ext" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#60A5FA" />
              <stop offset="55%" stopColor="#BAE6FD" />
              <stop offset="100%" stopColor="#EDE9FE" />
            </linearGradient>
          </defs>
          <rect width="420" height="210" fill="url(#sky-ext)" />
          <ellipse cx="90" cy="46" rx="48" ry="15" fill="#FFFFFF" opacity="0.82" />
          <ellipse cx="330" cy="54" rx="44" ry="14" fill="#FFFFFF" opacity="0.82" />

          {/* Orbiting golden magic rings */}
          <ellipse cx="210" cy="96" rx="135" ry="44" fill="none" stroke="#FDE047" strokeWidth="2.5" strokeDasharray="8 6" opacity="0.8" />
          <circle cx="96" cy="84" r="6" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="2" />
          <circle cx="328" cy="82" r="6" fill="#FBBF24" stroke="#FFFFFF" strokeWidth="2" />

          {/* Floating Island Base */}
          <polygon points="88,142 332,142 276,198 144,198" fill="#5B4A6A" />
          <polygon points="118,142 220,142 198,194 146,194" fill="#7C698F" opacity="0.55" />
          <ellipse cx="210" cy="139" rx="128" ry="29" fill="#10B981" />
          <ellipse cx="210" cy="134" rx="118" ry="24" fill="#34D399" />

          {/* Grand Blue-Domed Academy Castle */}
          <g transform="translate(132, 26)">
            {/* Left spire */}
            <rect x="8" y="54" width="28" height="58" rx="4" fill="#F8FAFC" stroke="#475569" strokeWidth="2" />
            <polygon points="4,56 22,22 40,56" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="2" />
            {/* Right spire */}
            <rect x="118" y="54" width="28" height="58" rx="4" fill="#F8FAFC" stroke="#475569" strokeWidth="2" />
            <polygon points="114,56 132,22 150,56" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="2" />
            {/* Central library hall */}
            <rect x="34" y="46" width="86" height="68" rx="6" fill="#FFFFFF" stroke="#475569" strokeWidth="2" />
            {/* Golden-ribbed crystal observatory dome */}
            <path d="M40 48 C40 8, 114 8, 114 48 Z" fill="#2563EB" stroke="#1E3A8A" strokeWidth="2" />
            <path d="M77 14 C64 26, 64 40, 64 48 M77 14 C90 26, 90 40, 90 48" fill="none" stroke="#FDE047" strokeWidth="2" />
            <circle cx="77" cy="10" r="5" fill="#FBBF24" />
            {/* Arched door & stained windows */}
            <rect x="65" y="76" width="24" height="38" rx="12" fill="#1E3A8A" />
            <rect x="44" y="64" width="12" height="18" rx="6" fill="#38BDF8" />
            <rect x="98" y="64" width="12" height="18" rx="6" fill="#38BDF8" />
          </g>
          <circle cx="114" cy="128" r="14" fill="#059669" />
          <circle cx="308" cy="128" r="14" fill="#059669" />
        </svg>
      );

    case 'adventure-map':
      // Winding Golden Path & Blue Portal Arch Island (inspired by Screenshot 2 left island)
      return (
        <svg viewBox="0 0 420 210" className="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="sky-map" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="60%" stopColor="#BAE6FD" />
              <stop offset="100%" stopColor="#DCFCE7" />
            </linearGradient>
          </defs>
          <rect width="420" height="210" fill="url(#sky-map)" />
          <ellipse cx="80" cy="44" rx="45" ry="14" fill="#FFFFFF" opacity="0.88" />
          <ellipse cx="342" cy="48" rx="48" ry="15" fill="#FFFFFF" opacity="0.88" />

          {/* Floating stepped green mountain island */}
          <polygon points="84,144 336,144 274,200 144,198" fill="#7C5338" />
          {/* Sky waterfall */}
          <rect x="132" y="140" width="16" height="58" rx="8" fill="#7DD3FC" opacity="0.85" />
          <ellipse cx="210" cy="138" rx="134" ry="30" fill="#16A34A" />
          <ellipse cx="210" cy="126" rx="112" ry="26" fill="#22C55E" />
          <ellipse cx="212" cy="102" rx="86" ry="24" fill="#4ADE80" />
          <ellipse cx="216" cy="76" rx="62" ry="19" fill="#86EFAC" />

          {/* Winding golden cobblestone path */}
          <path
            d="M174 156 C250 152, 266 130, 198 116 C140 104, 152 82, 224 72"
            fill="none"
            stroke="#FBBF24"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M174 156 C250 152, 266 130, 198 116 C140 104, 152 82, 224 72"
            fill="none"
            stroke="#FEF08A"
            strokeWidth="5"
            strokeDasharray="6 6"
            strokeLinecap="round"
          />

          {/* Glowing Magic Portal Gate at Summit */}
          <g transform="translate(220, 26)">
            <ellipse cx="22" cy="30" rx="18" ry="24" fill="#0EA5E9" stroke="#E2E8F0" strokeWidth="5" />
            <ellipse cx="22" cy="30" rx="11" ry="16" fill="#BAE6FD" />
          </g>

          {/* Pine trees & signpost */}
          <polygon points="122,124 134,92 146,124" fill="#15803D" />
          <polygon points="274,118 286,86 298,118" fill="#15803D" />
          <polygon points="154,90 164,62 174,90" fill="#166534" />
          <circle cx="212" cy="132" r="11" fill="#FDE68A" stroke="#B45309" strokeWidth="2.5" />
          <text x="212" y="136" textAnchor="middle" fontSize="10" fontWeight="900" fill="#78350F">10</text>
        </svg>
      );

    case 'interactive-lab':
      // Greenhouse Conservatory & Gear Workshop Island (inspired by Science & Tech islands in Screenshot 1)
      return (
        <svg viewBox="0 0 420 210" className="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="sky-lab" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#67E8F9" />
              <stop offset="55%" stopColor="#E0F2FE" />
              <stop offset="100%" stopColor="#FCE7F3" />
            </linearGradient>
          </defs>
          <rect width="420" height="210" fill="url(#sky-lab)" />
          <ellipse cx="76" cy="46" rx="44" ry="14" fill="#FFFFFF" opacity="0.85" />
          <ellipse cx="348" cy="52" rx="42" ry="13" fill="#FFFFFF" opacity="0.82" />

          {/* Floating Island Base */}
          <polygon points="84,142 336,142 276,198 144,196" fill="#785A46" />
          <ellipse cx="210" cy="138" rx="132" ry="29" fill="#22C55E" />
          <ellipse cx="210" cy="133" rx="120" ry="24" fill="#4ADE80" />

          {/* Glass Dome Greenhouse Lab */}
          <g transform="translate(118, 34)">
            <path d="M10 86 C10 22, 102 22, 102 86 Z" fill="#E0F2FE" fillOpacity="0.85" stroke="#0284C7" strokeWidth="3" />
            <path d="M56 38 L56 86 M32 48 L32 86 M80 48 L80 86" stroke="#38BDF8" strokeWidth="1.8" />
            <rect x="6" y="84" width="100" height="12" rx="4" fill="#94A3B8" stroke="#475569" strokeWidth="2" />
            {/* Plants inside glass */}
            <circle cx="38" cy="76" r="10" fill="#22C55E" />
            <circle cx="56" cy="72" r="12" fill="#10B981" />
            <circle cx="76" cy="76" r="9" fill="#EC4899" />
          </g>

          {/* Wooden Workshop & Spinning Golden Gear */}
          <g transform="translate(230, 62)">
            <rect x="8" y="26" width="66" height="48" rx="5" fill="#FDBA74" stroke="#9A3412" strokeWidth="2" />
            <polygon points="2,28 41,4 80,28" fill="#0EA5E9" stroke="#0369A1" strokeWidth="2" />
            <circle cx="76" cy="48" r="15" fill="#FBBF24" stroke="#B45309" strokeWidth="3" />
            <circle cx="76" cy="48" r="6" fill="#FFFBEB" />
            <rect x="24" y="44" width="22" height="30" rx="4" fill="#9A3412" />
          </g>

          {/* Waterfall stream */}
          <path d="M214 128 Q232 140 236 168" fill="none" stroke="#38BDF8" strokeWidth="12" strokeLinecap="round" opacity="0.85" />
        </svg>
      );

    case 'mini-games':
      // Sky Carnival, Balloons & Golden Bell Island
      return (
        <svg viewBox="0 0 420 210" className="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="sky-mg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FDBA74" />
              <stop offset="48%" stopColor="#FEF3C7" />
              <stop offset="100%" stopColor="#E0F2FE" />
            </linearGradient>
          </defs>
          <rect width="420" height="210" fill="url(#sky-mg)" />
          <ellipse cx="78" cy="52" rx="44" ry="14" fill="#FFFFFF" opacity="0.85" />
          <ellipse cx="340" cy="46" rx="46" ry="14" fill="#FFFFFF" opacity="0.85" />

          {/* Floating colorful answer balloons */}
          <g>
            <ellipse cx="104" cy="52" rx="14" ry="17" fill="#F43F5E" stroke="#BE123C" strokeWidth="2" />
            <line x1="104" y1="69" x2="104" y2="96" stroke="#64748B" strokeWidth="1.5" />
            <ellipse cx="322" cy="48" rx="14" ry="17" fill="#8B5CF6" stroke="#5B21B6" strokeWidth="2" />
            <line x1="322" y1="65" x2="322" y2="92" stroke="#64748B" strokeWidth="1.5" />
            <ellipse cx="294" cy="36" rx="12" ry="15" fill="#0EA5E9" stroke="#0369A1" strokeWidth="2" />
            <line x1="294" y1="51" x2="294" y2="82" stroke="#64748B" strokeWidth="1.5" />
          </g>

          {/* Island Base */}
          <polygon points="88,142 332,142 274,198 146,196" fill="#92400E" />
          <ellipse cx="210" cy="138" rx="130" ry="29" fill="#22C55E" />
          <ellipse cx="210" cy="133" rx="118" ry="24" fill="#4ADE80" />

          {/* Carnival Pavilion & Golden Bell */}
          <g transform="translate(148, 36)">
            <path d="M10 46 L62 12 L114 46 Z" fill="#F97316" stroke="#C2410C" strokeWidth="2.5" />
            <path d="M36 46 L62 12 L88 46 Z" fill="#FEF08A" />
            <rect x="20" y="46" width="10" height="54" fill="#FFFBEB" stroke="#B45309" strokeWidth="1.8" />
            <rect x="94" y="46" width="10" height="54" fill="#FFFBEB" stroke="#B45309" strokeWidth="1.8" />
            {/* Golden Bell */}
            <path d="M62 52 C50 52, 46 64, 46 78 L40 88 L84 88 L78 78 C78 64, 74 52, 62 52 Z" fill="#FBBF24" stroke="#B45309" strokeWidth="2.5" />
            <circle cx="62" cy="91" r="5" fill="#D97706" />
          </g>

          {/* Mini Race Track & Treasure Chest */}
          <rect x="104" y="114" width="38" height="22" rx="5" fill="#B45309" stroke="#78350F" strokeWidth="2" />
          <rect x="104" y="121" width="38" height="4" fill="#FDE047" />
          <rect x="278" y="118" width="42" height="14" rx="6" fill="#0EA5E9" stroke="#0369A1" strokeWidth="2" />
          <circle cx="288" cy="132" r="5" fill="#1E293B" />
          <circle cx="310" cy="132" r="5" fill="#1E293B" />
        </svg>
      );

    case 'boss-battle':
    default:
      // Sky Coliseum Arena with Golden Trophy & Twin Portals (inspired by Screenshot 2 right island)
      return (
        <svg viewBox="0 0 420 210" className="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="sky-boss" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#60A5FA" />
              <stop offset="55%" stopColor="#DBEAFE" />
              <stop offset="100%" stopColor="#FEF3C7" />
            </linearGradient>
          </defs>
          <rect width="420" height="210" fill="url(#sky-boss)" />
          <ellipse cx="76" cy="44" rx="46" ry="15" fill="#FFFFFF" opacity="0.88" />
          <ellipse cx="348" cy="48" rx="46" ry="15" fill="#FFFFFF" opacity="0.88" />

          {/* Floating Island Base */}
          <polygon points="84,142 336,142 276,200 144,198" fill="#475569" />
          <ellipse cx="210" cy="138" rx="134" ry="30" fill="#22C55E" />

          {/* Grand Stone Coliseum Wall */}
          <ellipse cx="210" cy="112" rx="112" ry="42" fill="#E2E8F0" stroke="#64748B" strokeWidth="2.5" />
          <ellipse cx="210" cy="108" rx="92" ry="32" fill="#FEF3C7" stroke="#CBD5E1" strokeWidth="2" />
          <ellipse cx="210" cy="108" rx="64" ry="22" fill="#BAE6FD" stroke="#38BDF8" strokeWidth="2" />

          {/* Royal Blue Roof Battlements */}
          <g>
            <rect x="116" y="54" width="26" height="36" rx="4" fill="#F8FAFC" stroke="#475569" strokeWidth="2" />
            <polygon points="112,56 129,34 146,56" fill="#2563EB" stroke="#1E3A8A" strokeWidth="2" />
            <rect x="278" y="54" width="26" height="36" rx="4" fill="#F8FAFC" stroke="#475569" strokeWidth="2" />
            <polygon points="274,56 291,34 308,56" fill="#2563EB" stroke="#1E3A8A" strokeWidth="2" />
            <rect x="196" y="40" width="28" height="34" rx="4" fill="#F8FAFC" stroke="#475569" strokeWidth="2" />
            <polygon points="192,42 210,20 228,42" fill="#2563EB" stroke="#1E3A8A" strokeWidth="2" />
          </g>

          {/* Shining Golden Champion Trophy in Center */}
          <g transform="translate(194, 78)">
            <path d="M6 6 H26 L23 22 C22 27, 10 27, 9 22 Z" fill="#FBBF24" stroke="#B45309" strokeWidth="2" />
            <rect x="13" y="25" width="6" height="8" fill="#D97706" />
            <rect x="8" y="32" width="16" height="5" rx="2" fill="#B45309" />
          </g>

          {/* Twin Magic Arena Portals (Blue & Orange) */}
          <ellipse cx="106" cy="134" rx="13" ry="18" fill="#0EA5E9" stroke="#BAE6FD" strokeWidth="3" />
          <ellipse cx="314" cy="134" rx="13" ry="18" fill="#F97316" stroke="#FED7AA" strokeWidth="3" />
        </svg>
      );
  }
};
