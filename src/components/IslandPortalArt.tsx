import React, { useState } from 'react';
import { PORTAL_ISLAND_IMAGES } from '../data/assets';

export type PortalIslandVariant =
  | 'official-review'
  | 'extended-practice'
  | 'adventure-map'
  | 'interactive-lab'
  | 'mini-games'
  | 'boss-battle';

const PORTAL_ALT_VI: Record<PortalIslandVariant, string> = {
  'official-review': 'Bé trai dễ thương cùng Cú Mèo đeo kính ôn Đề cương & Đề thi với thẻ hình sinh động và sao vàng lấp lánh',
  'extended-practice': 'Bé gái dễ thương mở cuốn sách phép thuật cùng Rồng Con xanh lá với huy hiệu sao, vương miện và đồng hồ cát',
  'adventure-map': 'Bé trai và bé gái dễ thương cùng Cáo Nhỏ khám phá bàn bản đồ hành trình 20 Unit trên các hòn đảo bay rực rỡ',
  'interactive-lab': 'Bé gái dễ thương đeo tai nghe thu âm nói vào micro vàng cùng sóng âm cầu vồng, nốt nhạc và Robot tí hon',
  'mini-games': 'Bé trai và bé gái vui vẻ tại quảng trường Kho 8 Trò Chơi cùng Thỏ Trắng ôm cà rốt, xe đua cầu vồng, Chuông Vàng và tên lửa',
  'boss-battle': 'Bé trai dễ thương cầm gậy ngôi sao cùng Rồng Con xanh dương so tài vui nhộn với 3 Boss dễ thương tại Đấu Trường Danh Dự',
};

const FALLBACK_GRADIENT: Record<PortalIslandVariant, [string, string]> = {
  'official-review': ['#0F1E3F', '#1D4ED8'],
  'extended-practice': ['#122246', '#2563EB'],
  'adventure-map': ['#0F254E', '#0284C7'],
  'interactive-lab': ['#162447', '#4F46E5'],
  'mini-games': ['#132957', '#0EA5E9'],
  'boss-battle': ['#1B1E4B', '#4338CA'],
};

const IMAGE_CROP_CLASS: Record<PortalIslandVariant, string> = {
  'official-review': 'object-[50%_24%]',
  'extended-practice': 'object-[50%_22%]',
  'adventure-map': 'object-[50%_26%]',
  'interactive-lab': 'object-[50%_22%]',
  'mini-games': 'object-[50%_22%]',
  'boss-battle': 'object-[50%_24%]',
};

interface IslandPortalArtProps {
  variant: PortalIslandVariant;
  className?: string;
}

/**
 * High-fidelity 3D Pixar-style Warrior Headquarters Conquest Gate illustrations
 * with resilient royal-navy & gold star crest SVG fallback if an image ever fails to load.
 */
export const IslandPortalArt: React.FC<IslandPortalArtProps> = ({ variant, className = '' }) => {
  const [imgError, setImgError] = useState(false);
  const src = PORTAL_ISLAND_IMAGES[variant];

  if (!imgError && src) {
    return (
      <img
        src={src}
        alt={PORTAL_ALT_VI[variant]}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setImgError(true)}
        className={`w-full h-full object-cover select-none ${IMAGE_CROP_CLASS[variant]} ${className}`}
      />
    );
  }

  const [bgStart, bgEnd] = FALLBACK_GRADIENT[variant];
  const gradId = `hq-portal-fb-${variant}`;

  return (
    <svg
      viewBox="0 0 420 262"
      className={`w-full h-full object-cover ${className}`}
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={PORTAL_ALT_VI[variant]}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={bgStart} />
          <stop offset="100%" stopColor={bgEnd} />
        </linearGradient>
      </defs>
      <rect width="420" height="262" fill={`url(#${gradId})`} />
      <circle cx="210" cy="124" r="64" fill="none" stroke="#FBBF24" strokeWidth="4" opacity="0.45" />
      <circle cx="210" cy="124" r="46" fill="#0F1E3F" stroke="#FDE047" strokeWidth="3" />
      <polygon
        points="210,88 220,112 246,115 226,132 232,158 210,144 188,158 194,132 174,115 200,112"
        fill="#FBBF24"
      />
    </svg>
  );
};
