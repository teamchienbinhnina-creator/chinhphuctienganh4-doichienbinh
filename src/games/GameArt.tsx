import React from 'react';
import type { BossId, MiniGameId } from '../types/curriculum';
import { BOSS_ARENA_IMAGES, BOSS_PORTRAIT_FOCUS, MINI_GAME_IMAGES } from '../data/assets';
import { SmartLazyImage } from '../components/SmartLazyImage';

export type BossVisualState = 'idle' | 'hit' | 'attack' | 'defeated';

const BOSS_ALT_VI: Record<BossId, string> = {
  'word-monster': 'Chân dung 3D Quái Vật Từ Vựng',
  'clock-robot': 'Chân dung 3D Robot Đồng Hồ',
  'sentence-dragon': 'Chân dung 3D Rồng Sắp Xếp Câu',
  'grammar-giant': 'Chân dung 3D Người Khổng Lồ Ngữ Pháp',
  'reading-wizard': 'Chân dung 3D Phù Thủy Đọc Hiểu',
  'final-boss': 'Chân dung 3D Đại Thủ Lĩnh Đảo Bay',
};

const ARENA_ALT_VI: Record<BossId, string> = {
  'word-monster': 'Đấu trường 3D Khu Rừng Chữ Cái',
  'clock-robot': 'Đấu trường 3D Xưởng Cơ Khí Thời Gian',
  'sentence-dragon': 'Đấu trường 3D Đỉnh Núi Mây Lửa',
  'grammar-giant': 'Đấu trường 3D Pháo Đài Quy Tắc',
  'reading-wizard': 'Đấu trường 3D Thư Viện Phép Thuật',
  'final-boss': 'Đấu trường 3D Đỉnh Cao Đảo Tri Thức',
};

interface BossSpriteProps {
  bossId: BossId;
  state?: BossVisualState;
  size?: number;
  animated?: boolean;
  className?: string;
}

const BossSvgFallback: React.FC<{ bossId: BossId; state: BossVisualState }> = ({ bossId, state }) => (
  <svg viewBox="0 0 160 160" className="w-full h-full drop-shadow-md" aria-hidden="true">
    <defs>
      <radialGradient id={`boss-glow-${bossId}`} cx="50%" cy="45%" r="50%">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.6" />
        <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
      </radialGradient>
    </defs>

    <ellipse cx="80" cy="144" rx="44" ry="10" fill="#0F172A" opacity="0.16" />

    {bossId === 'word-monster' && (
      <g>
        <rect x="34" y="38" width="92" height="92" rx="34" fill="#10B981" stroke="#065F46" strokeWidth="4" />
        <ellipse cx="64" cy="60" rx="22" ry="14" fill="url(#boss-glow-word-monster)" />
        <path d="M58 38 L46 18" stroke="#065F46" strokeWidth="4" strokeLinecap="round" />
        <circle cx="44" cy="16" r="10" fill="#FBBF24" stroke="#B45309" strokeWidth="3" />
        <text x="44" y="20" textAnchor="middle" fontSize="11" fontWeight="900" fill="#78350F">A</text>
        <path d="M102 38 L114 18" stroke="#065F46" strokeWidth="4" strokeLinecap="round" />
        <circle cx="116" cy="16" r="10" fill="#38BDF8" stroke="#0369A1" strokeWidth="3" />
        <text x="116" y="20" textAnchor="middle" fontSize="11" fontWeight="900" fill="#0C4A6E">Z</text>
        <circle cx="62" cy="70" r="12" fill="#FFFFFF" stroke="#065F46" strokeWidth="3" />
        <circle cx="98" cy="70" r="12" fill="#FFFFFF" stroke="#065F46" strokeWidth="3" />
        <circle cx="64" cy="70" r="5" fill="#0F172A" />
        <circle cx="96" cy="70" r="5" fill="#0F172A" />
      </g>
    )}

    {bossId === 'clock-robot' && (
      <g>
        <line x1="80" y1="12" x2="80" y2="28" stroke="#0369A1" strokeWidth="5" strokeLinecap="round" />
        <circle cx="80" cy="12" r="7" fill="#FBBF24" stroke="#B45309" strokeWidth="3" />
        <rect x="30" y="28" width="100" height="98" rx="24" fill="#38BDF8" stroke="#0369A1" strokeWidth="4" />
        <circle cx="80" cy="78" r="34" fill="#FFFFFF" stroke="#0284C7" strokeWidth="4" />
        <line x1="80" y1="78" x2="80" y2="54" stroke="#0284C7" strokeWidth="4" strokeLinecap="round" />
        <line x1="80" y1="78" x2="99" y2="78" stroke="#F97316" strokeWidth="4" strokeLinecap="round" />
      </g>
    )}

    {bossId === 'sentence-dragon' && (
      <g>
        <path d="M38 78 C10 56, 12 96, 36 104 Z" fill="#FDE047" stroke="#C2410C" strokeWidth="3.5" />
        <path d="M122 78 C150 56, 148 96, 124 104 Z" fill="#FDE047" stroke="#C2410C" strokeWidth="3.5" />
        <ellipse cx="80" cy="84" rx="46" ry="48" fill="#FB923C" stroke="#C2410C" strokeWidth="4" />
        <ellipse cx="80" cy="102" rx="28" ry="24" fill="#FEF3C7" />
        <circle cx="62" cy="68" r="11" fill="#FFFFFF" stroke="#9A3412" strokeWidth="3" />
        <circle cx="98" cy="68" r="11" fill="#FFFFFF" stroke="#9A3412" strokeWidth="3" />
        <circle cx="64" cy="68" r="5" fill="#0F172A" />
        <circle cx="96" cy="68" r="5" fill="#0F172A" />
      </g>
    )}

    {bossId === 'grammar-giant' && (
      <g>
        <rect x="36" y="34" width="88" height="96" rx="26" fill="#8B5CF6" stroke="#4C1D95" strokeWidth="4" />
        <path d="M52 34 L62 16 L80 28 L98 16 L108 34 Z" fill="#FBBF24" stroke="#B45309" strokeWidth="3" />
        <rect x="48" y="54" width="26" height="20" rx="8" fill="#FFFFFF" stroke="#4C1D95" strokeWidth="3" />
        <rect x="86" y="54" width="26" height="20" rx="8" fill="#FFFFFF" stroke="#4C1D95" strokeWidth="3" />
        <circle cx="62" cy="64" r="5" fill="#1E1B4B" />
        <circle cx="98" cy="64" r="5" fill="#1E1B4B" />
      </g>
    )}

    {bossId === 'reading-wizard' && (
      <g>
        <path d="M34 62 L80 10 L126 62 Z" fill="#EC4899" stroke="#9D174D" strokeWidth="4" strokeLinejoin="round" />
        <ellipse cx="80" cy="62" rx="54" ry="12" fill="#DB2777" stroke="#9D174D" strokeWidth="4" />
        <circle cx="80" cy="92" r="34" fill="#FDE68A" stroke="#9D174D" strokeWidth="3.5" />
        <path d="M48 96 Q80 144 112 96 Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="3" />
      </g>
    )}

    {bossId === 'final-boss' && (
      <g>
        <path d="M44 42 L54 14 L72 30 L80 10 L88 30 L106 14 L116 42 Z" fill="#FDE047" stroke="#B45309" strokeWidth="3.5" strokeLinejoin="round" />
        <rect x="34" y="40" width="92" height="92" rx="30" fill="#F59E0B" stroke="#92400E" strokeWidth="4" />
        <rect x="46" y="54" width="68" height="32" rx="14" fill="#1E293B" />
        <circle cx="64" cy="70" r="7" fill={state === 'hit' ? '#F87171' : '#38BDF8'} />
        <circle cx="96" cy="70" r="7" fill={state === 'hit' ? '#F87171' : '#38BDF8'} />
      </g>
    )}
  </svg>
);

/**
 * High-fidelity 3D Pixar-style Boss Avatar portrait medallion
 * with reactive battle-state motion (idle / hit / attack / defeated) and resilient SVG fallback.
 */
export const BossSprite: React.FC<BossSpriteProps> = ({
  bossId,
  state = 'idle',
  size = 148,
  animated = true,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = React.useState(false);
  const src = BOSS_ARENA_IMAGES[bossId];
  const focus = BOSS_PORTRAIT_FOCUS[bossId];

  React.useEffect(() => {
    setImgFailed(false);
  }, [bossId]);

  const animClass =
    state === 'hit'
      ? 'animate-boss-hit'
      : state === 'attack'
        ? 'scale-105'
        : state === 'defeated'
          ? 'opacity-75 grayscale-[45%]'
          : animated
            ? 'animate-boss-float'
            : '';

  return (
    <div
      style={{
        width: size,
        height: size,
        borderColor: state === 'hit' ? '#F97316' : state === 'attack' ? '#EF4444' : focus.accent,
      }}
      className={`relative inline-flex items-center justify-center rounded-2xl overflow-hidden border-[3px] bg-slate-900 shadow-md shrink-0 select-none transition-transform duration-200 ${animClass} ${className}`}
    >
      {!imgFailed && src ? (
        <SmartLazyImage
          src={src}
          alt={BOSS_ALT_VI[bossId]}
          priority="low"
          rootMargin="220px 0px"
          placeholderTone="dark"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover select-none"
          imgStyle={{
            objectPosition: focus.objectPosition,
            transform: `scale(${focus.scale})`,
            transformOrigin: focus.objectPosition,
          }}
        />
      ) : (
        <div className="w-full h-full p-1 bg-white">
          <BossSvgFallback bossId={bossId} state={state} />
        </div>
      )}

      {/* Subtle inner rim gloss */}
      <div
        className="pointer-events-none absolute inset-0 rounded-[13px] ring-1 ring-inset ring-white/40"
        aria-hidden="true"
      />

      {/* Hit / Attack flash overlay */}
      {state === 'hit' && (
        <>
          <div
            className="pointer-events-none absolute inset-0 bg-amber-400/30"
            aria-hidden="true"
          />
          <svg
            viewBox="0 0 48 48"
            className="pointer-events-none absolute -top-1 -right-1 w-8 h-8 drop-shadow"
            aria-hidden="true"
          >
            <polygon
              points="24,4 29,16 42,16 32,24 36,37 24,29 12,37 16,24 6,16 19,16"
              fill="#FDE047"
              stroke="#EA580C"
              strokeWidth="2.5"
            />
          </svg>
        </>
      )}

      {state === 'attack' && (
        <div
          className="pointer-events-none absolute inset-0 bg-rose-500/20 ring-2 ring-inset ring-rose-400"
          aria-hidden="true"
        />
      )}
    </div>
  );
};

interface BossArenaArtProps {
  bossId: BossId;
  className?: string;
}

/**
 * Full-bleed 3D Pixar-style Arena artwork for each of the 6 Boss Arenas,
 * with a clean gradient fallback if an image fails to load.
 */
export const BossArenaArt: React.FC<BossArenaArtProps> = ({ bossId, className = '' }) => {
  const [imgFailed, setImgFailed] = React.useState(false);
  const src = BOSS_ARENA_IMAGES[bossId];
  const focus = BOSS_PORTRAIT_FOCUS[bossId];

  React.useEffect(() => {
    setImgFailed(false);
  }, [bossId]);

  if (imgFailed || !src) {
    return (
      <div
        className={`w-full h-full ${className}`}
        style={{
          background: `radial-gradient(circle at 50% 35%, ${focus.accent}88, #0F172A 85%)`,
        }}
        role="img"
        aria-label={ARENA_ALT_VI[bossId]}
      />
    );
  }

  return (
    <SmartLazyImage
      src={src}
      alt={ARENA_ALT_VI[bossId]}
      priority="low"
      rootMargin="220px 0px"
      placeholderTone="dark"
      onError={() => setImgFailed(true)}
      className={`w-full h-full object-cover select-none ${className}`}
      imgStyle={{ objectPosition: focus.arenaObjectPosition }}
    />
  );
};

const MINI_GAME_ALT_VI: Record<MiniGameId, string> = {
  'rabbit-harvest': 'Thỏ Con Thu Hoạch Cà Rốt 3D',
  'english-racing': 'Đường Đua Siêu Tốc 3D',
  'treasure-hunt': 'Săn Kho Báu Đảo Bay 3D',
  'space-adventure': 'Phi Thuyền Vượt Ngân Hà 3D',
  'word-puzzle': 'Giải Mã Ô Chữ Tiếng Anh 3D',
  'golden-bell': 'Rung Chuông Vàng 3D',
  'memory-cards': 'Lật Thẻ Ghi Nhớ Từ Vựng 3D',
  'balloon-pop': 'Bắn Bóng Bay Đáp Án 3D',
};

interface MiniGameIconArtProps {
  gameId: MiniGameId;
  size?: number;
  fill?: boolean;
  className?: string;
}

const MemoryCards3DScene: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 400 300"
    preserveAspectRatio="xMidYMid slice"
    className={`w-full h-full select-none ${className}`}
    role="img"
    aria-label="Lật Thẻ Ghi Nhớ Từ Vựng 3D"
  >
    <defs>
      <linearGradient id="mc-sky" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#1D4ED8" />
        <stop offset="48%" stopColor="#6D28D9" />
        <stop offset="100%" stopColor="#DB2777" />
      </linearGradient>
      <radialGradient id="mc-aura" cx="50%" cy="54%" r="48%">
        <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.65" />
        <stop offset="50%" stopColor="#38BDF8" stopOpacity="0.28" />
        <stop offset="100%" stopColor="#1E1B4B" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="mc-gold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FEF9C3" />
        <stop offset="45%" stopColor="#FBBF24" />
        <stop offset="100%" stopColor="#B45309" />
      </linearGradient>
      <linearGradient id="mc-card-white" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="70%" stopColor="#F8FAFC" />
        <stop offset="100%" stopColor="#E2E8F0" />
      </linearGradient>
      <linearGradient id="mc-card-magenta" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#F472B6" />
        <stop offset="45%" stopColor="#DB2777" />
        <stop offset="100%" stopColor="#831843" />
      </linearGradient>
      <linearGradient id="mc-card-royal" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#38BDF8" />
        <stop offset="50%" stopColor="#2563EB" />
        <stop offset="100%" stopColor="#1E3A8A" />
      </linearGradient>
      <filter id="mc-shadow" x="-20%" y="-20%" width="140%" height="145%">
        <feDropShadow dx="0" dy="14" stdDeviation="10" floodColor="#0F172A" floodOpacity="0.42" />
      </filter>
    </defs>

    {/* Radiant Starlight Sky Backdrop */}
    <rect width="400" height="300" fill="url(#mc-sky)" />
    <rect width="400" height="300" fill="url(#mc-aura)" />

    {/* Soft Sunlit 3D Cloud Banks */}
    <g opacity="0.28" fill="#FFFFFF">
      <ellipse cx="62" cy="54" rx="54" ry="20" />
      <ellipse cx="96" cy="46" rx="34" ry="17" />
      <ellipse cx="338" cy="64" rx="58" ry="20" />
      <ellipse cx="305" cy="54" rx="34" ry="16" />
      <ellipse cx="70" cy="264" rx="76" ry="28" />
      <ellipse cx="338" cy="272" rx="84" ry="30" />
    </g>

    {/* Glowing Floating Magic Stage Ring */}
    <ellipse cx="200" cy="248" rx="122" ry="22" fill="#0F172A" opacity="0.25" />
    <ellipse
      cx="200"
      cy="242"
      rx="108"
      ry="17"
      fill="none"
      stroke="#FDE047"
      strokeWidth="3.5"
      strokeOpacity="0.65"
    />

    {/* Back Center Royal-Blue Star Card */}
    <g transform="translate(200 132) rotate(-2)" filter="url(#mc-shadow)">
      <rect x="-54" y="-76" width="108" height="148" rx="18" fill="#1E3A8A" />
      <rect
        x="-54"
        y="-80"
        width="108"
        height="148"
        rx="18"
        fill="url(#mc-card-royal)"
        stroke="url(#mc-gold)"
        strokeWidth="5"
      />
      <rect
        x="-43"
        y="-69"
        width="86"
        height="126"
        rx="12"
        fill="none"
        stroke="#FEF08A"
        strokeWidth="1.5"
        strokeOpacity="0.6"
      />
      <polygon
        points="0,-32 8,-10 31,-10 12,4 19,26 0,13 -19,26 -12,4 -31,-10 -8,-10"
        fill="url(#mc-gold)"
        stroke="#FFFFFF"
        strokeWidth="2"
      />
    </g>

    {/* Left Foreground Pearl-White Question Card */}
    <g transform="translate(132 152) rotate(-14)" filter="url(#mc-shadow)">
      {/* 3D Side Bevel */}
      <rect x="-56" y="-72" width="112" height="154" rx="20" fill="#94A3B8" />
      <rect
        x="-56"
        y="-78"
        width="112"
        height="154"
        rx="20"
        fill="url(#mc-card-white)"
        stroke="url(#mc-gold)"
        strokeWidth="5.5"
      />
      {/* Specular Gloss Highlight */}
      <path d="M-48 -70 L40 -70 L-48 28 Z" fill="#FFFFFF" opacity="0.55" />
      {/* Inner Ornate Border */}
      <rect
        x="-44"
        y="-66"
        width="88"
        height="130"
        rx="13"
        fill="none"
        stroke="#F59E0B"
        strokeWidth="2"
        strokeOpacity="0.55"
      />
      {/* Glowing Ruby Question Emblem */}
      <circle cx="0" cy="-2" r="32" fill="#FCE7F3" stroke="#F472B6" strokeWidth="2.5" />
      <text
        x="0"
        y="14"
        textAnchor="middle"
        fontSize="48"
        fontWeight="900"
        fontFamily="Baloo 2, sans-serif"
        fill="#BE185D"
      >
        ?
      </text>
      <circle cx="-32" cy="-54" r="4" fill="#FBBF24" />
      <circle cx="32" cy="52" r="4" fill="#FBBF24" />
    </g>

    {/* Right Foreground Glossy Royal-Magenta Star Match Card */}
    <g transform="translate(264 156) rotate(13)" filter="url(#mc-shadow)">
      {/* 3D Side Bevel */}
      <rect x="-56" y="-72" width="112" height="154" rx="20" fill="#500724" />
      <rect
        x="-56"
        y="-78"
        width="112"
        height="154"
        rx="20"
        fill="url(#mc-card-magenta)"
        stroke="url(#mc-gold)"
        strokeWidth="5.5"
      />
      {/* Specular Gloss Highlight */}
      <path d="M-48 -70 L42 -70 L-48 24 Z" fill="#FFFFFF" opacity="0.22" />
      <rect
        x="-44"
        y="-66"
        width="88"
        height="130"
        rx="13"
        fill="none"
        stroke="#FEF08A"
        strokeWidth="2"
        strokeOpacity="0.7"
      />
      {/* 3D Faceted Golden Star Medallion */}
      <circle cx="0" cy="-2" r="33" fill="#831843" fillOpacity="0.45" stroke="#FDE047" strokeWidth="2.5" />
      <polygon
        points="0,-29 8,-9 29,-9 12,4 18,24 0,12 -18,24 -12,4 -29,-9 -8,-9"
        fill="url(#mc-gold)"
        stroke="#FFFBEB"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="-32" cy="-54" r="4" fill="#FEF08A" />
      <circle cx="32" cy="52" r="4" fill="#FEF08A" />
    </g>

    {/* Golden Magic Match Arc & Sparkles */}
    <path
      d="M 142 66 Q 200 22 262 72"
      fill="none"
      stroke="#FEF08A"
      strokeWidth="4"
      strokeLinecap="round"
      strokeDasharray="6 8"
      opacity="0.9"
    />
    <g fill="#FEF08A">
      <polygon points="200,32 204,42 214,46 204,50 200,60 196,50 186,46 196,42" />
      <polygon points="64,132 67,139 74,142 67,145 64,152 61,145 54,142 61,139" opacity="0.9" />
      <polygon points="342,126 345,133 352,136 345,139 342,146 339,139 332,136 339,133" opacity="0.9" />
      <circle cx="96" cy="88" r="3.5" opacity="0.85" />
      <circle cx="312" cy="92" r="3.5" opacity="0.85" />
      <circle cx="200" cy="212" r="4" opacity="0.8" />
    </g>
  </svg>
);

export const MiniGameIconArt: React.FC<MiniGameIconArtProps> = ({
  gameId,
  size = 64,
  fill = false,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = React.useState(false);
  const src = MINI_GAME_IMAGES[gameId];

  React.useEffect(() => {
    setImgFailed(false);
  }, [gameId]);

  const content =
    !imgFailed && src ? (
      <SmartLazyImage
        src={src}
        alt={MINI_GAME_ALT_VI[gameId]}
        priority="low"
        rootMargin="220px 0px"
        placeholderTone="dark"
        onError={() => setImgFailed(true)}
        className={`w-full h-full object-cover object-center select-none ${className}`}
      />
    ) : (
      <MemoryCards3DScene className={className} />
    );

  if (fill) {
    return content;
  }

  return (
    <div
      style={{ width: size, height: size }}
      className="relative rounded-2xl overflow-hidden border-2 border-white shadow-md shrink-0 bg-sky-900"
    >
      {content}
    </div>
  );
};
