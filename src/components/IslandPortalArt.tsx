import React, { useState } from 'react';
import { PORTAL_ISLAND_IMAGES } from '../data/assets';

export type PortalIslandVariant =
  | 'official-review'
  | 'extended-practice'
  | 'adventure-map'
  | 'interactive-lab'
  | 'mini-games'
  | 'boss-battle';

const ISLAND_ALT_VI: Record<PortalIslandVariant, string> = {
  'official-review': 'Hòn đảo Đề cương 25 Phần với Tháp Đồng Hồ và Thư viện Tiếng Anh',
  'extended-practice': 'Hòn đảo Học viện Global Success với Lâu đài Ánh Sao',
  'adventure-map': 'Quần đảo Tri thức 10 Unit với La bàn và Cổng Phép Thuật',
  'interactive-lab': 'Hòn đảo Xưởng Thực Hành 3D với Nhà kính, Guồng nước và Tàu ghép câu',
  'mini-games': 'Hòn đảo Vương quốc Trò chơi với Đường đua, Chuông Vàng và Kho báu',
  'boss-battle': 'Hòn đảo Đấu trường Danh dự 6 Boss với Cúp Vàng và Cổng Đấu Trường',
};

const FALLBACK_GRADIENT: Record<PortalIslandVariant, [string, string]> = {
  'official-review': ['#38BDF8', '#FEF3C7'],
  'extended-practice': ['#3B82F6', '#EDE9FE'],
  'adventure-map': ['#0EA5E9', '#DCFCE7'],
  'interactive-lab': ['#06B6D4', '#FCE7F3'],
  'mini-games': ['#FB923C', '#FEF3C7'],
  'boss-battle': ['#2563EB', '#FEF3C7'],
};

interface IslandPortalArtProps {
  variant: PortalIslandVariant;
  className?: string;
}

/**
 * High-fidelity 3D Pixar-style isometric floating island illustrations
 * with resilient SVG fallback if an image ever fails to load.
 */
export const IslandPortalArt: React.FC<IslandPortalArtProps> = ({ variant, className = '' }) => {
  const [imgError, setImgError] = useState(false);
  const src = PORTAL_ISLAND_IMAGES[variant];

  if (!imgError && src) {
    return (
      <img
        src={src}
        alt={ISLAND_ALT_VI[variant]}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setImgError(true)}
        className={`w-full h-full object-cover object-center select-none ${className}`}
      />
    );
  }

  const [skyTop, skyBottom] = FALLBACK_GRADIENT[variant];
  const gradId = `island-fb-${variant}`;

  return (
    <svg
      viewBox="0 0 420 280"
      className={`w-full h-full object-cover ${className}`}
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={ISLAND_ALT_VI[variant]}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyTop} />
          <stop offset="100%" stopColor={skyBottom} />
        </linearGradient>
      </defs>
      <rect width="420" height="280" fill={`url(#${gradId})`} />
      <ellipse cx="82" cy="54" rx="46" ry="15" fill="#FFFFFF" opacity="0.88" />
      <ellipse cx="342" cy="58" rx="48" ry="15" fill="#FFFFFF" opacity="0.86" />
      <polygon points="94,168 326,168 272,238 148,236" fill="#7C5338" />
      <ellipse cx="210" cy="164" rx="126" ry="32" fill="#22C55E" />
      <ellipse cx="210" cy="158" rx="116" ry="26" fill="#4ADE80" />
      <path
        d="M174 180 C244 172, 256 150, 206 138"
        fill="none"
        stroke="#FBBF24"
        strokeWidth="12"
        strokeLinecap="round"
      />
      <circle cx="210" cy="112" r="24" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="4" />
    </svg>
  );
};
