import React, { useState } from 'react';
import { Maximize2, X } from 'lucide-react';
import { resolveVocabIllustrationSrc } from '../components/VocabIllustration';
import { SmartLazyImage, type LazyImagePriority } from '../components/SmartLazyImage';

interface QuestionIllustrationProps {
  imageId: string;
  className?: string;
  alt?: string;
  /** Cho phép bấm phóng to toàn màn hình */
  zoomable?: boolean;
  /** Ưu tiên tải ảnh ('low' cho lưới nhiều ảnh, 'auto' mặc định cho ảnh câu hỏi hiện tại) */
  priority?: LazyImagePriority;
}

const BUILTIN_PNG_PREFIXES = ['flag-', 'scene-', 'p22-', 'wb-'];

export function isExternalRasterUrl(imageId: string): boolean {
  if (!imageId) return false;
  return (
    imageId.startsWith('data:image/') ||
    imageId.startsWith('http://') ||
    imageId.startsWith('https://') ||
    imageId.startsWith('/') ||
    imageId.startsWith('blob:')
  );
}

export function isBuiltinPngAsset(imageId: string): boolean {
  if (!imageId) return false;
  return BUILTIN_PNG_PREFIXES.some((prefix) => imageId.startsWith(prefix));
}

export function resolveIllustrationSrc(imageId: string): string | null {
  if (!imageId) return null;
  if (isExternalRasterUrl(imageId)) return imageId;
  if (isBuiltinPngAsset(imageId)) {
    const cleanId = imageId.replace(/\.png$/i, '');
    return `/assets/illustrations/${cleanId}.png`;
  }
  return resolveVocabIllustrationSrc(imageId);
}

export function isRasterImageAsset(imageId: string): boolean {
  return Boolean(resolveIllustrationSrc(imageId));
}

export const QuestionIllustration: React.FC<QuestionIllustrationProps> = ({
  imageId,
  className = '',
  alt = 'Question illustration',
  zoomable = false,
  priority = 'auto',
}) => {
  const [zoomOpen, setZoomOpen] = useState(false);
  const src = resolveIllustrationSrc(imageId);

  const fallbackBox = (
    <div
      className={`rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-center text-slate-400 text-xs font-bold p-4 w-full h-full ${className}`}
    >
      {alt}
    </div>
  );

  if (!src) {
    return fallbackBox;
  }

  const isWideScene =
    imageId.startsWith('wb-scene-') ||
    imageId.includes('-map') ||
    imageId.includes('wb-adv-scene-');

  return (
    <>
      <div
        className={`relative group overflow-hidden rounded-xl bg-white flex items-center justify-center ${
          zoomable ? 'cursor-zoom-in' : ''
        } ${className}`}
        onClick={zoomable ? () => setZoomOpen(true) : undefined}
        role={zoomable ? 'button' : undefined}
        tabIndex={zoomable ? 0 : undefined}
        onKeyDown={
          zoomable
            ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setZoomOpen(true);
                }
              }
            : undefined
        }
        title={zoomable ? 'Bấm để phóng to hình minh họa' : undefined}
      >
        <SmartLazyImage
          src={src}
          alt={alt}
          priority={priority}
          fill={!isWideScene}
          placeholderTone="light"
          wrapperClassName="rounded-xl"
          fallback={
            <div className="w-full h-full min-h-[96px] flex items-center justify-center bg-slate-50 text-slate-400 text-xs font-bold p-3 rounded-xl">
              {alt}
            </div>
          }
          className={
            isWideScene
              ? 'w-full h-auto max-h-[420px] object-contain rounded-xl select-none block'
              : 'w-full h-full object-contain rounded-xl select-none block'
          }
        />
        {zoomable && (
          <span className="pointer-events-none absolute bottom-2 right-2 px-2 py-1 rounded-lg bg-slate-900/70 text-white text-[11px] font-bold flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shadow-sm">
            <Maximize2 className="w-3 h-3" /> Phóng to
          </span>
        )}
      </div>

      {zoomable && zoomOpen && (
        <div
          className="fixed inset-0 z-[100] bg-slate-900/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setZoomOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Phóng to hình minh họa"
        >
          <div
            className="relative max-w-5xl max-h-[90vh] bg-white rounded-2xl p-3 shadow-2xl border-2 border-white/30"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setZoomOpen(false)}
              className="absolute -top-3 -right-3 w-9 h-9 rounded-full bg-slate-900 text-white hover:bg-rose-600 flex items-center justify-center shadow-lg transition-colors cursor-pointer"
              aria-label="Đóng ảnh phóng to"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={src}
              alt={alt}
              referrerPolicy="no-referrer"
              decoding="async"
              className="max-w-full max-h-[82vh] object-contain rounded-xl block"
            />
          </div>
        </div>
      )}
    </>
  );
};
