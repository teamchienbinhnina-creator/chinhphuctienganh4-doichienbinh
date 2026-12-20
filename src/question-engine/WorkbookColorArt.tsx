import React from 'react';
import { isBuiltinPngAsset, resolveIllustrationSrc } from './QuestionIllustration';

interface WorkbookArtProps {
  assetId: string;
  className?: string;
  alt?: string;
}

export function hasWorkbookArt(assetId: string): boolean {
  return isBuiltinPngAsset(assetId);
}

export const WorkbookColorArt: React.FC<WorkbookArtProps> = ({
  assetId,
  className = '',
  alt = 'Workbook illustration',
}) => {
  const src = resolveIllustrationSrc(assetId);
  if (!src) return null;
  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="eager"
      decoding="async"
      className={`object-contain rounded-xl block ${className}`}
    />
  );
};
