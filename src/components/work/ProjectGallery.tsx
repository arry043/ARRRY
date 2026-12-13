'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { ProjectImageAsset } from '@/content/projects';

export interface ProjectGalleryProps {
  images: readonly ProjectImageAsset[];
}

export function ProjectGallery({ images }: ProjectGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  useEffect(() => {
    if (selectedIndex === null) return undefined;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedIndex(null);
      } else if (e.key === 'ArrowRight') {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev + 1) % images.length,
        );
      } else if (e.key === 'ArrowLeft') {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev - 1 + images.length) % images.length,
        );
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [selectedIndex, images.length]);

  if (images.length === 0) return null;

  const activeImage = selectedIndex !== null ? images[selectedIndex] : null;

  return (
    <>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {images.map((img, idx) => (
          <figure
            key={img.src}
            className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white"
          >
            <button
              type="button"
              onClick={() => setSelectedIndex(idx)}
              className="block w-full overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
              aria-label={`Inspect ${img.alt}`}
            >
              <Image
                src={img.src}
                alt={img.alt}
                width={img.width}
                height={img.height}
                loading="lazy"
                className="aspect-[16/10] w-full object-cover transition-transform duration-[var(--duration-standard)] hover:scale-[1.02]"
              />
            </button>
            {img.caption && (
              <figcaption className="border-t border-[var(--color-border)] px-4 py-3 text-xs text-[var(--color-slate)]">
                {img.caption}
              </figcaption>
            )}
          </figure>
        ))}
      </div>

      {activeImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeImage.alt}
          className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center bg-black/80 p-4"
          onClick={() => setSelectedIndex(null)}
        >
          <div
            className="relative max-h-[90vh] max-w-4xl overflow-hidden rounded-[var(--radius-lg)] bg-white p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between gap-4">
              <p className="text-xs font-medium text-[var(--color-charcoal)]">
                {activeImage.caption ?? activeImage.alt}
              </p>
              <button
                type="button"
                aria-label="Close gallery preview"
                onClick={() => setSelectedIndex(null)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-xs)] border border-[var(--color-border)] text-[var(--color-charcoal)] cursor-pointer hover:bg-[var(--color-soft-white)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <Image
              src={activeImage.src}
              alt={activeImage.alt}
              width={activeImage.width}
              height={activeImage.height}
              className="max-h-[72vh] w-auto rounded-[var(--radius-sm)] object-contain"
            />
            {images.length > 1 && (
              <div className="mt-3 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() =>
                    setSelectedIndex(
                      (selectedIndex! - 1 + images.length) % images.length,
                    )
                  }
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-[var(--radius-xs)] border border-[var(--color-border)] px-3 text-xs font-medium cursor-pointer"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setSelectedIndex((selectedIndex! + 1) % images.length)
                  }
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-[var(--radius-xs)] border border-[var(--color-border)] px-3 text-xs font-medium cursor-pointer"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
