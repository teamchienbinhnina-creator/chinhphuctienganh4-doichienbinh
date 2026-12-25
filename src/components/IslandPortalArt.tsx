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
    'Lớp 5 · Học sinh Lớp 5 mặc áo gile xanh ngọc ngồi ôn bài trong thư viện nhà kính xanh mát cùng Cú Mèo đeo kính, đồng hồ cát và cúp sao vàng',
  'extended-practice':
    'Lớp 5 · Cô bé Lớp 5 mặc áo len xanh ngọc cùng Rồng Con xanh lục mở cuốn sách kỳ diệu với khinh khí cầu, la bàn và kỳ quan thế giới',
  'adventure-map':
    'Lớp 5 · Hai bạn nhỏ Lớp 5 mặc đồng phục thám hiểm xanh ngọc khăn vàng đứng trên đài quan sát gỗ ngắm núi sông xanh ngọc, cầu vàng cùng Cáo Nhỏ và bản đồ',
  'interactive-lab':
    'Lớp 5 · Bạn nữ Lớp 5 đeo tai nghe xanh ngọc viền vàng thu âm cùng micro đồng trong phòng thu ngập ánh sáng tự nhiên với sóng nhạc và Robot mini cổ vũ',
  'mini-games':
    'Lớp 5 · Hai bạn học sinh Lớp 5 đập tay hào hứng tại gian lễ hội ven hồ đèn lồng ấm áp cùng Thỏ Trắng ôm cà rốt, Chuông Vàng và xe đua xanh ngọc',
  'boss-battle':
    'Lớp 5 · Nữ chiến binh nhỏ Lớp 5 khoác áo choàng xanh ngọc viền vàng cầm gậy sao cùng Rồng Con so tài thân thiện với Pháp sư và Robot đồng tại đấu trường cổ',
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
  'official-review': ['#0B3B36', '#0F766E'],
  'extended-practice': ['#0D4A43', '#14B8A6'],
  'adventure-map': ['#0B3B36', '#115E59'],
  'interactive-lab': ['#0E443E', '#0D9488'],
  'mini-games': ['#0D4A43', '#15803D'],
  'boss-battle': ['#0A332F', '#0F766E'],
};

const IMAGE_CROP_CLASS_G4: Record<PortalIslandVariant, string> = {
  'official-review': 'object-[50%_22%]',
  'extended-practice': 'object-[50%_22%]',
  'adventure-map': 'object-[50%_24%]',
  'interactive-lab': 'object-[50%_22%]',
  'mini-games': 'object-[50%_22%]',
  'boss-battle': 'object-[50%_24%]',
};

const IMAGE_CROP_CLASS_G5: Record<PortalIslandVariant, string> = {
  'official-review': 'object-[50%_28%]',
  'extended-practice': 'object-[50%_30%]',
  'adventure-map': 'object-[50%_38%]',
  'interactive-lab': 'object-[50%_26%]',
  'mini-games': 'object-[50%_34%]',
  'boss-battle': 'object-[50%_34%]',
};

interface IslandPortalArtProps {
  variant: PortalIslandVariant;
  grade?: GradeLevel;
  className?: string;
}

/**
 * High-fidelity 3D Pixar-style Conquest Gate illustrations, visually distinct between
 * Grade 4 (bright sky-blue daylight) and Grade 5 (soothing deep botanical emerald-teal & warm lantern gold),
 * rendered crystal-clear with zero muddy dimming filters and resilient SVG fallback.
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
    return (
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setImgError(true)}
        className={`w-full h-full object-cover select-none ${cropClass} ${className}`}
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
        fill={grade === 5 ? '#0B3B36' : '#0F1E3F'}
        stroke="#FCD34D"
        strokeWidth="3"
      />
      <polygon
        points="210,88 220,112 246,115 226,132 232,158 210,144 188,158 194,132 174,115 200,112"
        fill="#FBBF24"
      />
    </svg>
  );
};
