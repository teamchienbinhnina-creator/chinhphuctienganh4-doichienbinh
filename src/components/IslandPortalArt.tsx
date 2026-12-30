import React, { useEffect, useState } from 'react';
import { G5_PORTAL_ISLAND_IMAGES, PORTAL_ISLAND_IMAGES } from '../data/assets';
import type { GradeLevel } from '../types/curriculum';
import { SmartLazyImage } from './SmartLazyImage';

export type PortalIslandVariant =
  | 'official-review'
  | 'extended-practice'
  | 'adventure-map'
  | 'interactive-lab'
  | 'vocab-grammar'
  | 'skill-training'
  | 'mini-games'
  | 'boss-battle';

const PORTAL_ALT_VI_G4: Record<PortalIslandVariant, string> = {
  'official-review':
    'Lớp 4 · Bé trai dễ thương mặc áo gile xanh dương ngồi bên cửa sổ trời xanh cùng Cú Mèo đeo kính, cúp sao vàng và đồng hồ cát ôn Đề cương & Đề thi',
  'extended-practice':
    'Lớp 4 · Bé gái dễ thương mặc áo len tím sao trên ban công trời xanh mở cuốn sách phép thuật cùng Rồng Con xanh lá, khinh khí cầu, đồng hồ cát và vương miện',
  'adventure-map':
    'Lớp 4 · Bé trai và bé gái dễ thương cùng Cáo Nhỏ khám phá bàn bản đồ hành trình 20 Unit trên các hòn đảo bay rực rỡ',
  'interactive-lab':
    'Lớp 4 · Bé gái dễ thương búi tóc hai bên đeo tai nghe xanh nói vào micro vàng cùng sóng âm cầu vồng, nốt nhạc và Robot mini vỗ tay trên ban công trời xanh',
  'vocab-grammar':
    'Lớp 4 · Bé trai dễ thương mặc áo len vàng ấm cùng Cáo Nhỏ khám phá thẻ từ vựng minh họa và sổ tay hình ảnh trên ban công đầy nắng xanh',
  'skill-training':
    'Lớp 4 · Bé gái dễ thương thắt bím đeo nơ xanh mặc áo len bạc hà ghép sao vàng vào bảng ghép hình cầu vồng cùng kính lúp và Robot mini trên ban công trời xanh',
  'mini-games':
    'Lớp 4 · Bé trai và bé gái vui vẻ tại quảng trường Kho 8 Trò Chơi cùng Thỏ Trắng ôm cà rốt, xe đua cầu vồng, Chuông Vàng và tên lửa',
  'boss-battle':
    'Lớp 4 · Bé trai dễ thương cầm gậy ngôi sao cùng Rồng Con xanh dương so tài vui nhộn với 3 Boss dễ thương tại Đấu Trường Danh Dự',
};

const PORTAL_ALT_VI_G5: Record<PortalIslandVariant, string> = {
  'official-review':
    'Lớp 5 · Bé trai chibi mặc áo gile xanh navy viền đỏ ngồi ôn bài trong phòng học ngập nắng cùng Cú Mèo đeo kính, chồng sách nhiều màu, đồng hồ cát xanh và cúp sao vàng',
  'extended-practice':
    'Lớp 5 · Bé gái chibi mặc áo len tím oải hương thắt bím đeo nơ tím ngồi bên bàn học đầy nắng xanh cùng Rồng Con xanh lục mở cuốn sách kỳ diệu với khinh khí cầu và la bàn vàng',
  'adventure-map':
    'Lớp 5 · Hai bạn nhỏ chibi mặc trang phục thám hiểm cam san hô và xanh coban đứng trên đài ngắm cảnh tươi sáng cùng Cáo Nhỏ, bản đồ và thiên nhiên xanh mướt',
  'interactive-lab':
    'Lớp 5 · Bé gái chibi đeo tai nghe hồng dâu mặc áo len xanh da trời thu âm với micro bạc cùng nốt nhạc cầu vồng và Robot mini trắng xanh cổ vũ',
  'vocab-grammar':
    'Lớp 5 · Bé gái chibi mặc áo len kem ngồi bên cửa sổ đầy nắng xanh học thẻ từ vựng và sổ tay tiếng Anh cùng Cáo Nhỏ đáng yêu',
  'skill-training':
    'Lớp 5 · Bé trai chibi mặc áo len xanh ngọc vui vẻ ghép mảnh kỹ năng cùng kính lúp và Robot mini trắng xanh trong phòng học tràn ngập cây xanh',
  'mini-games':
    'Lớp 5 · Hai bạn nhỏ chibi mặc trang phục cam đào và áo khoác xanh dương đập tay vui vẻ tại lễ hội ven hồ đầy cờ hoa, đèn lồng sắc màu cùng Thỏ Trắng, Chuông Vàng và xe đua đỏ',
  'boss-battle':
    'Lớp 5 · Nữ chiến binh chibi mặc áo xanh hoàng gia và áo choàng đỏ viền vàng cầm gậy sao cùng Rồng Con, Robot cam trắng và Pháp sư áo tím tại đấu trường ngập nắng',
};

const FALLBACK_GRADIENT_G4: Record<PortalIslandVariant, [string, string]> = {
  'official-review': ['#0F1E3F', '#1D4ED8'],
  'extended-practice': ['#122246', '#2563EB'],
  'adventure-map': ['#0F254E', '#0284C7'],
  'interactive-lab': ['#162447', '#4F46E5'],
  'vocab-grammar': ['#9A3412', '#F59E0B'],
  'skill-training': ['#3730A3', '#0EA5E9'],
  'mini-games': ['#132957', '#0EA5E9'],
  'boss-battle': ['#1B1E4B', '#4338CA'],
};

const FALLBACK_GRADIENT_G5: Record<PortalIslandVariant, [string, string]> = {
  'official-review': ['#0B3B36', '#0F766E'],
  'extended-practice': ['#0D4A43', '#14B8A6'],
  'adventure-map': ['#0B3B36', '#115E59'],
  'interactive-lab': ['#0E443E', '#0D9488'],
  'vocab-grammar': ['#0F4C45', '#D97706'],
  'skill-training': ['#0E443E', '#6D28D9'],
  'mini-games': ['#0D4A43', '#15803D'],
  'boss-battle': ['#0A332F', '#0F766E'],
};

const IMAGE_CROP_CLASS_G4: Record<PortalIslandVariant, string> = {
  'official-review': 'object-[50%_22%]',
  'extended-practice': 'object-[50%_22%]',
  'adventure-map': 'object-[50%_24%]',
  'interactive-lab': 'object-[50%_22%]',
  'vocab-grammar': 'object-[50%_22%]',
  'skill-training': 'object-[50%_22%]',
  'mini-games': 'object-[50%_22%]',
  'boss-battle': 'object-[50%_24%]',
};

const IMAGE_CROP_CLASS_G5: Record<PortalIslandVariant, string> = {
  'official-review': 'object-[50%_30%]',
  'extended-practice': 'object-[50%_28%]',
  'adventure-map': 'object-[50%_36%]',
  'interactive-lab': 'object-[50%_24%]',
  'vocab-grammar': 'object-[50%_28%]',
  'skill-training': 'object-[50%_28%]',
  'mini-games': 'object-[50%_36%]',
  'boss-battle': 'object-[50%_32%]',
};

const PORTAL_ANIMATION_DELAY: Record<PortalIslandVariant, string> = {
  'adventure-map': '0s',
  'vocab-grammar': '-1.7s',
  'interactive-lab': '-3.4s',
  'extended-practice': '-5.1s',
  'skill-training': '-2.5s',
  'official-review': '-4.3s',
  'mini-games': '-1.1s',
  'boss-battle': '-3.9s',
};

interface IslandPortalArtProps {
  variant: PortalIslandVariant;
  grade?: GradeLevel;
  className?: string;
}

/**
 * High-fidelity 3D Pixar-style Conquest Gate illustrations, visually distinct between
 * Grade 4 (bright sky-blue daylight) and Grade 5 (soothing botanical emerald-teal & warm sunlit study),
 * rendered with gentle staggered storybook motion, subtle ambient twinkle, and resilient SVG fallback.
 */
export const IslandPortalArt: React.FC<IslandPortalArtProps> = ({
  variant,
  grade = 4,
  className = '',
}) => {
  const src = grade === 5 ? G5_PORTAL_ISLAND_IMAGES[variant] : PORTAL_ISLAND_IMAGES[variant];
  const alt = grade === 5 ? PORTAL_ALT_VI_G5[variant] : PORTAL_ALT_VI_G4[variant];
  const cropClass = grade === 5 ? IMAGE_CROP_CLASS_G5[variant] : IMAGE_CROP_CLASS_G4[variant];
  const animDelay = PORTAL_ANIMATION_DELAY[variant];
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [src]);

  if (!imgError && src) {
    return (
      <div className="relative w-full h-full overflow-hidden">
        <SmartLazyImage
          src={src}
          alt={alt}
          priority="low"
          rootMargin="220px 0px"
          placeholderTone="dark"
          onError={() => setImgError(true)}
          imgStyle={{ animationDelay: animDelay }}
          className={`w-full h-full object-cover select-none portal-art-alive ${cropClass} ${className}`}
        />
        {/* Subtle ambient 4-point storybook light sparkles (soft warm sunlight glints, non-distracting) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          style={{ animationDelay: animDelay }}
          className="portal-sparkle pointer-events-none absolute top-[18%] right-[22%] w-3.5 h-3.5 text-[#FEF9C3] drop-shadow-[0_0_4px_rgba(254,240,138,0.8)]"
          fill="currentColor"
        >
          <path d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z" />
        </svg>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          style={{ animationDelay: `calc(${animDelay} - 1.9s)` }}
          className="portal-sparkle pointer-events-none absolute bottom-[22%] left-[18%] w-2.5 h-2.5 text-white/90 drop-shadow-[0_0_3px_rgba(255,255,255,0.85)]"
          fill="currentColor"
        >
          <path d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z" />
        </svg>
        {/* Gentle diagonal sunlight sweep on card hover */}
        <div
          aria-hidden="true"
          className="portal-sheen pointer-events-none absolute inset-0"
        />
      </div>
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
