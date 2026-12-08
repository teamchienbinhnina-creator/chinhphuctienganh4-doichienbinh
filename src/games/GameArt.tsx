import React from 'react';
import type { BossId, MiniGameId } from '../types/curriculum';

export type BossVisualState = 'idle' | 'hit' | 'attack' | 'defeated';

interface BossSpriteProps {
  bossId: BossId;
  state?: BossVisualState;
  size?: number;
  className?: string;
}

/**
 * Lightweight 3D-shaded inline SVG friendly cartoon Bosses.
 * Designed for crisp rendering and 60fps performance even on low-end mobile devices.
 */
export const BossSprite: React.FC<BossSpriteProps> = ({
  bossId,
  state = 'idle',
  size = 148,
  className = '',
}) => {
  const animClass =
    state === 'hit'
      ? 'animate-boss-hit'
      : state === 'defeated'
        ? 'opacity-70 grayscale-[35%]'
        : 'animate-boss-float';

  return (
    <div
      style={{ width: size, height: size }}
      className={`relative inline-flex items-center justify-center select-none ${animClass} ${className}`}
    >
      <svg viewBox="0 0 160 160" className="w-full h-full drop-shadow-md" aria-hidden="true">
        <defs>
          <radialGradient id={`boss-glow-${bossId}`} cx="50%" cy="45%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ground shadow */}
        <ellipse cx="80" cy="144" rx="44" ry="10" fill="#0F172A" opacity="0.16" />

        {bossId === 'word-monster' && (
          <g>
            {/* Friendly leafy monster body */}
            <rect x="34" y="38" width="92" height="92" rx="34" fill="#10B981" stroke="#065F46" strokeWidth="4" />
            <ellipse cx="64" cy="60" rx="22" ry="14" fill="url(#boss-glow-word-monster)" />
            {/* Cute antennae with A-B-C orbs */}
            <path d="M58 38 L46 18" stroke="#065F46" strokeWidth="4" strokeLinecap="round" />
            <circle cx="44" cy="16" r="10" fill="#FBBF24" stroke="#B45309" strokeWidth="3" />
            <text x="44" y="20" textAnchor="middle" fontSize="11" fontWeight="900" fill="#78350F">A</text>
            <path d="M102 38 L114 18" stroke="#065F46" strokeWidth="4" strokeLinecap="round" />
            <circle cx="116" cy="16" r="10" fill="#38BDF8" stroke="#0369A1" strokeWidth="3" />
            <text x="116" y="20" textAnchor="middle" fontSize="11" fontWeight="900" fill="#0C4A6E">Z</text>
            {/* Belly alphabet tile */}
            <rect x="56" y="92" width="48" height="28" rx="9" fill="#ECFDF5" stroke="#059669" strokeWidth="3" />
            <text x="80" y="111" textAnchor="middle" fontSize="14" fontWeight="900" fill="#047857">ABC</text>
            {/* Eyes */}
            <circle cx="62" cy="70" r="12" fill="#FFFFFF" stroke="#065F46" strokeWidth="3" />
            <circle cx="98" cy="70" r="12" fill="#FFFFFF" stroke="#065F46" strokeWidth="3" />
            {state === 'defeated' ? (
              <>
                <path d="M57 66 L67 74 M67 66 L57 74" stroke="#065F46" strokeWidth="3" strokeLinecap="round" />
                <path d="M93 66 L103 74 M103 66 L93 74" stroke="#065F46" strokeWidth="3" strokeLinecap="round" />
              </>
            ) : (
              <>
                <circle cx="64" cy="70" r="5" fill="#0F172A" />
                <circle cx="96" cy="70" r="5" fill="#0F172A" />
                <circle cx="66" cy="68" r="2" fill="#FFFFFF" />
                <circle cx="98" cy="68" r="2" fill="#FFFFFF" />
              </>
            )}
            {/* Mouth */}
            <path
              d={state === 'hit' ? 'M68 85 Q80 79 92 85' : 'M66 84 Q80 94 94 84'}
              fill="none"
              stroke="#064E3B"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </g>
        )}

        {bossId === 'clock-robot' && (
          <g>
            {/* Robot dome & antenna */}
            <line x1="80" y1="12" x2="80" y2="28" stroke="#0369A1" strokeWidth="5" strokeLinecap="round" />
            <circle cx="80" cy="12" r="7" fill="#FBBF24" stroke="#B45309" strokeWidth="3" />
            {/* Metallic robot head */}
            <rect x="30" y="28" width="100" height="98" rx="24" fill="#38BDF8" stroke="#0369A1" strokeWidth="4" />
            {/* Side gears */}
            <circle cx="24" cy="76" r="10" fill="#FBBF24" stroke="#B45309" strokeWidth="3" />
            <circle cx="136" cy="76" r="10" fill="#FBBF24" stroke="#B45309" strokeWidth="3" />
            {/* Clock face chest/head */}
            <circle cx="80" cy="78" r="34" fill="#FFFFFF" stroke="#0284C7" strokeWidth="4" />
            <circle cx="80" cy="78" r="3" fill="#0F172A" />
            <line x1="80" y1="78" x2="80" y2="54" stroke="#0284C7" strokeWidth="4" strokeLinecap="round" />
            <line x1="80" y1="78" x2="99" y2="78" stroke="#F97316" strokeWidth="4" strokeLinecap="round" />
            <text x="80" y="53" textAnchor="middle" fontSize="8" fontWeight="900" fill="#64748B">12</text>
            <text x="106" y="81" textAnchor="middle" fontSize="8" fontWeight="900" fill="#64748B">3</text>
            <text x="80" y="108" textAnchor="middle" fontSize="8" fontWeight="900" fill="#64748B">6</text>
            <text x="54" y="81" textAnchor="middle" fontSize="8" fontWeight="900" fill="#64748B">9</text>
            {/* Glowing visor bar */}
            <rect x="46" y="34" width="68" height="12" rx="6" fill="#0C4A6E" />
            <circle cx="64" cy="40" r="4" fill={state === 'hit' ? '#F87171' : '#34D399'} />
            <circle cx="96" cy="40" r="4" fill={state === 'hit' ? '#F87171' : '#34D399'} />
          </g>
        )}

        {bossId === 'sentence-dragon' && (
          <g>
            {/* Friendly orange dragon wings */}
            <path d="M38 78 C10 56, 12 96, 36 104 Z" fill="#FDE047" stroke="#C2410C" strokeWidth="3.5" />
            <path d="M122 78 C150 56, 148 96, 124 104 Z" fill="#FDE047" stroke="#C2410C" strokeWidth="3.5" />
            {/* Horns */}
            <path d="M56 42 L44 18 L68 34 Z" fill="#FBBF24" stroke="#B45309" strokeWidth="3" />
            <path d="M104 42 L116 18 L92 34 Z" fill="#FBBF24" stroke="#B45309" strokeWidth="3" />
            {/* Body */}
            <ellipse cx="80" cy="84" rx="46" ry="48" fill="#FB923C" stroke="#C2410C" strokeWidth="4" />
            <ellipse cx="80" cy="102" rx="28" ry="24" fill="#FEF3C7" />
            {/* Eyes */}
            <circle cx="62" cy="68" r="11" fill="#FFFFFF" stroke="#9A3412" strokeWidth="3" />
            <circle cx="98" cy="68" r="11" fill="#FFFFFF" stroke="#9A3412" strokeWidth="3" />
            <circle cx="64" cy="68" r="5" fill="#0F172A" />
            <circle cx="96" cy="68" r="5" fill="#0F172A" />
            {/* Cute snout + flame badge */}
            <ellipse cx="80" cy="86" rx="18" ry="11" fill="#FDBA74" stroke="#C2410C" strokeWidth="3" />
            <circle cx="74" cy="84" r="2.5" fill="#7C2D12" />
            <circle cx="86" cy="84" r="2.5" fill="#7C2D12" />
            <text x="80" y="114" textAnchor="middle" fontSize="12" fontWeight="900" fill="#C2410C">S + V + O</text>
          </g>
        )}

        {bossId === 'grammar-giant' && (
          <g>
            {/* Castle shoulder pads */}
            <rect x="20" y="64" width="24" height="32" rx="10" fill="#6D28D9" stroke="#4C1D95" strokeWidth="3.5" />
            <rect x="116" y="64" width="24" height="32" rx="10" fill="#6D28D9" stroke="#4C1D95" strokeWidth="3.5" />
            {/* Armored giant body */}
            <rect x="36" y="34" width="88" height="96" rx="26" fill="#8B5CF6" stroke="#4C1D95" strokeWidth="4" />
            {/* Crown crest */}
            <path d="M52 34 L62 16 L80 28 L98 16 L108 34 Z" fill="#FBBF24" stroke="#B45309" strokeWidth="3" />
            {/* Glasses / Visor */}
            <rect x="48" y="54" width="26" height="20" rx="8" fill="#FFFFFF" stroke="#4C1D95" strokeWidth="3" />
            <rect x="86" y="54" width="26" height="20" rx="8" fill="#FFFFFF" stroke="#4C1D95" strokeWidth="3" />
            <line x1="74" y1="64" x2="86" y2="64" stroke="#4C1D95" strokeWidth="4" />
            <circle cx="62" cy="64" r="5" fill="#1E1B4B" />
            <circle cx="98" cy="64" r="5" fill="#1E1B4B" />
            {/* Shield chest */}
            <rect x="52" y="88" width="56" height="28" rx="10" fill="#EDE9FE" stroke="#5B21B6" strokeWidth="3" />
            <text x="80" y="106" textAnchor="middle" fontSize="11" fontWeight="900" fill="#5B21B6">WAS/WERE</text>
          </g>
        )}

        {bossId === 'reading-wizard' && (
          <g>
            {/* Wizard hat */}
            <path d="M34 62 L80 10 L126 62 Z" fill="#EC4899" stroke="#9D174D" strokeWidth="4" strokeLinejoin="round" />
            <ellipse cx="80" cy="62" rx="54" ry="12" fill="#DB2777" stroke="#9D174D" strokeWidth="4" />
            <circle cx="80" cy="36" r="7" fill="#FDE047" />
            {/* Face & beard */}
            <circle cx="80" cy="92" r="34" fill="#FDE68A" stroke="#9D174D" strokeWidth="3.5" />
            <path d="M48 96 Q80 144 112 96 Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="3" />
            {/* Eyes */}
            <circle cx="68" cy="84" r="6" fill="#0F172A" />
            <circle cx="92" cy="84" r="6" fill="#0F172A" />
            <circle cx="70" cy="82" r="2" fill="#FFFFFF" />
            <circle cx="94" cy="82" r="2" fill="#FFFFFF" />
            {/* Floating spellbook */}
            <rect x="60" y="108" width="40" height="22" rx="5" fill="#7C3AED" stroke="#4C1D95" strokeWidth="3" />
            <line x1="80" y1="108" x2="80" y2="130" stroke="#FDE047" strokeWidth="3" />
          </g>
        )}

        {bossId === 'final-boss' && (
          <g>
            {/* Radiant golden cape & wings */}
            <path d="M26 74 L8 44 L44 58 Z" fill="#38BDF8" stroke="#0369A1" strokeWidth="3" />
            <path d="M134 74 L152 44 L116 58 Z" fill="#38BDF8" stroke="#0369A1" strokeWidth="3" />
            {/* Grand Crown */}
            <path d="M44 42 L54 14 L72 30 L80 10 L88 30 L106 14 L116 42 Z" fill="#FDE047" stroke="#B45309" strokeWidth="3.5" strokeLinejoin="round" />
            {/* Royal Golden Guardian body */}
            <rect x="34" y="40" width="92" height="92" rx="30" fill="#F59E0B" stroke="#92400E" strokeWidth="4" />
            <rect x="46" y="54" width="68" height="32" rx="14" fill="#1E293B" />
            {/* Glowing golden eyes */}
            <circle cx="64" cy="70" r="7" fill={state === 'hit' ? '#F87171' : '#38BDF8'} />
            <circle cx="96" cy="70" r="7" fill={state === 'hit' ? '#F87171' : '#38BDF8'} />
            <circle cx="66" cy="68" r="2.5" fill="#FFFFFF" />
            <circle cx="98" cy="68" r="2.5" fill="#FFFFFF" />
            {/* Star crest */}
            <polygon
              points="80,94 84,104 95,104 86,110 89,121 80,114 71,121 74,110 65,104 76,104"
              fill="#FEF08A"
              stroke="#B45309"
              strokeWidth="2.5"
            />
          </g>
        )}

        {/* Hit burst star overlay */}
        {state === 'hit' && (
          <g>
            <polygon
              points="126,22 132,36 146,36 135,45 139,58 126,50 113,58 117,45 106,36 120,36"
              fill="#FDE047"
              stroke="#EA580C"
              strokeWidth="2.5"
            />
          </g>
        )}
      </svg>
    </div>
  );
};

interface MiniGameIconArtProps {
  gameId: MiniGameId;
  size?: number;
}

export const MiniGameIconArt: React.FC<MiniGameIconArtProps> = ({ gameId, size = 64 }) => {
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" className="shrink-0 drop-shadow-sm" aria-hidden="true">
      {gameId === 'rabbit-harvest' && (
        <g>
          <rect x="4" y="4" width="72" height="72" rx="22" fill="#FFEDD5" stroke="#FB923C" strokeWidth="3" />
          {/* Rabbit ears */}
          <ellipse cx="31" cy="24" rx="6" ry="14" fill="#FFFFFF" stroke="#64748B" strokeWidth="2.5" />
          <ellipse cx="49" cy="24" rx="6" ry="14" fill="#FFFFFF" stroke="#64748B" strokeWidth="2.5" />
          {/* Head */}
          <circle cx="40" cy="46" r="18" fill="#FFFFFF" stroke="#64748B" strokeWidth="2.5" />
          <circle cx="34" cy="44" r="2.8" fill="#0F172A" />
          <circle cx="46" cy="44" r="2.8" fill="#0F172A" />
          <circle cx="40" cy="49" r="2.5" fill="#F472B6" />
          {/* Carrot */}
          <path d="M52 56 L66 46 L60 66 Z" fill="#F97316" stroke="#C2410C" strokeWidth="2" />
          <path d="M63 48 L70 42 M65 50 L72 48" stroke="#22C55E" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}
      {gameId === 'english-racing' && (
        <g>
          <rect x="4" y="4" width="72" height="72" rx="22" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="3" />
          <rect x="14" y="40" width="52" height="16" rx="7" fill="#0EA5E9" stroke="#0369A1" strokeWidth="2.5" />
          <path d="M24 40 L32 26 L50 26 L56 40 Z" fill="#FBBF24" stroke="#B45309" strokeWidth="2.5" />
          <circle cx="26" cy="56" r="8" fill="#1E293B" stroke="#FFFFFF" strokeWidth="2.5" />
          <circle cx="54" cy="56" r="8" fill="#1E293B" stroke="#FFFFFF" strokeWidth="2.5" />
        </g>
      )}
      {gameId === 'treasure-hunt' && (
        <g>
          <rect x="4" y="4" width="72" height="72" rx="22" fill="#FEF3C7" stroke="#FBBF24" strokeWidth="3" />
          <rect x="16" y="34" width="48" height="30" rx="6" fill="#B45309" stroke="#78350F" strokeWidth="2.5" />
          <path d="M16 34 C16 20, 64 20, 64 34 Z" fill="#D97706" stroke="#78350F" strokeWidth="2.5" />
          <rect x="16" y="34" width="48" height="6" fill="#FDE047" />
          <rect x="35" y="33" width="10" height="12" rx="3" fill="#FBBF24" stroke="#78350F" strokeWidth="2" />
        </g>
      )}
      {gameId === 'space-adventure' && (
        <g>
          <rect x="4" y="4" width="72" height="72" rx="22" fill="#EDE9FE" stroke="#8B5CF6" strokeWidth="3" />
          <path d="M40 14 C52 24, 54 44, 48 56 L32 56 C26 44, 28 24, 40 14 Z" fill="#FFFFFF" stroke="#5B21B6" strokeWidth="2.5" />
          <circle cx="40" cy="36" r="7" fill="#38BDF8" stroke="#0369A1" strokeWidth="2.5" />
          <path d="M32 50 L22 60 L32 58 Z" fill="#FB923C" />
          <path d="M48 50 L58 60 L48 58 Z" fill="#FB923C" />
          <path d="M36 58 L40 68 L44 58 Z" fill="#FBBF24" />
        </g>
      )}
      {gameId === 'word-puzzle' && (
        <g>
          <rect x="4" y="4" width="72" height="72" rx="22" fill="#D1FAE5" stroke="#10B981" strokeWidth="3" />
          <rect x="14" y="18" width="24" height="24" rx="6" fill="#FFFFFF" stroke="#059669" strokeWidth="2.5" />
          <text x="26" y="35" textAnchor="middle" fontSize="14" fontWeight="900" fill="#047857">W</text>
          <rect x="42" y="18" width="24" height="24" rx="6" fill="#FDE047" stroke="#B45309" strokeWidth="2.5" />
          <text x="54" y="35" textAnchor="middle" fontSize="14" fontWeight="900" fill="#92400E">O</text>
          <rect x="28" y="42" width="24" height="24" rx="6" fill="#38BDF8" stroke="#0369A1" strokeWidth="2.5" />
          <text x="40" y="59" textAnchor="middle" fontSize="14" fontWeight="900" fill="#FFFFFF">R</text>
        </g>
      )}
      {gameId === 'golden-bell' && (
        <g>
          <rect x="4" y="4" width="72" height="72" rx="22" fill="#FEF9C3" stroke="#EAB308" strokeWidth="3" />
          <path d="M40 16 C28 16, 22 28, 22 44 L16 56 L64 56 L58 44 C58 28, 52 16, 40 16 Z" fill="#FBBF24" stroke="#B45309" strokeWidth="2.5" />
          <circle cx="40" cy="60" r="6" fill="#D97706" />
          <circle cx="40" cy="14" r="4" fill="#B45309" />
        </g>
      )}
      {gameId === 'memory-cards' && (
        <g>
          <rect x="4" y="4" width="72" height="72" rx="22" fill="#FCE7F3" stroke="#EC4899" strokeWidth="3" />
          <rect x="16" y="20" width="26" height="36" rx="7" fill="#FFFFFF" stroke="#BE185D" strokeWidth="2.5" />
          <text x="29" y="43" textAnchor="middle" fontSize="15" fontWeight="900" fill="#BE185D">?</text>
          <rect x="38" y="26" width="26" height="36" rx="7" fill="#EC4899" stroke="#9D174D" strokeWidth="2.5" />
          <text x="51" y="49" textAnchor="middle" fontSize="14" fontWeight="900" fill="#FFFFFF">★</text>
        </g>
      )}
      {gameId === 'balloon-pop' && (
        <g>
          <rect x="4" y="4" width="72" height="72" rx="22" fill="#CFFAFE" stroke="#06B6D4" strokeWidth="3" />
          <ellipse cx="32" cy="34" rx="13" ry="16" fill="#F43F5E" stroke="#BE123C" strokeWidth="2.5" />
          <ellipse cx="50" cy="30" rx="12" ry="15" fill="#FBBF24" stroke="#B45309" strokeWidth="2.5" />
          <path d="M32 50 Q28 60 34 66" fill="none" stroke="#64748B" strokeWidth="2" />
          <path d="M50 45 Q54 56 48 64" fill="none" stroke="#64748B" strokeWidth="2" />
        </g>
      )}
    </svg>
  );
};
