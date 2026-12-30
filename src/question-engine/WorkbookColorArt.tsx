import React from 'react';
import { isBuiltinPngAsset, resolveIllustrationSrc } from './QuestionIllustration';
import { SmartLazyImage, type LazyImagePriority } from '../components/SmartLazyImage';

interface WorkbookArtProps {
  assetId: string;
  className?: string;
  alt?: string;
  priority?: LazyImagePriority;
}

export function hasWorkbookArt(assetId: string): boolean {
  return isBuiltinPngAsset(assetId);
}

export const WorkbookColorArt: React.FC<WorkbookArtProps> = ({
  assetId,
  className = '',
  alt = 'Workbook illustration',
  priority = 'auto',
}) => {
  const src = resolveIllustrationSrc(assetId);
  if (!src) return null;
  return (
    <SmartLazyImage
      src={src}
      alt={alt}
      priority={priority}
      placeholderTone="light"
      wrapperClassName={`rounded-xl ${className}`}
      className="w-full h-full object-contain rounded-xl block"
    />
  );
};
