import { useState } from 'react';
import type { OptimizedPhoto } from '../data/danscapesData';
import { BrandMark } from './BrandMark';

interface OptimizedImageProps {
  photo: OptimizedPhoto;
  sizes: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  /** Restricts initial load to the smallest optimised width (e.g. portfolio thumbnails) */
  thumbnailOnly?: boolean;
  /** Forces the highest available optimised width (e.g. lightbox full view) */
  fullResolution?: boolean;
}

export function OptimizedImage({
  photo,
  sizes,
  className = '',
  imgClassName = 'h-full w-full object-cover',
  priority = false,
  thumbnailOnly = false,
  fullResolution = false,
}: OptimizedImageProps) {
  const [hasError, setHasError] = useState(false);

  const selectedWidths = thumbnailOnly
    ? [photo.widths[0]]
    : fullResolution
      ? [photo.widths[photo.widths.length - 1]]
      : photo.widths;

  const webpSrcSet = selectedWidths
    .map((w) => `/src/assets/images/opt/${photo.baseName}-${w}.webp ${w}w`)
    .join(', ');

  const jpgSrcSet = selectedWidths
    .map((w) => `/src/assets/images/opt/${photo.baseName}-${w}.jpg ${w}w`)
    .join(', ');

  const fallbackWidth = fullResolution
    ? photo.widths[photo.widths.length - 1]
    : thumbnailOnly
      ? photo.widths[0]
      : photo.widths[Math.min(1, photo.widths.length - 1)];

  const fallbackSrc = `/src/assets/images/opt/${photo.baseName}-${fallbackWidth}.jpg`;

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={photo.alt}
        className={`flex flex-col items-center justify-center gap-3 bg-[#DFE4DB] px-6 py-8 text-center text-[#353D2D] ${className}`}
      >
        <BrandMark variant="dark" size={40} />
        <p className="max-w-xs text-sm font-medium">{photo.caption}</p>
      </div>
    );
  }

  return (
    <picture className={`block overflow-hidden bg-[#DFE4DB] ${className}`}>
      <source type="image/webp" srcSet={webpSrcSet} sizes={sizes} />
      <source type="image/jpeg" srcSet={jpgSrcSet} sizes={sizes} />
      <img
        src={fallbackSrc}
        width={photo.aspectWidth}
        height={photo.aspectHeight}
        alt={photo.alt}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        decoding={priority ? 'sync' : 'async'}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className={imgClassName}
      />
    </picture>
  );
}
