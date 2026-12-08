import React, { useState } from 'react';
import type { AvatarId, AvatarLoadout, PetId, PetMood } from '../types/curriculum';
import { AVATAR_CATALOG, PET_CATALOG } from '../data/assets';
import { DEFAULT_AVATAR_LOADOUT } from '../data/gamificationCatalog';

const OUTFIT_THEMES: Record<
  string,
  { ring: string; glow: string; badgeBg: string; labelVi: string }
> = {
  'outfit-explorer': {
    ring: '#38BDF8',
    glow: 'rgba(56, 189, 248, 0.35)',
    badgeBg: '#0284C7',
    labelVi: 'Áo Thám Hiểm',
  },
  'outfit-royal-cape': {
    ring: '#A855F7',
    glow: 'rgba(168, 85, 247, 0.45)',
    badgeBg: '#7C3AED',
    labelVi: 'Áo Choàng Hoàng Gia',
  },
  'outfit-star-armor': {
    ring: '#10B981',
    glow: 'rgba(16, 185, 129, 0.42)',
    badgeBg: '#059669',
    labelVi: 'Giáp Ánh Sao',
  },
  'outfit-solar-jacket': {
    ring: '#F97316',
    glow: 'rgba(249, 115, 22, 0.42)',
    badgeBg: '#EA580C',
    labelVi: 'Áo Khoác Mặt Trời',
  },
};

/**
 * Glossy 3D-shaded fallback portrait (also serves as the primary custom 3D artwork
 * for the "robot" sky-assistant avatar).
 */
const Fallback3DRobotOrCharacterSvg: React.FC<{
  avatarId: AvatarId;
  color: string;
  size: number;
  label: string;
}> = ({ avatarId, color, size, label }) => {
  const uid = `av3d-${avatarId}-${size}`;
  return (
    <svg viewBox="0 0 120 120" width="100%" height="100%" role="img" aria-label={label}>
      <defs>
        <linearGradient id={`${uid}-sky`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#1E3A8A" />
          <stop offset="52%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#BAE6FD" />
        </linearGradient>
        <radialGradient id={`${uid}-shell`} cx="35%" cy="25%" r="72%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="55%" stopColor="#E2E8F0" />
          <stop offset="100%" stopColor="#94A3B8" />
        </radialGradient>
        <linearGradient id={`${uid}-cobalt`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="50%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#1E3A8A" />
        </linearGradient>
        <linearGradient id={`${uid}-gold`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="55%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <radialGradient id={`${uid}-visor`} cx="40%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#090F1E" />
        </radialGradient>
      </defs>

      {/* Sky kingdom backdrop */}
      <rect width="120" height="120" fill={`url(#${uid}-sky)`} />
      <circle cx="96" cy="24" r="14" fill="#FEF08A" opacity="0.28" />
      <ellipse cx="22" cy="96" rx="28" ry="14" fill="#FFFFFF" opacity="0.55" />
      <ellipse cx="102" cy="94" rx="26" ry="13" fill="#FFFFFF" opacity="0.5" />
      <ellipse cx="60" cy="112" rx="48" ry="16" fill="#E0F2FE" opacity="0.65" />

      {/* Subtle stars */}
      <circle cx="18" cy="22" r="2" fill="#FEF08A" opacity="0.9" />
      <circle cx="102" cy="46" r="1.8" fill="#FFFFFF" opacity="0.85" />
      <circle cx="28" cy="44" r="1.5" fill="#BAE6FD" opacity="0.9" />

      {/* Glossy 3D Hero Sky-Robot */}
      <g>
        {/* Antenna with golden star */}
        <line x1="60" y1="28" x2="60" y2="14" stroke={`url(#${uid}-gold)`} strokeWidth="3.5" strokeLinecap="round" />
        <polygon
          points="60,5 62.5,11 69,11.5 64,15.5 65.5,22 60,18.2 54.5,22 56,15.5 51,11.5 57.5,11"
          fill={`url(#${uid}-gold)`}
          stroke="#B45309"
          strokeWidth="1"
        />

        {/* Shoulder armor */}
        <ellipse cx="30" cy="84" rx="11" ry="13" fill={`url(#${uid}-cobalt)`} stroke="#1E3A8A" strokeWidth="1.5" />
        <ellipse cx="90" cy="84" rx="11" ry="13" fill={`url(#${uid}-cobalt)`} stroke="#1E3A8A" strokeWidth="1.5" />
        <ellipse cx="27" cy="79" rx="3.5" ry="5" fill="#93C5FD" opacity="0.55" />
        <ellipse cx="87" cy="79" rx="3.5" ry="5" fill="#93C5FD" opacity="0.55" />

        {/* Torso */}
        <path
          d="M34 76 C34 68 44 65 60 65 C76 65 86 68 86 76 L84 114 L36 114 Z"
          fill={`url(#${uid}-shell)`}
          stroke="#334155"
          strokeWidth="1.6"
        />
        <path
          d="M42 74 L60 80 L78 74 L75 104 L60 110 L45 104 Z"
          fill={`url(#${uid}-cobalt)`}
          stroke="#1E3A8A"
          strokeWidth="1.4"
        />
        {/* Golden Star Core */}
        <polygon
          points="60,81 63,87.5 70,88.2 64.8,92.8 66.2,99.5 60,96 53.8,99.5 55.2,92.8 50,88.2 57,87.5"
          fill={`url(#${uid}-gold)`}
          stroke="#B45309"
          strokeWidth="1"
        />

        {/* Ear Pods */}
        <rect x="20" y="42" width="10" height="22" rx="5" fill={`url(#${uid}-cobalt)`} stroke="#1E3A8A" strokeWidth="1.4" />
        <rect x="90" y="42" width="10" height="22" rx="5" fill={`url(#${uid}-cobalt)`} stroke="#1E3A8A" strokeWidth="1.4" />
        <rect x="22" y="46" width="3.5" height="14" rx="2" fill={`url(#${uid}-gold)`} />
        <rect x="94.5" y="46" width="3.5" height="14" rx="2" fill={`url(#${uid}-gold)`} />

        {/* Head Dome */}
        <rect
          x="26"
          y="26"
          width="68"
          height="48"
          rx="23"
          fill={`url(#${uid}-shell)`}
          stroke="#334155"
          strokeWidth="1.8"
        />
        {/* Top cobalt stripe */}
        <path d="M46 26 Q60 23 74 26 L70 33 L50 33 Z" fill={`url(#${uid}-cobalt)`} />
        {/* Specular gloss */}
        <ellipse cx="44" cy="33" rx="11" ry="4" fill="#FFFFFF" opacity="0.75" transform="rotate(-10 44 33)" />

        {/* Dark Glass Visor */}
        <rect
          x="33"
          y="36"
          width="54"
          height="30"
          rx="14"
          fill={`url(#${uid}-visor)`}
          stroke={color}
          strokeWidth="1.6"
        />
        {/* Glowing Expressive Eyes */}
        <circle cx="48" cy="50" r="6.5" fill="#38BDF8" opacity="0.28" />
        <circle cx="72" cy="50" r="6.5" fill="#38BDF8" opacity="0.28" />
        <circle cx="48" cy="50" r="4.5" fill="#38BDF8" />
        <circle cx="72" cy="50" r="4.5" fill="#38BDF8" />
        <circle cx="49.5" cy="48.3" r="1.6" fill="#FFFFFF" />
        <circle cx="73.5" cy="48.3" r="1.6" fill="#FFFFFF" />
        {/* Happy Cyan Smile & Rosy Cheeks */}
        <ellipse cx="40" cy="57" rx="3.2" ry="1.8" fill="#FB7185" opacity="0.75" />
        <ellipse cx="80" cy="57" rx="3.2" ry="1.8" fill="#FB7185" opacity="0.75" />
        <path
          d="M54 57 Q60 62 66 57"
          fill="none"
          stroke="#7DD3FC"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
};

/**
 * Overlay SVG rendered cleanly over the 3D character portrait so equipped
 * hats, glasses, wings, wands, medals, and scarves appear live everywhere.
 */
const AvatarCosmeticOverlays: React.FC<{
  loadout: AvatarLoadout;
  size: number;
}> = ({ loadout, size }) => {
  const showFullOverlays = size >= 62;
  const hasHat = loadout.hatId && loadout.hatId !== 'hat-none';
  const hasGlasses = loadout.glassesId && loadout.glassesId !== 'glasses-none';
  const hasAccessory = loadout.accessoryId && loadout.accessoryId !== 'acc-none';

  if (!hasHat && !hasGlasses && !hasAccessory) return null;

  return (
    <svg
      viewBox="0 0 120 120"
      className="pointer-events-none absolute inset-0 w-full h-full overflow-visible z-10"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="ov-gold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="50%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <linearGradient id="ov-purple" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#A855F7" />
          <stop offset="100%" stopColor="#5B21B6" />
        </linearGradient>
        <linearGradient id="ov-sky" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#7DD3FC" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>
      </defs>

      {/* Sky Wings flanking frame */}
      {showFullOverlays && loadout.accessoryId === 'acc-angel-wings' && (
        <g opacity="0.96">
          <path
            d="M10 68 C-14 52 -10 26 12 40 C2 48 4 60 15 72 Z"
            fill="#FFFFFF"
            stroke="#38BDF8"
            strokeWidth="2.4"
          />
          <path
            d="M110 68 C134 52 130 26 108 40 C118 48 116 60 105 72 Z"
            fill="#FFFFFF"
            stroke="#38BDF8"
            strokeWidth="2.4"
          />
        </g>
      )}

      {/* Equipped Hats perched cleanly at top crest */}
      {loadout.hatId === 'hat-golden-crown' && (
        <g transform="translate(0, -10)">
          <path
            d="M36 22 L40 4 L51 15 L60 1 L69 15 L80 4 L84 22 Z"
            fill="url(#ov-gold)"
            stroke="#92400E"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <circle cx="60" cy="16" r="3.2" fill="#EF4444" stroke="#FEF08A" strokeWidth="1" />
          <circle cx="46" cy="17" r="2" fill="#38BDF8" />
          <circle cx="74" cy="17" r="2" fill="#38BDF8" />
        </g>
      )}

      {showFullOverlays && loadout.hatId === 'hat-wizard-star' && (
        <g transform="translate(0, -12)">
          <ellipse cx="60" cy="23" rx="34" ry="7" fill="#5B21B6" stroke="#FBBF24" strokeWidth="2" />
          <path d="M36 22 L60 -4 L84 22 Z" fill="url(#ov-purple)" stroke="#3B0764" strokeWidth="2.2" />
          <polygon
            points="60,4 62.2,10 68.5,10.5 63.6,14.2 65.2,20 60,16.5 54.8,20 56.4,14.2 51.5,10.5 57.8,10"
            fill="#FEF08A"
          />
        </g>
      )}

      {showFullOverlays && loadout.hatId === 'hat-explorer-cap' && (
        <g transform="translate(0, -8)">
          <path d="M34 22 C38 6 82 6 86 22 Z" fill="url(#ov-sky)" stroke="#0369A1" strokeWidth="2.2" />
          <path d="M30 22 Q60 16 94 25 Q76 30 30 22 Z" fill="#0284C7" stroke="#0369A1" strokeWidth="2" />
          <circle cx="60" cy="14" r="3" fill="#FBBF24" />
        </g>
      )}

      {showFullOverlays && loadout.hatId === 'hat-scholar-beret' && (
        <g transform="translate(0, -8)">
          <ellipse cx="59" cy="17" rx="28" ry="11" fill="#EC4899" stroke="#831843" strokeWidth="2.2" />
          <path d="M59 6 L63 0" stroke="#831843" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="72" cy="17" r="3" fill="#FDE047" />
        </g>
      )}

      {/* Equipped Glasses positioned cleanly over the portrait eye line */}
      {showFullOverlays && loadout.glassesId === 'glasses-round-smart' && (
        <g transform="translate(0, 6)" stroke="#38BDF8" strokeWidth="2.8" fill="#E0F2FE" fillOpacity="0.34">
          <circle cx="48" cy="42" r="9.5" />
          <circle cx="72" cy="42" r="9.5" />
          <line x1="57.5" y1="42" x2="62.5" y2="42" />
        </g>
      )}

      {showFullOverlays && loadout.glassesId === 'glasses-star-shades' && (
        <g transform="translate(0, 6)">
          <rect x="36" y="35" width="21" height="13" rx="4.5" fill="#0F172A" fillOpacity="0.88" stroke="#FBBF24" strokeWidth="2.3" />
          <rect x="63" y="35" width="21" height="13" rx="4.5" fill="#0F172A" fillOpacity="0.88" stroke="#FBBF24" strokeWidth="2.3" />
          <line x1="57" y1="40" x2="63" y2="40" stroke="#FBBF24" strokeWidth="2.6" />
          <polygon points="46.5,38 48,41 51,41.3 48.7,43.2 49.4,46 46.5,44.4 43.6,46 44.3,43.2 42,41.3 45,41" fill="#FEF08A" />
          <polygon points="73.5,38 75,41 78,41.3 75.7,43.2 76.4,46 73.5,44.4 70.6,46 71.3,43.2 69,41.3 72,41" fill="#FEF08A" />
        </g>
      )}

      {showFullOverlays && loadout.glassesId === 'glasses-cyber-visor' && (
        <g transform="translate(0, 6)">
          <rect
            x="34"
            y="34"
            width="52"
            height="15"
            rx="7.5"
            fill="#6366F1"
            fillOpacity="0.58"
            stroke="#BAE6FD"
            strokeWidth="2.2"
          />
          <line x1="42" y1="39" x2="54" y2="39" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
        </g>
      )}

      {/* Equipped Lower / Hand Accessories */}
      {showFullOverlays && loadout.accessoryId === 'acc-hero-scarf' && (
        <g>
          <path
            d="M28 95 Q60 105 92 95 L96 106 Q60 116 24 106 Z"
            fill="#F97316"
            stroke="#9A3412"
            strokeWidth="2"
          />
          <path d="M78 100 L94 116 L84 120 L70 104 Z" fill="#FB923C" stroke="#9A3412" strokeWidth="1.8" />
        </g>
      )}

      {showFullOverlays && loadout.accessoryId === 'acc-golden-medal' && (
        <g transform="translate(8, 80)">
          <path d="M12 0 L17 13 L22 0 Z" fill="#EF4444" stroke="#991B1B" strokeWidth="1.3" />
          <circle cx="17" cy="19" r="9.5" fill="url(#ov-gold)" stroke="#92400E" strokeWidth="2" />
          <polygon
            points="17,13 18.6,17 23,17.3 19.6,20 20.6,24 17,21.8 13.4,24 14.4,20 11,17.3 15.4,17"
            fill="#FFFBEB"
          />
        </g>
      )}

      {showFullOverlays && loadout.accessoryId === 'acc-magic-wand' && (
        <g transform="translate(94, 58)">
          <line x1="4" y1="48" x2="14" y2="12" stroke="#7C3AED" strokeWidth="4.2" strokeLinecap="round" />
          <line x1="5" y1="46" x2="13" y2="14" stroke="#C4B5FD" strokeWidth="1.4" strokeLinecap="round" />
          <polygon
            points="15,-2 18.2,6.5 27,7.2 20.2,12.8 22.2,21.5 15,16.5 7.8,21.5 9.8,12.8 3,7.2 11.8,6.5"
            fill="url(#ov-gold)"
            stroke="#B45309"
            strokeWidth="1.6"
          />
        </g>
      )}
    </svg>
  );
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
  const [imgError, setImgError] = useState(false);
  const item = AVATAR_CATALOG.find((a) => a.id === avatarId) || AVATAR_CATALOG[0];
  const outfitTheme = OUTFIT_THEMES[loadout.outfitId] || OUTFIT_THEMES['outfit-explorer'];
  const effectiveBorder =
    loadout.outfitId && loadout.outfitId !== 'outfit-explorer' ? outfitTheme.ring : color;

  const hasImage = Boolean(item.image) && !imgError;
  const radiusClass = size >= 96 ? 'rounded-[24px]' : size >= 64 ? 'rounded-2xl' : 'rounded-xl';

  return (
    <div
      style={{
        width: size,
        height: size,
      }}
      className={`relative shrink-0 select-none ${animated ? 'animate-pet-idle' : ''}`}
      title={item.nameVi}
    >
      {/* Framed 3D Portrait Container */}
      <div
        style={{
          borderColor: effectiveBorder,
          boxShadow:
            size >= 72
              ? `0 10px 24px -6px ${outfitTheme.glow}, 0 0 0 2px rgba(255,255,255,0.22) inset`
              : `0 4px 10px -2px ${outfitTheme.glow}`,
        }}
        className={`w-full h-full ${radiusClass} border-[3px] overflow-hidden bg-[#13264F] flex items-center justify-center relative`}
      >
        {hasImage && item.image ? (
          <img
            src={item.image}
            alt={item.nameVi}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover object-top"
          />
        ) : (
          <Fallback3DRobotOrCharacterSvg
            avatarId={avatarId}
            color={effectiveBorder}
            size={size}
            label={item.nameVi}
          />
        )}

        {/* Subtle glossy top bevel rim */}
        <div
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
          style={{
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.45), inset 0 -6px 14px rgba(15,23,42,0.25)',
          }}
        />
      </div>

      {/* Live Equipped Cosmetic Overlays */}
      <AvatarCosmeticOverlays loadout={loadout} size={size} />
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
  idle: 'Sẵn sàng chinh phục Tiếng Anh 4 cùng em!',
  happy: 'Tuyệt vời quá! Em trả lời chính xác rồi!',
  celebrate: 'Hoan hô! Em giỏi xuất sắc luôn!',
  encourage: 'Cố lên nhé, cùng thử lại nào!',
};

const FallbackPetSvg: React.FC<{ petId: PetId; label: string }> = ({ petId, label }) => {
  const accent =
    petId === 'baby-dragon'
      ? '#22C55E'
      : petId === 'magic-owl'
        ? '#7C3AED'
        : petId === 'little-fox'
          ? '#FB923C'
          : '#38BDF8';
  return (
    <svg viewBox="0 0 96 96" width="100%" height="100%" role="img" aria-label={label}>
      <rect width="96" height="96" fill="#0F1E3F" />
      <circle cx="48" cy="48" r="30" fill={accent} opacity="0.25" />
      <circle cx="48" cy="50" r="22" fill={accent} stroke="#FFFFFF" strokeWidth="2.5" />
      <circle cx="40" cy="46" r="3.5" fill="#0F172A" />
      <circle cx="56" cy="46" r="3.5" fill="#0F172A" />
      <circle cx="41.2" cy="44.8" r="1.2" fill="#FFFFFF" />
      <circle cx="57.2" cy="44.8" r="1.2" fill="#FFFFFF" />
      <path d="M42 56 Q48 61 54 56" fill="none" stroke="#0F172A" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
};

export const PetBadge: React.FC<{
  petId: PetId;
  size?: number;
  mood?: PetMood;
  petAccessoryId?: string;
  showSpeech?: boolean;
  darkSurface?: boolean;
}> = ({
  petId,
  size = 52,
  mood = 'idle',
  petAccessoryId = 'pet-acc-none',
  showSpeech = false,
  darkSurface = false,
}) => {
  const [imgError, setImgError] = useState(false);
  const pet = PET_CATALOG.find((p) => p.id === petId) || PET_CATALOG[0];
  const hasImage = Boolean(pet.image) && !imgError;

  const moodBorder =
    mood === 'celebrate'
      ? '#FBBF24'
      : mood === 'happy'
        ? '#34D399'
        : mood === 'encourage'
          ? '#38BDF8'
          : pet.accent;

  const moodGlow =
    mood === 'celebrate'
      ? 'rgba(251, 191, 36, 0.5)'
      : mood === 'happy'
        ? 'rgba(52, 211, 153, 0.45)'
        : mood === 'encourage'
          ? 'rgba(56, 189, 248, 0.42)'
          : `${pet.accent}44`;

  const radiusClass = size >= 96 ? 'rounded-[24px]' : size >= 64 ? 'rounded-2xl' : 'rounded-xl';

  return (
    <div className="inline-flex flex-col items-center gap-2 shrink-0">
      <div
        style={{ width: size, height: size }}
        className={`relative shrink-0 select-none ${MOOD_ANIMATION_CLASS[mood]}`}
        title={`${pet.nameVi} · ${MOOD_SPEECH_VI[mood]}`}
      >
        <div
          style={{
            borderColor: moodBorder,
            boxShadow: `0 10px 22px -6px ${moodGlow}`,
          }}
          className={`w-full h-full ${radiusClass} border-[3px] overflow-hidden bg-[#13264F] relative flex items-center justify-center`}
        >
          {hasImage && pet.image ? (
            <img
              src={pet.image}
              alt={pet.nameVi}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <FallbackPetSvg petId={petId} label={pet.nameVi} />
          )}

          <div
            className="pointer-events-none absolute inset-0 rounded-[inherit]"
            style={{
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.45), inset 0 -5px 12px rgba(15,23,42,0.22)',
            }}
          />
        </div>

        {/* Live 3D-Styled Pet Accessories & Mood Sparkles */}
        <svg
          viewBox="0 0 100 100"
          className="pointer-events-none absolute inset-0 w-full h-full overflow-visible z-10"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="pet-gold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="50%" stopColor="#FBBF24" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>
          </defs>

          {(mood === 'celebrate' || mood === 'happy') && (
            <g fill="#FDE047">
              <polygon points="8,14 10.5,19 16,20 11,23 12,28 8,25 4,28 5,23 0,20 5.5,19" />
              <polygon points="92,12 94,16 98.5,17 94.5,19.5 95.5,24 92,21.5 88.5,24 89.5,19.5 85.5,17 90,16" />
            </g>
          )}

          {petAccessoryId === 'pet-acc-crown' && (
            <g transform="translate(0, -10)">
              <path
                d="M32 20 L36 5 L45 14 L50 2 L55 14 L64 5 L68 20 Z"
                fill="url(#pet-gold)"
                stroke="#92400E"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <circle cx="50" cy="14" r="2.6" fill="#EF4444" />
            </g>
          )}

          {petAccessoryId === 'pet-acc-halo' && (
            <g transform="translate(0, -12)">
              <ellipse
                cx="50"
                cy="12"
                rx="24"
                ry="6.5"
                fill="none"
                stroke="#FEF08A"
                strokeWidth="4.5"
              />
              <ellipse
                cx="50"
                cy="12"
                rx="24"
                ry="6.5"
                fill="none"
                stroke="#F59E0B"
                strokeWidth="1.5"
              />
            </g>
          )}

          {petAccessoryId === 'pet-acc-bowtie' && (
            <g transform="translate(0, 6)">
              <polygon points="34,77 50,85 34,93" fill="#EF4444" stroke="#991B1B" strokeWidth="2" strokeLinejoin="round" />
              <polygon points="66,77 50,85 66,93" fill="#EF4444" stroke="#991B1B" strokeWidth="2" strokeLinejoin="round" />
              <circle cx="50" cy="85" r="5" fill="#FBBF24" stroke="#991B1B" strokeWidth="1.8" />
            </g>
          )}
        </svg>
      </div>

      {showSpeech && (
        <div
          className={`px-3 py-1.5 rounded-xl text-xs font-bold text-center max-w-[185px] leading-snug border ${
            darkSurface
              ? 'bg-[#172C57]/95 border-sky-400/30 text-sky-100 shadow-md'
              : 'bg-white border-slate-200 text-slate-700 shadow-sm'
          }`}
        >
          {MOOD_SPEECH_VI[mood]}
        </div>
      )}
    </div>
  );
};

/**
 * Glossy 3D-styled RPG workshop item artwork for every cosmetic in INVENTORY_CATALOG.
 */
export const CosmeticItemArtwork: React.FC<{
  itemId: string;
  size?: number;
}> = ({ itemId, size = 56 }) => {
  const uid = `ci-${itemId}-${size}`;

  return (
    <div
      style={{ width: size, height: size }}
      className="rounded-2xl bg-gradient-to-br from-[#13264F] to-[#1E3A8A] border border-sky-300/25 flex items-center justify-center shrink-0 shadow-inner overflow-hidden"
    >
      <svg viewBox="0 0 80 80" width={size} height={size} aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-gold`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="50%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
          <linearGradient id={`${uid}-purple`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#C084FC" />
            <stop offset="100%" stopColor="#6D28D9" />
          </linearGradient>
          <linearGradient id={`${uid}-sky`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#7DD3FC" />
            <stop offset="100%" stopColor="#0284C7" />
          </linearGradient>
          <linearGradient id={`${uid}-green`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6EE7B7" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
          <linearGradient id={`${uid}-orange`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FDBA74" />
            <stop offset="100%" stopColor="#EA580C" />
          </linearGradient>
        </defs>

        {/* Subtle ambient glow behind item */}
        <circle cx="40" cy="40" r="28" fill="#38BDF8" opacity="0.14" />

        {/* OUTFITS */}
        {itemId === 'outfit-explorer' && (
          <g>
            <path d="M22 26 L32 20 L40 27 L48 20 L58 26 L64 38 L55 42 L53 60 L27 60 L25 42 L16 38 Z" fill={`url(#${uid}-sky)`} stroke="#E0F2FE" strokeWidth="2" strokeLinejoin="round" />
            <polygon points="40,34 42,39 47,39.5 43,43 44,48 40,45.5 36,48 37,43 33,39.5 38,39" fill={`url(#${uid}-gold)`} />
          </g>
        )}
        {itemId === 'outfit-royal-cape' && (
          <g>
            <path d="M24 22 Q40 16 56 22 L66 60 Q40 66 14 60 Z" fill={`url(#${uid}-purple)`} stroke="#FBBF24" strokeWidth="2.4" strokeLinejoin="round" />
            <circle cx="40" cy="24" r="5" fill={`url(#${uid}-gold)`} stroke="#92400E" strokeWidth="1.5" />
            <circle cx="30" cy="46" r="2" fill="#FEF08A" />
            <circle cx="50" cy="42" r="2.2" fill="#FEF08A" />
          </g>
        )}
        {itemId === 'outfit-star-armor' && (
          <g>
            <path d="M24 22 L40 17 L56 22 L53 56 L40 64 L27 56 Z" fill={`url(#${uid}-green)`} stroke="#A7F3D0" strokeWidth="2.2" strokeLinejoin="round" />
            <polygon points="40,28 43,36 51,37 45,42 46.5,50 40,46 33.5,50 35,42 29,37 37,36" fill={`url(#${uid}-gold)`} />
          </g>
        )}
        {itemId === 'outfit-solar-jacket' && (
          <g>
            <path d="M20 26 L32 20 L40 28 L48 20 L60 26 L65 39 L55 43 L54 60 L26 60 L25 43 L15 39 Z" fill={`url(#${uid}-orange)`} stroke="#FEF08A" strokeWidth="2" strokeLinejoin="round" />
            <line x1="40" y1="28" x2="40" y2="60" stroke="#FEF08A" strokeWidth="2.2" />
          </g>
        )}

        {/* HATS */}
        {(itemId === 'hat-golden-crown' || itemId === 'pet-acc-crown') && (
          <g>
            <path d="M16 54 L22 24 L34 38 L40 18 L46 38 L58 24 L64 54 Z" fill={`url(#${uid}-gold)`} stroke="#92400E" strokeWidth="2.4" strokeLinejoin="round" />
            <circle cx="40" cy="44" r="4" fill="#EF4444" stroke="#FEF08A" strokeWidth="1.2" />
            <circle cx="27" cy="45" r="2.5" fill="#38BDF8" />
            <circle cx="53" cy="45" r="2.5" fill="#38BDF8" />
          </g>
        )}
        {itemId === 'hat-wizard-star' && (
          <g>
            <ellipse cx="40" cy="54" rx="28" ry="8" fill="#5B21B6" stroke="#FBBF24" strokeWidth="2" />
            <path d="M20 52 L40 14 L60 52 Z" fill={`url(#${uid}-purple)`} stroke="#FDE047" strokeWidth="1.8" />
            <polygon points="40,28 42.2,34 48.5,34.5 43.6,38.2 45,44 40,40.8 35,44 36.4,38.2 31.5,34.5 37.8,34" fill="#FEF08A" />
          </g>
        )}
        {itemId === 'hat-explorer-cap' && (
          <g>
            <path d="M18 48 C20 24 58 24 60 48 Z" fill={`url(#${uid}-sky)`} stroke="#E0F2FE" strokeWidth="2" />
            <path d="M16 48 Q42 42 68 51 Q50 58 16 48 Z" fill="#0369A1" stroke="#BAE6FD" strokeWidth="1.6" />
            <circle cx="39" cy="36" r="4" fill={`url(#${uid}-gold)`} />
          </g>
        )}
        {itemId === 'hat-scholar-beret' && (
          <g>
            <ellipse cx="40" cy="44" rx="26" ry="13" fill="#EC4899" stroke="#FBCFE8" strokeWidth="2.2" />
            <line x1="40" y1="31" x2="45" y2="23" stroke="#FBCFE8" strokeWidth="3" strokeLinecap="round" />
            <circle cx="52" cy="44" r="3.5" fill={`url(#${uid}-gold)`} />
          </g>
        )}

        {/* GLASSES */}
        {itemId === 'glasses-round-smart' && (
          <g stroke="#7DD3FC" strokeWidth="3.2" fill="#38BDF8" fillOpacity="0.28">
            <circle cx="26" cy="42" r="12" />
            <circle cx="54" cy="42" r="12" />
            <line x1="38" y1="42" x2="42" y2="42" />
          </g>
        )}
        {itemId === 'glasses-star-shades' && (
          <g>
            <rect x="12" y="31" width="24" height="17" rx="5" fill="#0F172A" stroke="#FBBF24" strokeWidth="2.5" />
            <rect x="44" y="31" width="24" height="17" rx="5" fill="#0F172A" stroke="#FBBF24" strokeWidth="2.5" />
            <line x1="36" y1="38" x2="44" y2="38" stroke="#FBBF24" strokeWidth="3" />
            <polygon points="24,34 25.5,38 29,38.3 26.2,40.5 27,44 24,42 21,44 21.8,40.5 19,38.3 22.5,38" fill="#FEF08A" />
            <polygon points="56,34 57.5,38 61,38.3 58.2,40.5 59,44 56,42 53,44 53.8,40.5 51,38.3 54.5,38" fill="#FEF08A" />
          </g>
        )}
        {itemId === 'glasses-cyber-visor' && (
          <g>
            <rect x="12" y="29" width="56" height="22" rx="11" fill={`url(#${uid}-purple)`} fillOpacity="0.85" stroke="#BAE6FD" strokeWidth="2.5" />
            <line x1="22" y1="36" x2="38" y2="36" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.85" />
          </g>
        )}

        {/* ACCESSORIES */}
        {itemId === 'acc-hero-scarf' && (
          <g>
            <rect x="16" y="28" width="48" height="14" rx="7" fill={`url(#${uid}-orange)`} stroke="#FEF08A" strokeWidth="2" />
            <path d="M44 38 L58 62 L46 66 L35 42 Z" fill="#F97316" stroke="#FEF08A" strokeWidth="1.8" />
          </g>
        )}
        {itemId === 'acc-angel-wings' && (
          <g>
            <path d="M36 46 C12 36 12 18 32 30 C22 38 24 50 36 56 Z" fill="#FFFFFF" stroke="#38BDF8" strokeWidth="2.2" />
            <path d="M44 46 C68 36 68 18 48 30 C58 38 56 50 44 56 Z" fill="#FFFFFF" stroke="#38BDF8" strokeWidth="2.2" />
          </g>
        )}
        {itemId === 'acc-magic-wand' && (
          <g>
            <line x1="20" y1="62" x2="48" y2="32" stroke="#C084FC" strokeWidth="4.5" strokeLinecap="round" />
            <polygon points="52,14 55.5,23 65,24 57.5,30 59.5,39 52,34 44.5,39 46.5,30 39,24 48.5,23" fill={`url(#${uid}-gold)`} stroke="#92400E" strokeWidth="1.6" />
          </g>
        )}
        {itemId === 'acc-golden-medal' && (
          <g>
            <path d="M30 16 L40 36 L50 16 Z" fill="#EF4444" stroke="#FCA5A5" strokeWidth="1.5" />
            <circle cx="40" cy="46" r="15" fill={`url(#${uid}-gold)`} stroke="#FEF08A" strokeWidth="2.2" />
            <polygon points="40,36 42.5,42.5 49,43 44,47.2 45.5,53.5 40,50 34.5,53.5 36,47.2 31,43 37.5,42.5" fill="#FFFBEB" />
          </g>
        )}

        {/* PET ACCESSORIES */}
        {itemId === 'pet-acc-bowtie' && (
          <g>
            <polygon points="16,26 40,40 16,54" fill="#EF4444" stroke="#FCA5A5" strokeWidth="2" strokeLinejoin="round" />
            <polygon points="64,26 40,40 64,54" fill="#EF4444" stroke="#FCA5A5" strokeWidth="2" strokeLinejoin="round" />
            <circle cx="40" cy="40" r="7" fill={`url(#${uid}-gold)`} stroke="#991B1B" strokeWidth="2" />
          </g>
        )}
        {itemId === 'pet-acc-halo' && (
          <g>
            <ellipse cx="40" cy="40" rx="24" ry="9" fill="none" stroke="#FEF08A" strokeWidth="5.5" />
            <ellipse cx="40" cy="40" rx="24" ry="9" fill="none" stroke="#F59E0B" strokeWidth="2" />
          </g>
        )}

        {/* STARTER / DEFAULT NONE ITEMS */}
        {(itemId === 'hat-none' ||
          itemId === 'glasses-none' ||
          itemId === 'acc-none' ||
          itemId === 'pet-acc-none') && (
          <g>
            <circle cx="40" cy="40" r="18" fill="none" stroke="#93C5FD" strokeWidth="2.5" strokeDasharray="5 4" />
            <polygon points="40,29 42.5,36 49.5,36.5 44,41 45.5,48 40,44.2 34.5,48 36,41 30.5,36.5 37.5,36" fill="#BAE6FD" />
          </g>
        )}
      </svg>
    </div>
  );
};
