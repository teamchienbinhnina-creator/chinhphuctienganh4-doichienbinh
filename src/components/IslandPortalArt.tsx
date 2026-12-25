import React, { useEffect, useState } from 'react';
import { G5_PORTAL_ISLAND_IMAGES, PORTAL_ISLAND_IMAGES } from '../data/assets';
import type { GradeLevel } from '../types/curriculum';

export type PortalIslandVariant =
  | 'official-review'
  | 'extended-practice'
  | 'adventure-map'
  | 'interactive-lab'
  | 'mini-games'
  | 'boss-battle';

const PORTAL_ALT_VI_G4: Record<PortalIslandVariant, string> = {
  'official-review':
    'Lớp 4 · Bé trai dễ thương cùng Cú Mèo đeo kính ôn Đề cương & Đề thi với thẻ hình sinh động và sao vàng lấp lánh',
  'extended-practice':
    'Lớp 4 · Bé gái dễ thương mở cuốn sách phép thuật cùng Rồng Con xanh lá với huy hiệu sao, vương miện và đồng hồ cát',
  'adventure-map':
    'Lớp 4 · Bé trai và bé gái dễ thương cùng Cáo Nhỏ khám phá bàn bản đồ hành trình 20 Unit trên các hòn đảo bay rực rỡ',
  'interactive-lab':
    'Lớp 4 · Bé gái dễ thương đeo tai nghe thu âm nói vào micro vàng cùng sóng âm cầu vồng, nốt nhạc và Robot tí hon',
  'mini-games':
    'Lớp 4 · Bé trai và bé gái vui vẻ tại quảng trường Kho 8 Trò Chơi cùng Thỏ Trắng ôm cà rốt, xe đua cầu vồng, Chuông Vàng và tên lửa',
  'boss-battle':
    'Lớp 4 · Bé trai dễ thương cầm gậy ngôi sao cùng Rồng Con xanh dương so tài vui nhộn với 3 Boss dễ thương tại Đấu Trường Danh Dự',
};

const PORTAL_ALT_VI_G5: Record<PortalIslandVariant, string> = {
  'official-review':
    'Lớp 5 · Bé trai mặc áo gile xanh lá non cùng Cú Mèo đeo kính vàng học trong thư viện nhà vườn ngập nắng vàng',
  'extended-practice':
    'Lớp 5 · Bé gái mặc áo sọc xanh vàng cùng Rồng Con xanh lá mở cuốn sách kỳ diệu với các kỳ quan thế giới và khinh khí cầu dưới nắng xuân',
  'adventure-map':
    'Lớp 5 · Hai bạn nhỏ Lớp 5 mặc áo gile xanh lá khăn vàng cùng Cáo Nhỏ trên nhà cây ngắm Cầu Vàng, thác nước và nông trại xanh tươi',
  'interactive-lab':
    'Lớp 5 · Bé gái đeo tai nghe xanh lá vàng hát vào micro vàng trong phòng thu hướng vườn nắng cùng sóng nhạc và Robot mini xanh lá',
  'mini-games':
    'Lớp 5 · Hai bạn nhỏ mặc hoodie xanh lá vàng đập tay tại lễ hội vườn xuân cùng Thỏ Trắng ôm cà rốt, Chuông Vàng và xe đua xanh vàng',
  'boss-battle':
    'Lớp 5 · Chiến binh nhỏ khoác áo choàng xanh lá viền vàng cầm gậy sao cùng Rồng Con xanh lá so tài vui nhộn với Boss Robot và Pháp sư tại đấu trường nắng xuân',
};

const FALLBACK_GRADIENT_G4: Record<PortalIslandVariant, [string, string]> = {
  'official-review': ['#0F1E3F', '#1D4ED8'],
  'extended-practice': ['#122246', '#2563EB'],
  'adventure-map': ['#0F254E', '#0284C7'],
  'interactive-lab': ['#162447', '#4F46E5'],
  'mini-games': ['#132957', '#0EA5E9'],
  'boss-battle': ['#1B1E4B', '#4338CA'],
};

const FALLBACK_GRADIENT_G5: Record<PortalIslandVariant, [string, string]> = {
  'official-review': ['#123524', '#2D6A4F'],
  'extended-practice': ['#164A2E', '#40916C'],
  'adventure-map': ['#123524', '#2E6B47'],
  'interactive-lab': ['#1B4332', '#3A7D56'],
  'mini-games': ['#164A2E', '#4D8B55'],
  'boss-battle': ['#0F2E1E', '#2D6A4F'],
};

const IMAGE_CROP_CLASS_G4: Record<PortalIslandVariant, string> = {
  'official-review': 'object-[50%_24%]',
  'extended-practice': 'object-[50%_22%]',
  'adventure-map': 'object-[50%_26%]',
  'interactive-lab': 'object-[50%_22%]',
  'mini-games': 'object-[50%_22%]',
  'boss-battle': 'object-[50%_24%]',
};

const IMAGE_CROP_CLASS_G5: Record<PortalIslandVariant, string> = {
  'official-review': 'object-[50%_26%]',
  'extended-practice': 'object-[50%_26%]',
  'adventure-map': 'object-[50%_26%]',
  'interactive-lab': 'object-[50%_24%]',
  'mini-games': 'object-[50%_30%]',
  'boss-battle': 'object-[50%_28%]',
};

interface IslandPortalArtProps {
  variant: PortalIslandVariant;
  grade?: GradeLevel;
  className?: string;
}

/**
 * High-fidelity 3D Pixar-style Conquest Gate illustrations, visually distinct between
 * Grade 4 (bright sky-blue daylight) and Grade 5 (royal indigo twilight-aurora starlight),
 * with resilient SVG fallback if an image ever fails to load.
 */
export const IslandPortalArt: React.FC<IslandPortalArtProps> = ({
  variant,
  grade = 4,
  className = '',
}) => {
  const src = grade === 5 ? G5_PORTAL_ISLAND_IMAGES[variant] : PORTAL_ISLAND_IMAGES[variant];
  const alt = grade === 5 ? PORTAL_ALT_VI_G5[variant] : PORTAL_ALT_VI_G4[variant];
  const cropClass = grade === 5 ? IMAGE_CROP_CLASS_G5[variant] : IMAGE_CROP_CLASS_G4[variant];
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [src]);

  if (!imgError && src) {
    const toneClass =
      grade === 5 ? 'brightness-[0.91] saturate-[0.84] contrast-[1.03]' : '';
    return (
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setImgError(true)}
        className={`w-full h-full object-cover select-none ${cropClass} ${toneClass} ${className}`}
      />
    );
  }

  const [bgStart, bgEnd] =
    grade === 5 ? FALLBACK_GRADIENT_G5[variant] : FALLBACK_GRADIENT_G4[variant];
  const gradId = `hq-portal-fb-g${grade}-${variant}`;

  return (
    <svg
      viewBox="0 0 420 262"
      className={`w-full h-full object-cover ${className}`}
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={alt}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={bgStart} />
          <stop offset="100%" stopColor={bgEnd} />
        </linearGradient>
      </defs>
      <rect width="420" height="262" fill={`url(#${gradId})`} />
      <circle cx="210" cy="124" r="64" fill="none" stroke="#FBBF24" strokeWidth="4" opacity="0.45" />
      <circle
        cx="210"
        cy="124"
        r="46"
        fill={grade === 5 ? '#123524' : '#0F1E3F'}
        stroke="#E9D8A6"
        strokeWidth="3"
      />
      <polygon
        points="210,88 220,112 246,115 226,132 232,158 210,144 188,158 194,132 174,115 200,112"
        fill="#FBBF24"
      />
    </svg>
  );
};
