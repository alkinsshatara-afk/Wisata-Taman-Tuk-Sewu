'use client';

import { useState } from 'react';
import { Camera, ImageOff, Waves } from 'lucide-react';

interface MediaFrameProps {
  src: string | null;
  alt: string;
  title?: string;
  caption?: string;
  aspectClassName?: string;
  className?: string;
  isPlaceholder?: boolean;
  frameLabel?: string;
  objectFit?: 'cover' | 'contain';
  eager?: boolean;
  overlayLabel?: string;
}

export function MediaFrame({
  src,
  alt,
  title,
  caption,
  aspectClassName = 'aspect-[4/3]',
  className = '',
  isPlaceholder = false,
  frameLabel = 'Menunggu Foto Resmi Taman Tuk Sewu',
  objectFit = 'cover',
  eager = false,
  overlayLabel,
}: MediaFrameProps) {
  const [hasError, setHasError] = useState(false);
  const showFallback = !src || hasError;
  const fitClass = objectFit === 'contain' ? 'object-contain bg-slate-950/90' : 'object-cover';

  return (
    <figure className={`group relative overflow-hidden bg-[#F8FAFC] ${className}`}>
      <div className={`relative w-full overflow-hidden ${aspectClassName}`}>
        {!showFallback ? (
          <>
            <img
              src={src}
              alt={alt}
              referrerPolicy="no-referrer"
              loading={eager ? 'eager' : 'lazy'}
              decoding="async"
              fetchPriority={eager ? 'high' : undefined}
              onError={() => setHasError(true)}
              className={`h-full w-full ${fitClass} transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.02]`}
            />
            {isPlaceholder && (
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0C4A6E]/85 via-[#0C4A6E]/40 to-transparent px-4 pb-3 pt-10">
                <p className="text-xs font-medium text-white/95">
                  Foto Ilustrasi · Segera Diganti Foto Resmi Taman Tuk Sewu
                </p>
              </div>
            )}
            {!isPlaceholder && overlayLabel && (
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0F172A]/80 via-[#0F172A]/30 to-transparent px-4 pb-3 pt-10">
                <p className="text-xs font-medium text-white/95">{overlayLabel}</p>
              </div>
            )}
          </>
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#E0F2FE] via-[#ECFEFF] to-[#FEF3C7]/60 p-6 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-[#06B6D4]/30 bg-white text-[#0369A1]">
              {hasError ? (
                <ImageOff className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Camera className="h-5 w-5" aria-hidden="true" />
              )}
            </div>
            <p className="text-sm font-semibold text-[#0F172A]">
              {title || 'Slot Dokumentasi'}
            </p>
            <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#475569]">
              {hasError ? 'Gambar gagal dimuat — ' : ''}
              {frameLabel}
            </p>
            <div className="mt-4 flex items-center gap-1.5 text-[11px] font-semibold text-[#0D9488]">
              <Waves className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Taman Tuk Sewu Banyumas</span>
            </div>
          </div>
        )}
      </div>
      {caption && (
        <figcaption className="border-t border-slate-200/80 bg-white px-4 py-2.5 text-xs leading-relaxed text-[#475569]">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
