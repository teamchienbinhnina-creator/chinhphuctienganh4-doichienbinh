import React, { useState } from 'react';
import type { AvatarId, PetId } from '../types/curriculum';
import { AVATAR_CATALOG, PET_CATALOG } from '../data/assets';

export const AvatarBadge: React.FC<{
  avatarId: AvatarId;
  color?: string;
  size?: number;
}> = ({ avatarId, color = '#38BDF8', size = 48 }) => {
  const [imgError, setImgError] = useState(false);
  const item = AVATAR_CATALOG.find((a) => a.id === avatarId) || AVATAR_CATALOG[0];

  if (item.image && !imgError) {
    return (
      <div
        style={{ width: size, height: size, borderColor: color }}
        className="rounded-2xl overflow-hidden border-2 bg-sky-100 shrink-0 shadow-sm"
      >
        <img
          src={item.image}
          alt={item.nameVi}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      style={{ width: size, height: size, borderColor: color, backgroundColor: `${color}22` }}
      className="rounded-2xl border-2 flex items-center justify-center shrink-0 overflow-hidden shadow-sm"
    >
      <svg viewBox="0 0 64 64" width={size - 4} height={size - 4} aria-label={item.nameVi}>
        <circle cx="32" cy="36" r="18" fill="#FDE68A" stroke="#1E293B" strokeWidth="2.5" />
        {/* Eyes */}
        <circle cx="25" cy="35" r="2.8" fill="#0F172A" />
        <circle cx="39" cy="35" r="2.8" fill="#0F172A" />
        <circle cx="26" cy="34" r="1" fill="#FFFFFF" />
        <circle cx="40" cy="34" r="1" fill="#FFFFFF" />
        {/* Smile */}
        <path d="M26 42 Q32 47 38 42" fill="none" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
        {/* Role-specific hat/helmet */}
        {avatarId === 'wizard' && (
          <path d="M12 24 L32 4 L52 24 Z" fill="#7C3AED" stroke="#4C1D95" strokeWidth="2.5" />
        )}
        {avatarId === 'knight' && (
          <path d="M14 26 Q32 8 50 26 L48 31 L16 31 Z" fill="#94A3B8" stroke="#334155" strokeWidth="2.5" />
        )}
        {avatarId === 'robot' && (
          <>
            <rect x="16" y="16" width="32" height="12" rx="4" fill="#38BDF8" stroke="#0369A1" strokeWidth="2.5" />
            <line x1="32" y1="16" x2="32" y2="8" stroke="#0369A1" strokeWidth="3" />
            <circle cx="32" cy="7" r="3.5" fill="#FBBF24" />
          </>
        )}
        {avatarId === 'space-explorer' && (
          <circle cx="32" cy="35" r="24" fill="none" stroke="#38BDF8" strokeWidth="3.5" />
        )}
        {(avatarId === 'explorer-boy' || avatarId === 'explorer-girl') && (
          <path d="M14 24 Q32 10 50 24 Z" fill={color} stroke="#0F172A" strokeWidth="2" />
        )}
      </svg>
    </div>
  );
};

export const PetBadge: React.FC<{
  petId: PetId;
  size?: number;
  mood?: 'idle' | 'happy' | 'encourage';
}> = ({ petId, size = 52, mood = 'idle' }) => {
  const [imgError, setImgError] = useState(false);
  const pet = PET_CATALOG.find((p) => p.id === petId) || PET_CATALOG[0];

  const moodRing =
    mood === 'happy'
      ? 'ring-2 ring-emerald-400 scale-105'
      : mood === 'encourage'
        ? 'ring-2 ring-amber-400'
        : '';

  if (pet.image && !imgError) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`rounded-2xl overflow-hidden border-2 border-emerald-300 bg-sky-50 shrink-0 transition-transform ${moodRing}`}
        title={pet.nameVi}
      >
        <img
          src={pet.image}
          alt={pet.nameVi}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      style={{ width: size, height: size, borderColor: pet.accent, backgroundColor: `${pet.accent}18` }}
      className={`rounded-2xl border-2 flex items-center justify-center shrink-0 transition-transform ${moodRing}`}
      title={pet.nameVi}
    >
      <svg viewBox="0 0 64 64" width={size - 4} height={size - 4} aria-label={pet.nameVi}>
        {petId === 'magic-owl' && (
          <>
            <ellipse cx="32" cy="36" rx="18" ry="20" fill="#7C3AED" stroke="#4C1D95" strokeWidth="2.5" />
            <circle cx="24" cy="31" r="6" fill="#FFFFFF" />
            <circle cx="40" cy="31" r="6" fill="#FFFFFF" />
            <circle cx="24" cy="31" r="2.8" fill="#0F172A" />
            <circle cx="40" cy="31" r="2.8" fill="#0F172A" />
            <polygon points="32,35 28,41 36,41" fill="#FBBF24" />
          </>
        )}
        {petId === 'little-fox' && (
          <>
            <polygon points="15,16 26,26 17,32" fill="#FB923C" stroke="#C2410C" strokeWidth="2" />
            <polygon points="49,16 38,26 47,32" fill="#FB923C" stroke="#C2410C" strokeWidth="2" />
            <circle cx="32" cy="36" r="16" fill="#FB923C" stroke="#C2410C" strokeWidth="2.5" />
            <circle cx="26" cy="34" r="2.5" fill="#0F172A" />
            <circle cx="38" cy="34" r="2.5" fill="#0F172A" />
            <polygon points="32,42 29,39 35,39" fill="#0F172A" />
          </>
        )}
        {petId === 'robot-pet' && (
          <>
            <rect x="14" y="20" width="36" height="28" rx="10" fill="#38BDF8" stroke="#0369A1" strokeWidth="2.5" />
            <rect x="20" y="27" width="24" height="12" rx="4" fill="#0F172A" />
            <circle cx="26" cy="33" r="3" fill="#4ADE80" />
            <circle cx="38" cy="33" r="3" fill="#4ADE80" />
            <line x1="32" y1="20" x2="32" y2="11" stroke="#0369A1" strokeWidth="3" />
            <circle cx="32" cy="10" r="3.5" fill="#FBBF24" />
          </>
        )}
        {petId === 'baby-dragon' && (
          <>
            <circle cx="32" cy="36" r="17" fill="#22C55E" stroke="#15803D" strokeWidth="2.5" />
            <circle cx="26" cy="34" r="2.8" fill="#0F172A" />
            <circle cx="38" cy="34" r="2.8" fill="#0F172A" />
            <path d="M26 43 Q32 47 38 43" fill="none" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
          </>
        )}
      </svg>
    </div>
  );
};
