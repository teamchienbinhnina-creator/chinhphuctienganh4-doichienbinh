import React, { useState } from 'react';
import type { AvatarId, AvatarLoadout, PetId, PetMood } from '../types/curriculum';
import { AVATAR_CATALOG, EQUIPMENT_ITEM_IMAGES, PET_CATALOG } from '../data/assets';
import { DEFAULT_AVATAR_LOADOUT, isNoneInventoryItem } from '../data/gamificationCatalog';
import { SmartLazyImage } from './SmartLazyImage';

const OUTFIT_THEMES: Record<
  string,
  { ring: string; glow: string; badgeBg: string; labelVi: string }
> = {
  'outfit-none': {
    ring: '#38BDF8',
    glow: 'rgba(56, 189, 248, 0.3)',
    badgeBg: '#0F1E3F',
    labelVi: 'Nguyên bản',
  },
  'outfit-explorer': {
    ring: '#38BDF8',
    glow: 'rgba(56, 189, 248, 0.38)',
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
  const outfitTheme = OUTFIT_THEMES[loadout.outfitId] || OUTFIT_THEMES['outfit-none'];
  const effectiveBorder =
    loadout.outfitId && loadout.outfitId !== 'outfit-none' && loadout.outfitId !== 'outfit-explorer'
      ? outfitTheme.ring
      : color;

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
          <SmartLazyImage
            src={item.image}
            alt={item.nameVi}
            priority={size <= 48 ? 'auto' : 'low'}
            placeholderTone="dark"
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
  idle: 'Sẵn sàng chinh phục Tiếng Anh cùng em!',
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
            <SmartLazyImage
              src={pet.image}
              alt={pet.nameVi}
              priority="low"
              placeholderTone="dark"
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
 * 3D Pixar-styled Warrior Equipment & Inventory artwork on a unified luminous
 * royal-blue rune pedestal stage. Uses generated 3D Pixar renders for flagship
 * items and sculpted volumetric 3D pedestal illustrations for all other items.
 */
export const CosmeticItemArtwork: React.FC<{
  itemId: string;
  size?: number;
  fill?: boolean;
  label?: string;
}> = ({ itemId, size = 56, fill = false, label }) => {
  const [imgError, setImgError] = useState(false);
  const generatedSrc = EQUIPMENT_ITEM_IMAGES[itemId];
  const showGeneratedImg = Boolean(generatedSrc) && !imgError;
  const isNone = isNoneInventoryItem(itemId);
  const uid = `ci3d-${itemId}-${fill ? 'fill' : size}`;

  const containerStyle = fill ? undefined : { width: size, height: size };
  const containerClasses = fill
    ? 'w-full h-full relative overflow-hidden bg-[#08122B] flex items-center justify-center'
    : 'rounded-2xl relative overflow-hidden bg-[#08122B] border border-sky-300/30 flex items-center justify-center shrink-0 shadow-inner';

  if (showGeneratedImg && generatedSrc) {
    return (
      <div style={containerStyle} className={containerClasses}>
        <SmartLazyImage
          src={generatedSrc}
          alt={label || itemId}
          priority="low"
          rootMargin="220px 0px"
          placeholderTone="dark"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.22), inset 0 -16px 26px rgba(6,13,36,0.35)',
          }}
        />
      </div>
    );
  }

  return (
    <div style={containerStyle} className={containerClasses}>
      <svg
        viewBox="0 0 160 160"
        className="w-full h-full"
        role={label ? 'img' : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
      >
        <defs>
          {/* Deep Twilight Starry Sky matching the 3D Pixar Warrior & Gear renders */}
          <radialGradient id={`${uid}-bg`} cx="50%" cy="38%" r="72%">
            <stop offset="0%" stopColor="#1B3C82" />
            <stop offset="52%" stopColor="#0E204D" />
            <stop offset="100%" stopColor="#060D24" />
          </radialGradient>

          {/* Pedestal energy beam & ring */}
          <radialGradient id={`${uid}-beam`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.65" />
            <stop offset="55%" stopColor="#2563EB" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#1E3A8A" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${uid}-ped-top`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="50%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>
          <linearGradient id={`${uid}-ped-side`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#172554" />
            <stop offset="48%" stopColor="#1E40AF" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>

          {/* 3D Brushed Metallic Gold */}
          <linearGradient id={`${uid}-gold`} x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor="#FEF9C3" />
            <stop offset="28%" stopColor="#FDE047" />
            <stop offset="65%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#92400E" />
          </linearGradient>

          {/* 3D Royal Sapphire Blue */}
          <linearGradient id={`${uid}-cobalt`} x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor="#93C5FD" />
            <stop offset="35%" stopColor="#3B82F6" />
            <stop offset="72%" stopColor="#1D4ED8" />
            <stop offset="100%" stopColor="#1E3A8A" />
          </linearGradient>

          {/* 3D Sky Azure */}
          <linearGradient id={`${uid}-sky`} x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor="#E0F2FE" />
            <stop offset="32%" stopColor="#38BDF8" />
            <stop offset="75%" stopColor="#0284C7" />
            <stop offset="100%" stopColor="#075985" />
          </linearGradient>

          {/* 3D Solar Amber-Orange */}
          <linearGradient id={`${uid}-solar`} x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="30%" stopColor="#FB923C" />
            <stop offset="72%" stopColor="#EA580C" />
            <stop offset="100%" stopColor="#7C2D12" />
          </linearGradient>

          {/* 3D Royal Crimson-Rose */}
          <linearGradient id={`${uid}-rose`} x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor="#FBCFE8" />
            <stop offset="32%" stopColor="#EC4899" />
            <stop offset="72%" stopColor="#BE185D" />
            <stop offset="100%" stopColor="#701A3E" />
          </linearGradient>

          {/* 3D Ruby Red */}
          <linearGradient id={`${uid}-crimson`} x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor="#FCA5A5" />
            <stop offset="32%" stopColor="#EF4444" />
            <stop offset="72%" stopColor="#B91C1C" />
            <stop offset="100%" stopColor="#7F1D1D" />
          </linearGradient>

          {/* 3D Cyber Amethyst */}
          <linearGradient id={`${uid}-violet`} x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor="#E9D5FF" />
            <stop offset="30%" stopColor="#8B5CF6" />
            <stop offset="72%" stopColor="#5B21B6" />
            <stop offset="100%" stopColor="#2E1065" />
          </linearGradient>

          {/* 3D Glass Lens Sheen */}
          <linearGradient id={`${uid}-glass`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.68" />
            <stop offset="38%" stopColor="#7DD3FC" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#0284C7" stopOpacity="0.52" />
          </linearGradient>

          <filter id={`${uid}-shadow`} x="-25%" y="-25%" width="150%" height="150%">
            <feDropShadow dx="0" dy="8" stdDeviation="5.5" floodColor="#020617" floodOpacity="0.6" />
          </filter>
        </defs>

        {/* Twilight Starry Sky Backdrop */}
        <rect width="160" height="160" fill={`url(#${uid}-bg)`} />

        {/* Soft ambient sky stars */}
        <g fill="#FFFFFF">
          <circle cx="24" cy="24" r="1.4" opacity="0.7" />
          <circle cx="134" cy="28" r="1.6" opacity="0.8" />
          <circle cx="38" cy="52" r="1" opacity="0.55" />
          <circle cx="122" cy="56" r="1.1" opacity="0.6" />
          <circle cx="19" cy="84" r="1.2" opacity="0.45" />
          <circle cx="142" cy="78" r="1.3" opacity="0.55" />
          <circle cx="80" cy="18" r="1.2" opacity="0.7" />
        </g>
        <g fill="#FEF08A" opacity="0.85">
          <polygon points="28,34 29.4,37.4 33,38 29.4,38.6 28,42 26.6,38.6 23,38 26.6,37.4" />
          <polygon points="131,42 132.2,44.8 135,45.2 132.2,45.6 131,48.5 129.8,45.6 127,45.2 129.8,44.8" />
        </g>

        {/* Luminous Upward Energy Beam */}
        <ellipse cx="80" cy="92" rx="52" ry="44" fill={`url(#${uid}-beam)`} />

        {/* 3D Glowing Royal-Blue Rune Pedestal */}
        <g>
          <ellipse cx="80" cy="142" rx="58" ry="12" fill="#020617" opacity="0.55" />
          <path
            d="M28 130 L28 139 A52 13 0 0 0 132 139 L132 130 Z"
            fill={`url(#${uid}-ped-side)`}
            stroke="#3B82F6"
            strokeWidth="1.2"
          />
          <ellipse
            cx="80"
            cy="130"
            rx="52"
            ry="13"
            fill={`url(#${uid}-ped-top)`}
            stroke="#93C5FD"
            strokeWidth="2"
          />
          <ellipse
            cx="80"
            cy="130"
            rx="38"
            ry="8.5"
            fill="none"
            stroke="#BAE6FD"
            strokeWidth="1.4"
            strokeDasharray="6 4"
            opacity="0.85"
          />
          <ellipse cx="80" cy="130" rx="22" ry="4.5" fill="#7DD3FC" opacity="0.32" />
        </g>

        {/* ===================== 3D SCULPTED EQUIPMENT MODELS ===================== */}
        <g filter={`url(#${uid}-shadow)`}>
          {/* OUTFIT: Classic Explorer Blue-Gold Tunic */}
          {itemId === 'outfit-explorer' && (
            <g>
              {/* Shoulder pauldrons */}
              <ellipse cx="42" cy="54" rx="14" ry="11" fill={`url(#${uid}-cobalt)`} stroke={`url(#${uid}-gold)`} strokeWidth="2.8" />
              <ellipse cx="118" cy="54" rx="14" ry="11" fill={`url(#${uid}-cobalt)`} stroke={`url(#${uid}-gold)`} strokeWidth="2.8" />
              {/* Main sculpted chest tunic */}
              <path
                d="M44 46 L62 36 Q80 44 98 36 L116 46 L124 72 L106 78 L103 114 Q80 124 57 114 L54 78 L36 72 Z"
                fill={`url(#${uid}-cobalt)`}
                stroke={`url(#${uid}-gold)`}
                strokeWidth="3"
                strokeLinejoin="round"
              />
              {/* Collar & neck */}
              <path d="M62 36 Q80 48 98 36 Q80 28 62 36 Z" fill="#172554" stroke={`url(#${uid}-gold)`} strokeWidth="2.4" />
              {/* Utility explorer belt with pouches */}
              <rect x="55" y="92" width="50" height="10" rx="4" fill="#78350F" stroke={`url(#${uid}-gold)`} strokeWidth="1.8" />
              <rect x="74" y="90" width="12" height="14" rx="3" fill={`url(#${uid}-gold)`} />
              {/* Glowing 3D chest star emblem */}
              <polygon
                points="80,52 84.5,63 96.5,64 87.2,71.5 90,83 80,76.8 70,83 72.8,71.5 63.5,64 75.5,63"
                fill={`url(#${uid}-gold)`}
                stroke="#92400E"
                strokeWidth="1.5"
              />
              {/* Specular gloss */}
              <path d="M52 52 Q62 46 70 50" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.45" fill="none" />
            </g>
          )}

          {/* OUTFIT: Solar Adventurer Jacket */}
          {itemId === 'outfit-solar-jacket' && (
            <g>
              <path
                d="M42 46 L60 36 Q80 44 100 36 L118 46 L128 74 L110 80 L106 114 Q80 123 54 114 L50 80 L32 74 Z"
                fill={`url(#${uid}-solar)`}
                stroke={`url(#${uid}-gold)`}
                strokeWidth="3"
                strokeLinejoin="round"
              />
              {/* Royal navy inner collar & zip seam */}
              <path d="M61 37 Q80 51 99 37 L91 58 L80 65 L69 58 Z" fill={`url(#${uid}-cobalt)`} stroke={`url(#${uid}-gold)`} strokeWidth="2" />
              <line x1="80" y1="65" x2="80" y2="117" stroke={`url(#${uid}-gold)`} strokeWidth="3.2" />
              {/* Sunburst shoulder stripes */}
              <path d="M40 56 L55 62" stroke="#FEF08A" strokeWidth="3" strokeLinecap="round" />
              <path d="M120 56 L105 62" stroke="#FEF08A" strokeWidth="3" strokeLinecap="round" />
              {/* Chest sun medallion */}
              <circle cx="96" cy="74" r="9" fill={`url(#${uid}-gold)`} stroke="#9A3412" strokeWidth="1.8" />
              <circle cx="96" cy="74" r="4.5" fill="#FEF9C3" />
              <path d="M49 50 Q58 45 64 49" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" opacity="0.5" fill="none" />
            </g>
          )}

          {/* HAT: Sky Island Explorer Cap */}
          {itemId === 'hat-explorer-cap' && (
            <g>
              {/* 3D Curved Visor */}
              <path
                d="M36 90 Q86 78 136 96 Q104 114 36 90 Z"
                fill={`url(#${uid}-cobalt)`}
                stroke={`url(#${uid}-gold)`}
                strokeWidth="2.6"
                strokeLinejoin="round"
              />
              {/* 3D Rounded Cap Crown */}
              <path
                d="M36 90 C36 44 112 42 114 88 Q76 96 36 90 Z"
                fill={`url(#${uid}-sky)`}
                stroke={`url(#${uid}-gold)`}
                strokeWidth="2.8"
                strokeLinejoin="round"
              />
              {/* Center seam & top golden button */}
              <path d="M75 48 Q84 68 82 90" fill="none" stroke="#E0F2FE" strokeWidth="1.8" opacity="0.6" />
              <circle cx="75" cy="46" r="5" fill={`url(#${uid}-gold)`} stroke="#92400E" strokeWidth="1.5" />
              {/* Golden Winged Star Crest */}
              <circle cx="76" cy="71" r="11" fill="#172554" stroke={`url(#${uid}-gold)`} strokeWidth="2.2" />
              <polygon
                points="76,63 78.3,68.5 84,69 79.6,72.8 81,78.5 76,75.3 71,78.5 72.4,72.8 68,69 73.7,68.5"
                fill={`url(#${uid}-gold)`}
              />
              <path d="M48 64 Q58 53 68 52" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.5" fill="none" />
            </g>
          )}

          {/* HAT: Scholar Beret */}
          {itemId === 'hat-scholar-beret' && (
            <g>
              {/* Stem */}
              <path d="M78 52 Q82 38 92 34" fill="none" stroke={`url(#${uid}-gold)`} strokeWidth="4.5" strokeLinecap="round" />
              {/* Velvet sculpted beret body */}
              <path
                d="M28 84 C26 52 134 44 134 78 C134 98 96 104 72 102 C46 100 30 96 28 84 Z"
                fill={`url(#${uid}-rose)`}
                stroke={`url(#${uid}-gold)`}
                strokeWidth="2.8"
              />
              {/* Bottom gold-trimmed headband */}
              <path
                d="M42 94 Q80 106 118 92 L114 103 Q80 115 46 103 Z"
                fill="#4C0519"
                stroke={`url(#${uid}-gold)`}
                strokeWidth="2.2"
              />
              {/* Golden scholar star pin */}
              <circle cx="106" cy="78" r="10.5" fill={`url(#${uid}-gold)`} stroke="#831843" strokeWidth="2" />
              <polygon
                points="106,71 108,75.5 113,76 109.2,79 110.3,84 106,81.4 101.7,84 102.8,79 99,76 104,75.5"
                fill="#FFFBEB"
              />
              <path d="M46 66 Q66 55 88 56" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" opacity="0.42" fill="none" />
            </g>
          )}

          {/* GLASSES: Smart Round Glasses */}
          {itemId === 'glasses-round-smart' && (
            <g>
              {/* Temple arms in perspective */}
              <path d="M26 78 L36 62 L52 64" fill="none" stroke={`url(#${uid}-gold)`} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M134 78 L124 62 L108 64" fill="none" stroke={`url(#${uid}-gold)`} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
              {/* Glowing lenses */}
              <circle cx="52" cy="84" r="24" fill={`url(#${uid}-glass)`} stroke={`url(#${uid}-gold)`} strokeWidth="5.5" />
              <circle cx="108" cy="84" r="24" fill={`url(#${uid}-glass)`} stroke={`url(#${uid}-gold)`} strokeWidth="5.5" />
              {/* Inner azure metallic bezel */}
              <circle cx="52" cy="84" r="20.5" fill="none" stroke="#38BDF8" strokeWidth="2.2" />
              <circle cx="108" cy="84" r="20.5" fill="none" stroke="#38BDF8" strokeWidth="2.2" />
              {/* Nose bridge */}
              <path d="M76 80 Q80 73 84 80" fill="none" stroke={`url(#${uid}-gold)`} strokeWidth="5" strokeLinecap="round" />
              {/* Specular lens glints */}
              <path d="M39 74 Q45 67 54 68" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" opacity="0.85" fill="none" />
              <path d="M95 74 Q101 67 110 68" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" opacity="0.85" fill="none" />
            </g>
          )}

          {/* GLASSES: Star Shades */}
          {itemId === 'glasses-star-shades' && (
            <g>
              {/* Arms */}
              <path d="M22 76 L34 60 L50 62" fill="none" stroke={`url(#${uid}-gold)`} strokeWidth="4.2" strokeLinecap="round" />
              <path d="M138 76 L126 60 L110 62" fill="none" stroke={`url(#${uid}-gold)`} strokeWidth="4.2" strokeLinecap="round" />
              {/* Dark sapphire glossy shades framed in thick gold */}
              <rect x="24" y="64" width="48" height="36" rx="12" fill="#0F172A" stroke={`url(#${uid}-gold)`} strokeWidth="5" />
              <rect x="88" y="64" width="48" height="36" rx="12" fill="#0F172A" stroke={`url(#${uid}-gold)`} strokeWidth="5" />
              <path d="M72 78 Q80 72 88 78" fill="none" stroke={`url(#${uid}-gold)`} strokeWidth="5.5" strokeLinecap="round" />
              {/* Radiant golden stars reflected inside lenses */}
              <polygon
                points="48,71 51,78.5 59,79.2 53,84.4 54.8,92 48,87.8 41.2,92 43,84.4 37,79.2 45,78.5"
                fill={`url(#${uid}-gold)`}
              />
              <polygon
                points="112,71 115,78.5 123,79.2 117,84.4 118.8,92 112,87.8 105.2,92 107,84.4 101,79.2 109,78.5"
                fill={`url(#${uid}-gold)`}
              />
              <line x1="32" y1="71" x2="40" y2="71" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.65" />
              <line x1="96" y1="71" x2="104" y2="71" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.65" />
            </g>
          )}

          {/* GLASSES: Cyber Explorer Visor */}
          {itemId === 'glasses-cyber-visor' && (
            <g>
              {/* Side tech pods */}
              <rect x="18" y="68" width="16" height="28" rx="6" fill={`url(#${uid}-cobalt)`} stroke={`url(#${uid}-gold)`} strokeWidth="2.4" />
              <rect x="126" y="68" width="16" height="28" rx="6" fill={`url(#${uid}-cobalt)`} stroke={`url(#${uid}-gold)`} strokeWidth="2.4" />
              {/* Curved futuristic visor shield */}
              <path
                d="M28 66 Q80 54 132 66 L128 96 Q80 108 32 96 Z"
                fill={`url(#${uid}-violet)`}
                stroke="#BAE6FD"
                strokeWidth="3.5"
                strokeLinejoin="round"
              />
              {/* Holographic HUD horizon & gloss */}
              <path d="M40 74 Q80 65 120 74" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" opacity="0.72" fill="none" />
              <path d="M48 88 L64 88 M72 88 L112 88" stroke="#7DD3FC" strokeWidth="2.4" strokeLinecap="round" opacity="0.85" />
              <circle cx="26" cy="82" r="3.2" fill="#38BDF8" />
              <circle cx="134" cy="82" r="3.2" fill="#38BDF8" />
            </g>
          )}

          {/* ACCESSORY: Warrior Scarf */}
          {itemId === 'acc-hero-scarf' && (
            <g>
              {/* Flowing tail */}
              <path
                d="M84 74 C106 86 122 100 128 118 L104 124 C96 106 86 92 72 84 Z"
                fill={`url(#${uid}-solar)`}
                stroke={`url(#${uid}-gold)`}
                strokeWidth="2.6"
                strokeLinejoin="round"
              />
              {/* Golden trim stripes on scarf tail */}
              <path d="M100 112 L122 107" stroke="#FEF08A" strokeWidth="3.2" strokeLinecap="round" />
              {/* Sculpted 3D wrapped neck loop */}
              <path
                d="M34 62 C34 46 126 46 126 62 C126 84 96 90 80 90 C64 90 34 84 34 62 Z"
                fill={`url(#${uid}-crimson)`}
                stroke={`url(#${uid}-gold)`}
                strokeWidth="2.8"
              />
              <ellipse cx="80" cy="60" rx="34" ry="11" fill="#450A0A" stroke={`url(#${uid}-gold)`} strokeWidth="2" />
              {/* Central golden star clasp */}
              <circle cx="80" cy="84" r="11" fill={`url(#${uid}-gold)`} stroke="#9A3412" strokeWidth="2" />
              <polygon
                points="80,76.5 82.2,81.5 87.5,82 83.4,85.4 84.6,90.5 80,87.8 75.4,90.5 76.6,85.4 72.5,82 77.8,81.5"
                fill="#FFFBEB"
              />
            </g>
          )}

          {/* ACCESSORY: Golden Honor Medal */}
          {itemId === 'acc-golden-medal' && (
            <g>
              {/* Sculpted Royal Ribbon */}
              <path d="M52 24 L74 72 L86 72 L108 24 L90 24 L80 50 L70 24 Z" fill={`url(#${uid}-crimson)`} stroke={`url(#${uid}-gold)`} strokeWidth="2.4" strokeLinejoin="round" />
              <path d="M62 24 L80 62 L98 24" fill="none" stroke={`url(#${uid}-cobalt)`} strokeWidth="5" opacity="0.85" />
              {/* Outer ornate golden ring */}
              <circle cx="80" cy="90" r="30" fill={`url(#${uid}-gold)`} stroke="#FEF9C3" strokeWidth="2.6" />
              <circle cx="80" cy="90" r="23" fill={`url(#${uid}-cobalt)`} stroke={`url(#${uid}-gold)`} strokeWidth="2.4" />
              {/* Sculpted central star */}
              <polygon
                points="80,72 85,84 98,85 88,93 91,106 80,99 69,106 72,93 62,85 75,84"
                fill={`url(#${uid}-gold)`}
                stroke="#92400E"
                strokeWidth="1.4"
              />
              <path d="M62 76 Q70 67 82 67" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" opacity="0.55" fill="none" />
            </g>
          )}

          {/* PET ACCESSORY: Red Bowtie */}
          {itemId === 'pet-acc-bowtie' && (
            <g>
              {/* Left sculpted wing */}
              <path
                d="M78 80 L30 52 C22 68 22 92 30 108 Z"
                fill={`url(#${uid}-crimson)`}
                stroke={`url(#${uid}-gold)`}
                strokeWidth="2.8"
                strokeLinejoin="round"
              />
              {/* Right sculpted wing */}
              <path
                d="M82 80 L130 52 C138 68 138 92 130 108 Z"
                fill={`url(#${uid}-crimson)`}
                stroke={`url(#${uid}-gold)`}
                strokeWidth="2.8"
                strokeLinejoin="round"
              />
              {/* Soft fabric fold shadows */}
              <path d="M40 74 L68 79 M40 86 L68 81" stroke="#7F1D1D" strokeWidth="2.2" strokeLinecap="round" opacity="0.55" />
              <path d="M120 74 L92 79 M120 86 L92 81" stroke="#7F1D1D" strokeWidth="2.2" strokeLinecap="round" opacity="0.55" />
              {/* Golden knot with star gem */}
              <rect x="69" y="67" width="22" height="26" rx="9" fill={`url(#${uid}-gold)`} stroke="#92400E" strokeWidth="2.2" />
              <polygon
                points="80,73 82,77.8 87,78.3 83.2,81.4 84.3,86.2 80,83.6 75.7,86.2 76.8,81.4 73,78.3 78,77.8"
                fill="#FFFBEB"
              />
            </g>
          )}

          {/* PET ACCESSORY: Star Halo */}
          {itemId === 'pet-acc-halo' && (
            <g>
              {/* Outer luminous aura */}
              <ellipse cx="80" cy="76" rx="50" ry="18" fill="none" stroke="#FDE047" strokeWidth="14" opacity="0.22" />
              {/* Sculpted golden ring */}
              <ellipse cx="80" cy="76" rx="46" ry="15" fill="none" stroke={`url(#${uid}-gold)`} strokeWidth="9" />
              <ellipse cx="80" cy="74" rx="46" ry="15" fill="none" stroke="#FEF9C3" strokeWidth="2.4" opacity="0.9" />
              {/* Floating mini guardian stars */}
              <polygon
                points="80,46 83,54 91.5,54.8 85,60 87,68 80,63.5 73,68 75,60 68.5,54.8 77,54"
                fill={`url(#${uid}-gold)`}
                stroke="#92400E"
                strokeWidth="1.2"
              />
              <polygon points="36,56 38,61 43,61.5 39,64.8 40.2,70 36,67 31.8,70 33,64.8 29,61.5 34,61" fill="#FEF08A" />
              <polygon points="124,56 126,61 131,61.5 127,64.8 128.2,70 124,67 119.8,70 121,64.8 117,61.5 122,61" fill="#FEF08A" />
            </g>
          )}

          {/* NONE / UNEQUIPPED EMPTY RUNE PEDESTAL */}
          {isNone && (
            <g>
              <circle
                cx="80"
                cy="74"
                r="30"
                fill="#0F2352"
                fillOpacity="0.65"
                stroke="#7DD3FC"
                strokeWidth="2.8"
                strokeDasharray="7 5"
              />
              <circle cx="80" cy="74" r="21" fill="none" stroke="#38BDF8" strokeWidth="1.5" opacity="0.55" />
              <line x1="65" y1="89" x2="95" y2="59" stroke="#BAE6FD" strokeWidth="4.2" strokeLinecap="round" />
              <polygon
                points="80,48 82,53 87,53.5 83,56.5 84.2,61.5 80,58.8 75.8,61.5 77,56.5 73,53.5 78,53"
                fill={`url(#${uid}-gold)`}
                opacity="0.85"
              />
            </g>
          )}
        </g>
      </svg>
    </div>
  );
};
