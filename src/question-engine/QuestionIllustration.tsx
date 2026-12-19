import React, { useState } from 'react';
import { X, ZoomIn } from 'lucide-react';
import { hasWorkbookArt, WorkbookColorArt } from './WorkbookColorArt';

interface QuestionIllustrationProps {
  imageId: string;
  alt?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  zoomable?: boolean;
}

export function isRasterImageAsset(imageId: string): boolean {
  const trimmed = (imageId || '').trim();
  return (
    /^data:image\/(?:jpeg|png|webp);base64,/i.test(trimmed) ||
    /^https?:\/\//i.test(trimmed) ||
    trimmed.startsWith('/')
  );
}

/**
 * Clean, child-friendly vector illustrations for visual questions (Parts 10, 22, 23, 24)
 * AND crisp raster image rendering for illustrations extracted from PDF/Word/photos.
 */
export const QuestionIllustration: React.FC<QuestionIllustrationProps> = ({
  imageId,
  alt = 'Minh họa câu hỏi',
  size = 'md',
  className,
  zoomable = false,
}) => {
  const [zoomOpen, setZoomOpen] = useState(false);

  const boxClass =
    size === 'sm'
      ? 'w-24 h-24 rounded-2xl'
      : size === 'lg'
        ? 'w-56 h-40 rounded-3xl'
        : 'w-44 h-36 rounded-2xl';

  if (hasWorkbookArt(imageId)) {
    return <WorkbookColorArt assetId={imageId} className={className || boxClass} />;
  }

  if (isRasterImageAsset(imageId)) {
    return (
      <>
        <div
          className={`${className || boxClass} relative group bg-white border-2 border-sky-200 flex items-center justify-center overflow-hidden shadow-sm shrink-0`}
        >
          <img
            src={imageId}
            alt={alt}
            loading="lazy"
            className={`w-full h-full object-contain bg-white ${zoomable ? 'cursor-zoom-in' : ''}`}
            onClick={zoomable ? () => setZoomOpen(true) : undefined}
          />
          {zoomable && (
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              className="absolute bottom-2 right-2 px-2.5 py-1 rounded-lg bg-slate-900/75 hover:bg-slate-900 text-white text-[11px] font-bold inline-flex items-center gap-1 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer"
              aria-label="Phóng to hình minh họa"
            >
              <ZoomIn className="w-3.5 h-3.5" />
              <span>Phóng to</span>
            </button>
          )}
        </div>

        {zoomable && zoomOpen && (
          <div
            className="fixed inset-0 z-[70] bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Xem phóng to hình minh họa"
            onClick={() => setZoomOpen(false)}
          >
            <div
              className="relative max-w-3xl w-full bg-white rounded-3xl p-4 shadow-2xl border-2 border-sky-200 flex flex-col items-center gap-3"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setZoomOpen(false)}
                className="absolute top-3 right-3 w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 flex items-center justify-center cursor-pointer"
                aria-label="Đóng ảnh phóng to"
              >
                <X className="w-5 h-5" />
              </button>
              <img
                src={imageId}
                alt={alt}
                className="max-h-[75vh] w-auto max-w-full object-contain rounded-2xl bg-white"
              />
              <span className="text-xs font-bold text-slate-500">Nhấn ra ngoài hoặc nút X để đóng</span>
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <div
      className={`${className || boxClass} bg-gradient-to-b from-sky-50 to-white border-2 border-sky-200 flex items-center justify-center overflow-hidden shadow-sm shrink-0`}
      role="img"
      aria-label={alt}
    >
      <svg viewBox="0 0 160 120" className="w-full h-full">
        {renderArtwork(imageId)}
      </svg>
    </div>
  );
};

function renderArtwork(id: string): React.ReactNode {
  switch (id) {
    // ==================== PART 10 ====================
    case 'flag-japan':
      return (
        <>
          <rect width="160" height="120" fill="#E0F2FE" />
          {/* Flagpole & Japan flag */}
          <line x1="78" y1="20" x2="78" y2="108" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
          <rect x="78" y="22" width="60" height="40" rx="3" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
          <circle cx="108" cy="42" r="12" fill="#EF4444" />
          {/* Friendly chibi girl */}
          <circle cx="48" cy="48" r="14" fill="#FDE68A" stroke="#1E293B" strokeWidth="2" />
          <path d="M34 45 Q48 26 62 45" fill="#78350F" />
          <circle cx="44" cy="48" r="2" fill="#0F172A" />
          <circle cx="52" cy="48" r="2" fill="#0F172A" />
          <path d="M44 54 Q48 58 52 54" fill="none" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M36 64 L60 64 L66 96 L30 96 Z" fill="#EC4899" stroke="#BE185D" strokeWidth="2" />
          <line x1="56" y1="70" x2="78" y2="62" stroke="#FDE68A" strokeWidth="5" strokeLinecap="round" />
        </>
      );

    case 'flag-australia':
      return (
        <>
          <rect width="160" height="120" fill="#E0F2FE" />
          <line x1="78" y1="20" x2="78" y2="108" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
          {/* Australia flag */}
          <rect x="78" y="22" width="64" height="40" rx="3" fill="#1D4ED8" stroke="#1E3A8A" strokeWidth="2" />
          {/* Union Jack canton */}
          <rect x="78" y="22" width="28" height="19" fill="#1E40AF" />
          <line x1="78" y1="22" x2="106" y2="41" stroke="#FFFFFF" strokeWidth="3" />
          <line x1="106" y1="22" x2="78" y2="41" stroke="#FFFFFF" strokeWidth="3" />
          <line x1="92" y1="22" x2="92" y2="41" stroke="#EF4444" strokeWidth="3.5" />
          <line x1="78" y1="31.5" x2="106" y2="31.5" stroke="#EF4444" strokeWidth="3.5" />
          {/* Southern Cross white stars */}
          <circle cx="92" cy="52" r="4" fill="#FFFFFF" />
          <circle cx="122" cy="30" r="2.5" fill="#FFFFFF" />
          <circle cx="132" cy="40" r="2.5" fill="#FFFFFF" />
          <circle cx="124" cy="52" r="2.5" fill="#FFFFFF" />
          <circle cx="114" cy="42" r="2.2" fill="#FFFFFF" />
          {/* Friendly chibi boy */}
          <circle cx="48" cy="48" r="14" fill="#FDE68A" stroke="#1E293B" strokeWidth="2" />
          <path d="M35 44 Q48 28 61 44" fill="#1E293B" />
          <circle cx="44" cy="48" r="2" fill="#0F172A" />
          <circle cx="52" cy="48" r="2" fill="#0F172A" />
          <path d="M44 54 Q48 58 52 54" fill="none" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" />
          <rect x="37" y="63" width="22" height="24" rx="6" fill="#0EA5E9" stroke="#0369A1" strokeWidth="2" />
          <line x1="56" y1="70" x2="78" y2="62" stroke="#FDE68A" strokeWidth="5" strokeLinecap="round" />
        </>
      );

    case 'scene-playground':
      return (
        <>
          <rect width="160" height="82" fill="#BAE6FD" />
          <rect y="82" width="160" height="38" fill="#4ADE80" />
          <circle cx="136" cy="24" r="11" fill="#FDE047" />
          {/* Slide & Park Tower */}
          <rect x="46" y="42" width="32" height="44" rx="4" fill="#FB923C" stroke="#C2410C" strokeWidth="2" />
          <polygon points="40,42 62,22 84,42" fill="#7C3AED" stroke="#5B21B6" strokeWidth="2" />
          <path d="M78 58 Q104 60 116 88" fill="none" stroke="#FBBF24" strokeWidth="8" strokeLinecap="round" />
          {/* Tree */}
          <rect x="18" y="64" width="8" height="22" fill="#92400E" />
          <circle cx="22" cy="54" r="15" fill="#22C55E" />
          {/* Happy kids */}
          <circle cx="122" cy="78" r="7" fill="#FDE68A" stroke="#1E293B" strokeWidth="1.5" />
          <rect x="116" y="85" width="12" height="16" rx="4" fill="#38BDF8" />
          <circle cx="34" cy="80" r="7" fill="#FDE68A" stroke="#1E293B" strokeWidth="1.5" />
          <rect x="28" y="87" width="12" height="16" rx="4" fill="#F43F5E" />
        </>
      );

    case 'scene-listen-music':
      return (
        <>
          <rect width="160" height="120" fill="#F5F3FF" />
          {/* Headphones */}
          <path d="M52 58 A28 28 0 0 1 108 58" fill="none" stroke="#7C3AED" strokeWidth="7" strokeLinecap="round" />
          <rect x="45" y="52" width="12" height="22" rx="5" fill="#38BDF8" stroke="#0369A1" strokeWidth="2" />
          <rect x="103" y="52" width="12" height="22" rx="5" fill="#38BDF8" stroke="#0369A1" strokeWidth="2" />
          {/* Smiling head */}
          <circle cx="80" cy="64" r="22" fill="#FDE68A" stroke="#1E293B" strokeWidth="2.2" />
          <circle cx="72" cy="62" r="2.6" fill="#0F172A" />
          <circle cx="88" cy="62" r="2.6" fill="#0F172A" />
          <path d="M72 72 Q80 79 88 72" fill="none" stroke="#0F172A" strokeWidth="2.4" strokeLinecap="round" />
          {/* Floating Music Notes */}
          <circle cx="28" cy="40" r="5" fill="#EC4899" />
          <line x1="33" y1="40" x2="33" y2="20" stroke="#EC4899" strokeWidth="3" />
          <line x1="33" y1="20" x2="43" y2="24" stroke="#EC4899" strokeWidth="3" />
          <circle cx="130" cy="36" r="5" fill="#F59E0B" />
          <line x1="135" y1="36" x2="135" y2="16" stroke="#F59E0B" strokeWidth="3" />
          <line x1="135" y1="16" x2="145" y2="20" stroke="#F59E0B" strokeWidth="3" />
        </>
      );

    case 'scene-football':
      return (
        <>
          <rect width="160" height="68" fill="#BAE6FD" />
          <rect y="68" width="160" height="52" fill="#22C55E" />
          {/* Goal net */}
          <rect x="112" y="42" width="38" height="34" fill="none" stroke="#FFFFFF" strokeWidth="3" />
          <line x1="124" y1="42" x2="124" y2="76" stroke="#FFFFFF" strokeWidth="1" opacity="0.7" />
          <line x1="136" y1="42" x2="136" y2="76" stroke="#FFFFFF" strokeWidth="1" opacity="0.7" />
          {/* Soccer ball */}
          <circle cx="84" cy="88" r="13" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.2" />
          <polygon points="84,81 89,85 87,91 81,91 79,85" fill="#0F172A" />
          {/* Player kicking */}
          <circle cx="44" cy="52" r="11" fill="#FDE68A" stroke="#1E293B" strokeWidth="2" />
          <rect x="36" y="63" width="16" height="20" rx="4" fill="#EF4444" />
          <line x1="48" y1="82" x2="66" y2="90" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
          <line x1="40" y1="82" x2="36" y2="102" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
        </>
      );

    case 'scene-housework':
      return (
        <>
          <rect width="160" height="120" fill="#FEF3C7" />
          <rect y="88" width="160" height="32" fill="#FDE68A" />
          {/* Bucket with water */}
          <path d="M24 72 L46 72 L42 98 L28 98 Z" fill="#38BDF8" stroke="#0369A1" strokeWidth="2" />
          <ellipse cx="35" cy="72" rx="11" ry="3.5" fill="#7DD3FC" stroke="#0369A1" strokeWidth="1.5" />
          {/* Mop */}
          <line x1="106" y1="30" x2="88" y2="96" stroke="#92400E" strokeWidth="4" strokeLinecap="round" />
          <path d="M74 96 Q88 88 102 96 L106 105 L70 105 Z" fill="#CBD5E1" stroke="#64748B" strokeWidth="2" />
          {/* Person mopping */}
          <circle cx="116" cy="40" r="12" fill="#FDE68A" stroke="#1E293B" strokeWidth="2" />
          <rect x="107" y="53" width="18" height="24" rx="5" fill="#22C55E" />
          <line x1="108" y1="60" x2="96" y2="66" stroke="#FDE68A" strokeWidth="4.5" strokeLinecap="round" />
          {/* Sparkles */}
          <circle cx="62" cy="96" r="3" fill="#38BDF8" />
          <circle cx="56" cy="88" r="2" fill="#38BDF8" />
        </>
      );

    // ==================== PART 22 (16 CLEAN PICTURES — NO ENGLISH ANSWER TEXT!) ====================
    case 'p22-maths':
      return (
        <>
          <rect width="160" height="120" fill="#EFF6FF" />
          <rect x="34" y="16" width="92" height="88" rx="12" fill="#38BDF8" stroke="#0369A1" strokeWidth="3" />
          <rect x="44" y="26" width="72" height="68" rx="6" fill="#FFFFFF" />
          <text x="64" y="54" textAnchor="middle" fill="#0284C7" fontSize="22" fontWeight="800">+</text>
          <text x="96" y="54" textAnchor="middle" fill="#EF4444" fontSize="22" fontWeight="800">−</text>
          <text x="64" y="82" textAnchor="middle" fill="#22C55E" fontSize="22" fontWeight="800">×</text>
          <text x="96" y="82" textAnchor="middle" fill="#F59E0B" fontSize="22" fontWeight="800">÷</text>
        </>
      );

    case 'p22-basketball':
      return (
        <>
          <rect width="160" height="120" fill="#FFF7ED" />
          {/* Backboard & Hoop */}
          <rect x="98" y="20" width="40" height="30" rx="4" fill="#FFFFFF" stroke="#EA580C" strokeWidth="3" />
          <ellipse cx="106" cy="48" rx="14" ry="4" fill="none" stroke="#DC2626" strokeWidth="3" />
          <path d="M94 50 L98 66 L114 66 L118 50" fill="none" stroke="#94A3B8" strokeWidth="2" />
          {/* Basketball */}
          <circle cx="56" cy="60" r="22" fill="#F97316" stroke="#9A3412" strokeWidth="2.5" />
          <path d="M34 60 L78 60 M56 38 L56 82" stroke="#9A3412" strokeWidth="2" />
          <path d="M42 43 Q56 60 42 77" fill="none" stroke="#9A3412" strokeWidth="2" />
          <path d="M70 43 Q56 60 70 77" fill="none" stroke="#9A3412" strokeWidth="2" />
        </>
      );

    case 'p22-english':
      return (
        <>
          <rect width="160" height="120" fill="#EEF2FF" />
          {/* Book with Big Ben clock tower icon (no English word!) */}
          <rect x="34" y="16" width="92" height="88" rx="12" fill="#EF4444" stroke="#991B1B" strokeWidth="3" />
          <rect x="44" y="24" width="72" height="72" rx="6" fill="#FFFFFF" />
          {/* Stylized Big Ben + ABC blocks */}
          <rect x="68" y="38" width="24" height="50" fill="#FBBF24" stroke="#B45309" strokeWidth="2" />
          <polygon points="66,38 80,26 94,38" fill="#0284C7" />
          <circle cx="80" cy="52" r="7" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.8" />
          <line x1="80" y1="52" x2="80" y2="48" stroke="#0F172A" strokeWidth="1.8" />
          <line x1="80" y1="52" x2="84" y2="52" stroke="#0F172A" strokeWidth="1.8" />
          <text x="54" y="84" fill="#1D4ED8" fontSize="14" fontWeight="800">A</text>
          <text x="100" y="84" fill="#1D4ED8" fontSize="14" fontWeight="800">B</text>
        </>
      );

    case 'p22-badminton':
      return (
        <>
          <rect width="160" height="120" fill="#ECFDF5" />
          {/* Net */}
          <line x1="80" y1="40" x2="80" y2="105" stroke="#475569" strokeWidth="3" />
          {/* Racket */}
          <ellipse cx="48" cy="50" rx="16" ry="22" transform="rotate(-25 48 50)" fill="none" stroke="#0284C7" strokeWidth="4" />
          <line x1="58" y1="70" x2="70" y2="96" stroke="#0284C7" strokeWidth="5" strokeLinecap="round" />
          {/* Shuttlecock */}
          <polygon points="108,42 126,30 128,50" fill="#FFFFFF" stroke="#64748B" strokeWidth="2" />
          <circle cx="106" cy="43" r="6" fill="#EF4444" />
        </>
      );

    case 'p22-music':
      return (
        <>
          <rect width="160" height="120" fill="#FDF2F8" />
          <rect x="34" y="16" width="92" height="88" rx="12" fill="#EC4899" stroke="#9D174D" strokeWidth="3" />
          <rect x="44" y="24" width="72" height="72" rx="6" fill="#FFFFFF" />
          {/* Double eighth note */}
          <circle cx="64" cy="74" r="9" fill="#7C3AED" />
          <circle cx="96" cy="68" r="9" fill="#7C3AED" />
          <line x1="72" y1="74" x2="72" y2="38" stroke="#7C3AED" strokeWidth="4" />
          <line x1="104" y1="68" x2="104" y2="32" stroke="#7C3AED" strokeWidth="4" />
          <line x1="70" y1="38" x2="106" y2="32" stroke="#7C3AED" strokeWidth="6" />
        </>
      );

    case 'p22-september':
      return (
        <>
          <rect width="160" height="120" fill="#FEFCE8" />
          {/* Calendar showing Month 9 (Vietnamese cue only: Tháng 9, no English word!) */}
          <rect x="36" y="18" width="88" height="86" rx="12" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3" />
          <rect x="36" y="18" width="88" height="26" rx="10" fill="#EF4444" />
          <text x="80" y="36" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="800">THÁNG 9</text>
          <text x="80" y="84" textAnchor="middle" fill="#0F172A" fontSize="38" fontWeight="800">09</text>
        </>
      );

    case 'p22-history':
      return (
        <>
          <rect width="160" height="120" fill="#FFFBEB" />
          <rect x="34" y="16" width="92" height="88" rx="12" fill="#D97706" stroke="#92400E" strokeWidth="3" />
          <rect x="44" y="24" width="72" height="72" rx="6" fill="#FEF3C7" />
          {/* Ancient scroll + globe */}
          <circle cx="80" cy="60" r="22" fill="#38BDF8" stroke="#0369A1" strokeWidth="2.5" />
          <path d="M68 48 Q78 55 72 68 Q84 72 92 58 Q86 46 68 48 Z" fill="#22C55E" />
          <path d="M58 84 L102 84" stroke="#92400E" strokeWidth="4" strokeLinecap="round" />
        </>
      );

    case 'p22-august':
      return (
        <>
          <rect width="160" height="120" fill="#F0FDF4" />
          {/* Calendar showing Month 8 (Vietnamese cue only: Tháng 8, no English word!) */}
          <rect x="36" y="18" width="88" height="86" rx="12" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3" />
          <rect x="36" y="18" width="88" height="26" rx="10" fill="#0EA5E9" />
          <text x="80" y="36" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="800">THÁNG 8</text>
          <text x="80" y="84" textAnchor="middle" fill="#0F172A" fontSize="38" fontWeight="800">08</text>
        </>
      );

    case 'p22-science':
      return (
        <>
          <rect width="160" height="120" fill="#ECFEFF" />
          <rect x="34" y="16" width="92" height="88" rx="12" fill="#14B8A6" stroke="#0F766E" strokeWidth="3" />
          <rect x="44" y="24" width="72" height="72" rx="6" fill="#FFFFFF" />
          {/* Erlenmeyer flask */}
          <path d="M72 34 L88 34 L88 50 L102 82 L58 82 L72 50 Z" fill="#CCFBF1" stroke="#0F766E" strokeWidth="2.5" />
          <path d="M64 70 L96 70 L100 80 L60 80 Z" fill="#22C55E" />
          <circle cx="76" cy="60" r="3" fill="#0EA5E9" />
          <circle cx="85" cy="54" r="2.5" fill="#0EA5E9" />
        </>
      );

    case 'p22-volleyball':
      return (
        <>
          <rect width="160" height="120" fill="#FEF2F2" />
          {/* Volleyball net + white striped volleyball + player bumping */}
          <rect x="108" y="28" width="38" height="40" fill="none" stroke="#64748B" strokeWidth="2.5" />
          <line x1="108" y1="26" x2="108" y2="104" stroke="#475569" strokeWidth="4" />
          {/* Volleyball */}
          <circle cx="64" cy="46" r="18" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.5" />
          <path d="M48 40 Q64 52 80 40" fill="none" stroke="#38BDF8" strokeWidth="2.5" />
          <path d="M52 58 Q64 44 76 58" fill="none" stroke="#F59E0B" strokeWidth="2.5" />
          {/* Player arms bumping */}
          <circle cx="42" cy="76" r="10" fill="#FDE68A" stroke="#1E293B" strokeWidth="2" />
          <line x1="48" y1="86" x2="62" y2="66" stroke="#FDE68A" strokeWidth="5" strokeLinecap="round" />
        </>
      );

    case 'p22-art':
      return (
        <>
          <rect width="160" height="120" fill="#FDF4FF" />
          {/* Paint Palette & Brush */}
          <ellipse cx="78" cy="64" rx="44" ry="32" fill="#FDE68A" stroke="#B45309" strokeWidth="3" />
          <circle cx="56" cy="54" r="7" fill="#EF4444" />
          <circle cx="74" cy="46" r="7" fill="#3B82F6" />
          <circle cx="94" cy="52" r="7" fill="#22C55E" />
          <circle cx="102" cy="70" r="7" fill="#A855F7" />
          <circle cx="62" cy="76" r="7" fill="#FFFFFF" stroke="#B45309" strokeWidth="2" />
          <line x1="92" y1="88" x2="134" y2="34" stroke="#78350F" strokeWidth="5" strokeLinecap="round" />
          <polygon points="134,34 142,24 139,38" fill="#EC4899" />
        </>
      );

    case 'p22-vietnamese':
      return (
        <>
          <rect width="160" height="120" fill="#FEF2F2" />
          {/* Vietnamese subject book with golden star & lotus (no English answer word!) */}
          <rect x="34" y="16" width="92" height="88" rx="12" fill="#DC2626" stroke="#991B1B" strokeWidth="3" />
          <polygon
            points="80,34 86,52 105,52 90,63 95,81 80,70 65,81 70,63 55,52 74,52"
            fill="#FDE047"
          />
        </>
      );

    case 'p22-swimming':
      return (
        <>
          <rect width="160" height="120" fill="#E0F2FE" />
          {/* Water waves */}
          <rect y="64" width="160" height="56" fill="#38BDF8" />
          <path d="M0 68 Q20 58 40 68 T80 68 T120 68 T160 68" fill="none" stroke="#FFFFFF" strokeWidth="4" />
          {/* Swimmer with goggles */}
          <circle cx="92" cy="54" r="14" fill="#FDE68A" stroke="#1E293B" strokeWidth="2" />
          <path d="M78 52 A14 14 0 0 1 106 52 Z" fill="#F97316" />
          <rect x="86" y="52" width="14" height="6" rx="3" fill="#0284C7" />
          <line x1="56" y1="64" x2="80" y2="62" stroke="#FDE68A" strokeWidth="6" strokeLinecap="round" />
        </>
      );

    // ==================== PART 23 & 24 SCENES ====================
    case 'scene-zoo':
      return (
        <>
          <rect width="160" height="75" fill="#BAE6FD" />
          <rect y="75" width="160" height="45" fill="#86EFAC" />
          {/* Zoo Fence & Arch */}
          <line x1="16" y1="78" x2="144" y2="78" stroke="#92400E" strokeWidth="4" />
          <line x1="30" y1="68" x2="30" y2="96" stroke="#92400E" strokeWidth="4" />
          <line x1="130" y1="68" x2="130" y2="96" stroke="#92400E" strokeWidth="4" />
          {/* Cute Giraffe */}
          <rect x="44" y="34" width="10" height="42" rx="4" fill="#FBBF24" stroke="#B45309" strokeWidth="2" />
          <circle cx="49" cy="30" r="9" fill="#FBBF24" stroke="#B45309" strokeWidth="2" />
          <circle cx="46" cy="29" r="1.5" fill="#0F172A" />
          <circle cx="52" cy="29" r="1.5" fill="#0F172A" />
          {/* Cute Elephant */}
          <ellipse cx="102" cy="64" rx="22" ry="15" fill="#94A3B8" stroke="#475569" strokeWidth="2" />
          <circle cx="84" cy="58" r="11" fill="#94A3B8" stroke="#475569" strokeWidth="2" />
          <path d="M76 62 Q70 72 78 76" fill="none" stroke="#64748B" strokeWidth="4" strokeLinecap="round" />
          <circle cx="81" cy="56" r="1.8" fill="#0F172A" />
        </>
      );

    case 'scene-countryside':
      return (
        <>
          <rect width="160" height="72" fill="#BAE6FD" />
          {/* Rolling green hills */}
          <ellipse cx="45" cy="96" rx="75" ry="38" fill="#4ADE80" />
          <ellipse cx="122" cy="100" rx="68" ry="36" fill="#22C55E" />
          {/* Farm cottage */}
          <rect x="64" y="56" width="38" height="28" fill="#FEF3C7" stroke="#92400E" strokeWidth="2" />
          <polygon points="58,56 83,34 108,56" fill="#EF4444" stroke="#991B1B" strokeWidth="2" />
          <rect x="78" y="68" width="10" height="16" fill="#92400E" />
          {/* Big country tree & sun */}
          <circle cx="136" cy="22" r="10" fill="#FDE047" />
          <rect x="26" y="64" width="8" height="22" fill="#78350F" />
          <circle cx="30" cy="52" r="16" fill="#16A34A" />
        </>
      );

    case 'scene-beach':
      return (
        <>
          <rect width="160" height="58" fill="#7DD3FC" />
          <rect y="58" width="160" height="28" fill="#0EA5E9" />
          <path d="M0 84 Q80 74 160 88 L160 120 L0 120 Z" fill="#FDE68A" />
          {/* Sun */}
          <circle cx="34" cy="24" r="13" fill="#FBBF24" />
          {/* Beach umbrella */}
          <line x1="112" y1="54" x2="112" y2="98" stroke="#64748B" strokeWidth="3.5" />
          <path d="M84 56 Q112 30 140 56 Z" fill="#EF4444" stroke="#991B1B" strokeWidth="2" />
          <path d="M98 56 Q112 32 126 56 Z" fill="#FFFFFF" />
          {/* Waves */}
          <path d="M12 72 Q28 66 44 72 T76 72" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
        </>
      );

    case 'scene-campsite':
      return (
        <>
          <rect width="160" height="78" fill="#BAE6FD" />
          <rect y="78" width="160" height="42" fill="#4ADE80" />
          {/* Pine trees */}
          <polygon points="28,36 12,78 44,78" fill="#15803D" />
          <polygon points="134,40 120,78 148,78" fill="#166534" />
          {/* Camping Tent */}
          <polygon points="80,38 42,96 118,96" fill="#FB923C" stroke="#C2410C" strokeWidth="2.5" />
          <polygon points="80,62 66,96 94,96" fill="#431407" />
          {/* Campfire */}
          <circle cx="122" cy="98" r="8" fill="#F59E0B" />
          <circle cx="122" cy="95" r="4" fill="#FEF08A" />
        </>
      );

    default:
      return (
        <>
          <rect width="160" height="120" fill="#F1F5F9" />
          <circle cx="80" cy="60" r="24" fill="#38BDF8" />
        </>
      );
  }
}
