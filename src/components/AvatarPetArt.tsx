import React from 'react';
import type { AvatarId, AvatarLoadout, PetId, PetMood } from '../types/curriculum';
import { AVATAR_CATALOG, PET_CATALOG } from '../data/assets';
import { DEFAULT_AVATAR_LOADOUT } from '../data/gamificationCatalog';

const OUTFIT_COLORS: Record<string, { main: string; trim: string; cape?: string }> = {
  'outfit-explorer': { main: '#0EA5E9', trim: '#BAE6FD' },
  'outfit-royal-cape': { main: '#7C3AED', trim: '#FBBF24', cape: '#5B21B6' },
  'outfit-star-armor': { main: '#10B981', trim: '#A7F3D0' },
  'outfit-solar-jacket': { main: '#FB923C', trim: '#FEF08A' },
};

export const AvatarBadge: React.FC<{
  avatarId: AvatarId;
  color?: string;
  size?: number;
  loadout?: AvatarLoadout;
  animated?: boolean;
}> = ({
  avatarId,
  color = '#38BDF8',
  size = 48,
  loadout = DEFAULT_AVATAR_LOADOUT,
  animated = false,
}) => {
  const item = AVATAR_CATALOG.find((a) => a.id === avatarId) || AVATAR_CATALOG[0];
  const outfit = OUTFIT_COLORS[loadout.outfitId] || OUTFIT_COLORS['outfit-explorer'];
  const skinTone = avatarId === 'robot' ? '#E2E8F0' : '#FDE6C4';
  const skinShadow = avatarId === 'robot' ? '#CBD5E1' : '#F6C999';
  const gradId = `av-bg-${avatarId}-${size}`;

  return (
    <div
      style={{
        width: size,
        height: size,
        borderColor: color,
      }}
      className={`rounded-2xl border-2 flex items-center justify-center shrink-0 overflow-hidden shadow-sm bg-gradient-to-b from-sky-50 to-white ${
        animated ? 'animate-pet-idle' : ''
      }`}
      title={item.nameVi}
    >
      <svg
        viewBox="0 0 96 96"
        width={size}
        height={size}
        role="img"
        aria-label={item.nameVi}
      >
        <defs>
          <radialGradient id={gradId} cx="35%" cy="25%" r="75%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor={color} stopOpacity="0.28" />
          </radialGradient>
        </defs>

        {/* Soft 3D backdrop */}
        <rect width="96" height="96" fill={`url(#${gradId})`} />

        {/* Back Accessory: Sky Wings */}
        {loadout.accessoryId === 'acc-angel-wings' && (
          <g>
            <path
              d="M28 60 C6 46 8 28 24 40 C16 48 18 58 30 66 Z"
              fill="#FFFFFF"
              stroke="#38BDF8"
              strokeWidth="2.5"
            />
            <path
              d="M68 60 C90 46 88 28 72 40 C80 48 78 58 66 66 Z"
              fill="#FFFFFF"
              stroke="#38BDF8"
              strokeWidth="2.5"
            />
          </g>
        )}

        {/* Cape behind body for Royal Cape */}
        {outfit.cape && (
          <path
            d="M24 66 Q48 58 72 66 L78 96 L18 96 Z"
            fill={outfit.cape}
            stroke="#4C1D95"
            strokeWidth="2"
          />
        )}

        {/* Chibi Torso / Outfit */}
        <path
          d="M28 74 C28 63 36 59 48 59 C60 59 68 63 68 74 L70 96 L26 96 Z"
          fill={outfit.main}
          stroke="#1E293B"
          strokeWidth="2.5"
        />
        {/* Outfit Collar & 3D Highlight */}
        <path
          d="M36 61 L48 71 L60 61"
          fill="none"
          stroke={outfit.trim}
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {loadout.outfitId === 'outfit-star-armor' && (
          <polygon
            points="48,72 50.5,77 56,77.5 52,81 53,86 48,83 43,86 44,81 40,77.5 45.5,77"
            fill="#FDE047"
            stroke="#065F46"
            strokeWidth="1.2"
          />
        )}

        {/* Accessory: Warrior Scarf */}
        {loadout.accessoryId === 'acc-hero-scarf' && (
          <g>
            <rect x="31" y="58" width="34" height="9" rx="4.5" fill="#F97316" stroke="#9A3412" strokeWidth="2" />
            <path d="M55 64 L66 78 L58 82 L50 67 Z" fill="#FB923C" stroke="#9A3412" strokeWidth="2" />
          </g>
        )}

        {/* Accessory: Honor Medal */}
        {loadout.accessoryId === 'acc-golden-medal' && (
          <g>
            <path d="M44 65 L48 75 L52 65" fill="#EF4444" />
            <circle cx="48" cy="79" r="6" fill="#FBBF24" stroke="#B45309" strokeWidth="2" />
            <circle cx="48" cy="79" r="2.2" fill="#FEF08A" />
          </g>
        )}

        {/* Chibi Head (3D shaded sphere feel) */}
        <circle cx="48" cy="43" r="22" fill={skinTone} stroke="#1E293B" strokeWidth="2.6" />
        {/* Soft lower chin shadow */}
        <path
          d="M30 51 A20 20 0 0 0 66 51 A22 18 0 0 1 30 51 Z"
          fill={skinShadow}
          opacity="0.65"
        />
        {/* Specular highlight */}
        <ellipse cx="39" cy="31" rx="6" ry="3.5" fill="#FFFFFF" opacity="0.55" transform="rotate(-18 39 31)" />

        {/* Hair / Character Archetype Base */}
        {avatarId === 'explorer-boy' && (
          <path
            d="M26 39 C26 22 40 18 49 19 C61 19 70 26 70 39 C64 31 56 30 48 31 C39 31 33 34 26 39 Z"
            fill="#451A03"
            stroke="#1E293B"
            strokeWidth="2.2"
          />
        )}
        {avatarId === 'explorer-girl' && (
          <g>
            <circle cx="24" cy="44" r="7" fill="#7C2D12" stroke="#1E293B" strokeWidth="2" />
            <circle cx="72" cy="44" r="7" fill="#7C2D12" stroke="#1E293B" strokeWidth="2" />
            <path
              d="M26 40 C26 22 39 17 48 18 C59 18 70 24 70 40 C63 31 54 29 48 30 C40 30 33 33 26 40 Z"
              fill="#7C2D12"
              stroke="#1E293B"
              strokeWidth="2.2"
            />
          </g>
        )}
        {avatarId === 'wizard' && (
          <path
            d="M27 38 C29 24 40 21 48 21 C57 21 68 25 69 38 C60 32 36 32 27 38 Z"
            fill="#312E81"
            stroke="#1E293B"
            strokeWidth="2"
          />
        )}
        {avatarId === 'knight' && loadout.hatId === 'hat-none' && (
          <g>
            <path
              d="M25 38 Q48 13 71 38 L68 43 L28 43 Z"
              fill="#94A3B8"
              stroke="#334155"
              strokeWidth="2.4"
            />
            <path d="M48 16 L44 8 L53 12 Z" fill="#FB923C" stroke="#9A3412" strokeWidth="1.5" />
          </g>
        )}
        {avatarId === 'robot' && (
          <g>
            <rect x="30" y="34" width="36" height="15" rx="7" fill="#0F172A" />
            <circle cx="40" cy="41.5" r="3.6" fill="#38BDF8" />
            <circle cx="56" cy="41.5" r="3.6" fill="#38BDF8" />
            {loadout.hatId === 'hat-none' && (
              <>
                <line x1="48" y1="21" x2="48" y2="11" stroke="#0369A1" strokeWidth="3" strokeLinecap="round" />
                <circle cx="48" cy="10" r="4" fill="#FBBF24" stroke="#B45309" strokeWidth="1.8" />
              </>
            )}
          </g>
        )}
        {avatarId === 'space-explorer' && (
          <g>
            <path
              d="M28 36 C30 23 40 20 48 20 C57 20 66 24 68 36 C59 30 37 30 28 36 Z"
              fill="#1E3A8A"
            />
            <circle cx="48" cy="43" r="26" fill="none" stroke="#38BDF8" strokeWidth="3.2" opacity="0.8" />
          </g>
        )}

        {/* Expressive Eyes & Blush (for non-robot characters) */}
        {avatarId !== 'robot' && (
          <g>
            <ellipse cx="34" cy="49" rx="4" ry="2.2" fill="#FDA4AF" opacity="0.7" />
            <ellipse cx="62" cy="49" rx="4" ry="2.2" fill="#FDA4AF" opacity="0.7" />
            <circle cx="39" cy="43" r="3.6" fill="#0F172A" />
            <circle cx="57" cy="43" r="3.6" fill="#0F172A" />
            <circle cx="40.3" cy="41.6" r="1.3" fill="#FFFFFF" />
            <circle cx="58.3" cy="41.6" r="1.3" fill="#FFFFFF" />
            <path
              d="M42 52 Q48 57 54 52"
              fill="none"
              stroke="#0F172A"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </g>
        )}

        {/* Default Wizard Hat when hatId === hat-none */}
        {avatarId === 'wizard' && loadout.hatId === 'hat-none' && (
          <g>
            <ellipse cx="48" cy="24" rx="26" ry="5" fill="#7C3AED" stroke="#4C1D95" strokeWidth="2.2" />
            <path d="M29 24 L48 4 L67 24 Z" fill="#7C3AED" stroke="#4C1D95" strokeWidth="2.2" />
            <circle cx="48" cy="15" r="2.8" fill="#FDE047" />
          </g>
        )}

        {/* Custom Equipped Hats */}
        {loadout.hatId === 'hat-golden-crown' && (
          <g>
            <path
              d="M31 24 L34 10 L42 18 L48 8 L54 18 L62 10 L65 24 Z"
              fill="#FBBF24"
              stroke="#B45309"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <circle cx="48" cy="19" r="2.3" fill="#EF4444" />
          </g>
        )}
        {loadout.hatId === 'hat-wizard-star' && (
          <g>
            <ellipse cx="48" cy="24" rx="27" ry="5.5" fill="#6D28D9" stroke="#3B0764" strokeWidth="2.2" />
            <path d="M29 24 L48 3 L67 24 Z" fill="#7C3AED" stroke="#3B0764" strokeWidth="2.2" />
            <polygon points="48,9 50,14 55,14 51,17 52.5,21 48,18.5 43.5,21 45,17 41,14 46,14" fill="#FDE047" />
          </g>
        )}
        {loadout.hatId === 'hat-explorer-cap' && (
          <g>
            <path d="M26 26 C28 12 68 12 70 26 Z" fill="#0EA5E9" stroke="#0369A1" strokeWidth="2.2" />
            <path d="M24 26 Q48 21 76 28 Q62 32 24 26 Z" fill="#0284C7" stroke="#0369A1" strokeWidth="2" />
          </g>
        )}
        {loadout.hatId === 'hat-scholar-beret' && (
          <g>
            <ellipse cx="47" cy="20" rx="22" ry="9" fill="#EC4899" stroke="#9D174D" strokeWidth="2.2" />
            <line x1="47" y1="11" x2="49" y2="7" stroke="#9D174D" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        )}

        {/* Custom Equipped Glasses */}
        {loadout.glassesId === 'glasses-round-smart' && (
          <g stroke="#0284C7" strokeWidth="2.4" fill="#E0F2FE" fillOpacity="0.45">
            <circle cx="39" cy="43" r="7" />
            <circle cx="57" cy="43" r="7" />
            <line x1="46" y1="43" x2="50" y2="43" />
          </g>
        )}
        {loadout.glassesId === 'glasses-star-shades' && (
          <g>
            <rect x="30" y="38" width="16" height="10" rx="3" fill="#0F172A" stroke="#FBBF24" strokeWidth="2" />
            <rect x="50" y="38" width="16" height="10" rx="3" fill="#0F172A" stroke="#FBBF24" strokeWidth="2" />
            <line x1="46" y1="42" x2="50" y2="42" stroke="#FBBF24" strokeWidth="2.2" />
            <circle cx="38" cy="43" r="2.2" fill="#FDE047" />
            <circle cx="58" cy="43" r="2.2" fill="#FDE047" />
          </g>
        )}
        {loadout.glassesId === 'glasses-cyber-visor' && (
          <rect
            x="29"
            y="37"
            width="38"
            height="12"
            rx="6"
            fill="#8B5CF6"
            fillOpacity="0.7"
            stroke="#E0E7FF"
            strokeWidth="2"
          />
        )}

        {/* Hand Accessory: Magic Word Wand */}
        {loadout.accessoryId === 'acc-magic-wand' && (
          <g>
            <line x1="76" y1="84" x2="82" y2="54" stroke="#7C3AED" strokeWidth="3.5" strokeLinecap="round" />
            <polygon
              points="82,42 84.5,48 91,48.5 86,52.5 87.5,59 82,55.5 76.5,59 78,52.5 73,48.5 79.5,48"
              fill="#FBBF24"
              stroke="#B45309"
              strokeWidth="1.5"
            />
          </g>
        )}
      </svg>
    </div>
  );
};

const MOOD_ANIMATION_CLASS: Record<PetMood, string> = {
  idle: 'animate-pet-idle',
  happy: 'animate-pet-happy',
  celebrate: 'animate-pet-celebrate',
  encourage: 'animate-pet-encourage',
};

const MOOD_SPEECH_VI: Record<PetMood, string> = {
  idle: 'Sẵn sàng học cùng bạn!',
  happy: 'Tuyệt vời quá! Đúng rồi!',
  celebrate: 'Hoan hô! Siêu đỉnh luôn!',
  encourage: 'Cố lên nhé, thử lại nào!',
};

export const PetBadge: React.FC<{
  petId: PetId;
  size?: number;
  mood?: PetMood;
  petAccessoryId?: string;
  showSpeech?: boolean;
}> = ({
  petId,
  size = 52,
  mood = 'idle',
  petAccessoryId = 'pet-acc-none',
  showSpeech = false,
}) => {
  const pet = PET_CATALOG.find((p) => p.id === petId) || PET_CATALOG[0];

  const moodRing =
    mood === 'celebrate'
      ? 'ring-2 ring-amber-400'
      : mood === 'happy'
        ? 'ring-2 ring-emerald-400'
        : mood === 'encourage'
          ? 'ring-2 ring-sky-400'
          : '';

  return (
    <div className="inline-flex flex-col items-center gap-1.5 shrink-0">
      <div
        style={{
          width: size,
          height: size,
          borderColor: pet.accent,
          backgroundColor: `${pet.accent}16`,
        }}
        className={`rounded-2xl border-2 flex items-center justify-center shrink-0 overflow-visible shadow-sm ${moodRing} ${MOOD_ANIMATION_CLASS[mood]}`}
        title={`${pet.nameVi} · ${MOOD_SPEECH_VI[mood]}`}
      >
        <svg viewBox="0 0 88 88" width={size} height={size} role="img" aria-label={pet.nameVi}>
          {/* Celebrate sparkles */}
          {(mood === 'celebrate' || mood === 'happy') && (
            <g fill="#FBBF24">
              <polygon points="14,18 16,22 20,24 16,26 14,30 12,26 8,24 12,22" />
              <polygon points="74,16 76,20 80,22 76,24 74,28 72,24 68,22 72,20" />
            </g>
          )}

          {/* Baby Dragon */}
          {petId === 'baby-dragon' && (
            <g>
              {/* Little wings */}
              <path d="M18 48 Q6 36 14 28 Q24 34 26 44 Z" fill="#86EFAC" stroke="#15803D" strokeWidth="2.2" />
              <path d="M70 48 Q82 36 74 28 Q64 34 62 44 Z" fill="#86EFAC" stroke="#15803D" strokeWidth="2.2" />
              {/* Horns */}
              <path d="M31 28 L25 16 L37 24 Z" fill="#FBBF24" stroke="#B45309" strokeWidth="2" />
              <path d="M57 28 L63 16 L51 24 Z" fill="#FBBF24" stroke="#B45309" strokeWidth="2" />
              {/* Chibi Round Body/Head */}
              <ellipse cx="44" cy="52" rx="23" ry="22" fill="#22C55E" stroke="#15803D" strokeWidth="2.6" />
              <ellipse cx="44" cy="60" rx="14" ry="11" fill="#DCFCE7" />
              {/* Eyes */}
              {mood === 'happy' || mood === 'celebrate' ? (
                <>
                  <path d="M31 46 Q35 40 39 46" fill="none" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
                  <path d="M49 46 Q53 40 57 46" fill="none" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
                </>
              ) : (
                <>
                  <circle cx="35" cy="46" r="3.8" fill="#0F172A" />
                  <circle cx="53" cy="46" r="3.8" fill="#0F172A" />
                  <circle cx="36.2" cy="44.6" r="1.4" fill="#FFFFFF" />
                  <circle cx="54.2" cy="44.6" r="1.4" fill="#FFFFFF" />
                </>
              )}
              <ellipse cx="28" cy="52" rx="3.5" ry="2" fill="#FDA4AF" opacity="0.8" />
              <ellipse cx="60" cy="52" rx="3.5" ry="2" fill="#FDA4AF" opacity="0.8" />
              <path
                d={mood === 'encourage' ? 'M39 55 Q44 57 49 55' : 'M38 54 Q44 60 50 54'}
                fill="none"
                stroke="#0F172A"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </g>
          )}

          {/* Magic Owl */}
          {petId === 'magic-owl' && (
            <g>
              <polygon points="24,24 34,30 26,38" fill="#7C3AED" stroke="#4C1D95" strokeWidth="2.2" />
              <polygon points="64,24 54,30 62,38" fill="#7C3AED" stroke="#4C1D95" strokeWidth="2.2" />
              <ellipse cx="44" cy="51" rx="23" ry="24" fill="#7C3AED" stroke="#4C1D95" strokeWidth="2.6" />
              <ellipse cx="44" cy="60" rx="14" ry="12" fill="#EDE9FE" />
              <circle cx="35" cy="44" r="8" fill="#FFFFFF" stroke="#4C1D95" strokeWidth="1.8" />
              <circle cx="53" cy="44" r="8" fill="#FFFFFF" stroke="#4C1D95" strokeWidth="1.8" />
              <circle cx="35" cy="44" r="3.4" fill="#0F172A" />
              <circle cx="53" cy="44" r="3.4" fill="#0F172A" />
              <circle cx="36.2" cy="42.5" r="1.3" fill="#FFFFFF" />
              <circle cx="54.2" cy="42.5" r="1.3" fill="#FFFFFF" />
              <polygon points="44,47 39,54 49,54" fill="#FBBF24" stroke="#B45309" strokeWidth="1.6" />
            </g>
          )}

          {/* Little Fox */}
          {petId === 'little-fox' && (
            <g>
              <polygon points="20,20 35,32 23,44" fill="#FB923C" stroke="#C2410C" strokeWidth="2.3" />
              <polygon points="68,20 53,32 65,44" fill="#FB923C" stroke="#C2410C" strokeWidth="2.3" />
              <polygon points="24,25 32,33 26,39" fill="#FEF3C7" />
              <polygon points="64,25 56,33 62,39" fill="#FEF3C7" />
              <ellipse cx="44" cy="52" rx="23" ry="21" fill="#FB923C" stroke="#C2410C" strokeWidth="2.6" />
              <path d="M23 54 Q34 50 44 64 Q54 50 65 54 Q60 72 44 73 Q28 72 23 54 Z" fill="#FFFFFF" />
              <circle cx="35" cy="47" r="3.5" fill="#0F172A" />
              <circle cx="53" cy="47" r="3.5" fill="#0F172A" />
              <circle cx="36" cy="45.8" r="1.3" fill="#FFFFFF" />
              <circle cx="54" cy="45.8" r="1.3" fill="#FFFFFF" />
              <polygon points="44,58 40,53 48,53" fill="#0F172A" />
            </g>
          )}

          {/* Robot Pet */}
          {petId === 'robot-pet' && (
            <g>
              <line x1="44" y1="28" x2="44" y2="16" stroke="#0369A1" strokeWidth="3.2" strokeLinecap="round" />
              <circle cx="44" cy="14" r="4.5" fill="#FBBF24" stroke="#B45309" strokeWidth="1.8" />
              <rect x="20" y="28" width="48" height="42" rx="16" fill="#38BDF8" stroke="#0369A1" strokeWidth="2.6" />
              <rect x="27" y="37" width="34" height="19" rx="7" fill="#0F172A" />
              <circle cx="37" cy="46.5" r="4" fill={mood === 'encourage' ? '#FBBF24' : '#4ADE80'} />
              <circle cx="51" cy="46.5" r="4" fill={mood === 'encourage' ? '#FBBF24' : '#4ADE80'} />
              <path d="M39 62 Q44 66 49 62" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
            </g>
          )}

          {/* Pet Accessories */}
          {petAccessoryId === 'pet-acc-bowtie' && (
            <g>
              <polygon points="33,69 44,74 33,79" fill="#EF4444" stroke="#991B1B" strokeWidth="1.6" />
              <polygon points="55,69 44,74 55,79" fill="#EF4444" stroke="#991B1B" strokeWidth="1.6" />
              <circle cx="44" cy="74" r="3.5" fill="#FCA5A5" stroke="#991B1B" strokeWidth="1.4" />
            </g>
          )}
          {petAccessoryId === 'pet-acc-crown' && (
            <path
              d="M32 28 L35 16 L41 23 L44 14 L47 23 L53 16 L56 28 Z"
              fill="#FBBF24"
              stroke="#B45309"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          )}
          {petAccessoryId === 'pet-acc-halo' && (
            <ellipse
              cx="44"
              cy="14"
              rx="16"
              ry="4.5"
              fill="none"
              stroke="#FDE047"
              strokeWidth="3.5"
            />
          )}
        </svg>
      </div>

      {showSpeech && (
        <span className="text-[11px] font-extrabold text-slate-600 text-center max-w-[140px] leading-tight">
          {MOOD_SPEECH_VI[mood]}
        </span>
      )}
    </div>
  );
};
