import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, Maximize2, X } from 'lucide-react';
import { BUSINESS_INFO, PORTFOLIO_PHOTOS } from '../data/danscapesData';
import { OptimizedImage } from './OptimizedImage';
import { Reveal } from './Reveal';

export function PortfolioGallery() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const openLightbox = useCallback((idx: number) => {
    setActiveIndex(idx);
  }, []);

  const closeLightbox = useCallback(() => {
    setActiveIndex(null);
  }, []);

  const showPrev = useCallback(() => {
    setActiveIndex((prev) =>
      prev === null ? null : (prev - 1 + PORTFOLIO_PHOTOS.length) % PORTFOLIO_PHOTOS.length
    );
  }, []);

  const showNext = useCallback(() => {
    setActiveIndex((prev) =>
      prev === null ? null : (prev + 1) % PORTFOLIO_PHOTOS.length
    );
  }, []);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowLeft') showPrev();
      else if (e.key === 'ArrowRight') showNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, closeLightbox, showPrev, showNext]);

  const activePhoto = activeIndex !== null ? PORTFOLIO_PHOTOS[activeIndex] : null;

  return (
    <section
      id="portfolio"
      aria-labelledby="portfolio-heading"
      className="bg-white py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal>
          <div className="grid gap-6 border-b border-[#DFE4DB] pb-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="text-sm font-medium text-[#5D6B4F]">Our Work</p>
              <h2
                id="portfolio-heading"
                className="mt-2 font-display text-3xl font-semibold leading-tight tracking-tight text-[#2F3527] sm:text-4xl lg:text-[2.85rem]"
              >
                Real Gardens &amp; Outdoor Spaces Maintained Across the Coast.
              </h2>
            </div>
            <div className="flex flex-col items-start gap-4 lg:col-span-5 lg:items-end">
              <p className="text-[15px] leading-relaxed text-[#5A5A5A] lg:text-right">
                Genuine project photographs from Danscapes Landscapes. Select any image to
                inspect the full-resolution photograph.
              </p>
              <a
                href={BUSINESS_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] items-center gap-2 text-sm font-semibold text-[#2F3527] underline decoration-[#A0AE92] decoration-2 underline-offset-6 transition-colors hover:text-[#5D6B4F]"
              >
                <span>See recent updates on Instagram</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </Reveal>

        {/* Asymmetric editorial masonry-inspired layout using optimised 640w thumbnails */}
        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-12 lg:gap-6">
          {/* Row 1: Wide feature (7 cols) + tall/square companion (5 cols) */}
          <Reveal className="lg:col-span-7">
            <button
              type="button"
              onClick={() => openLightbox(0)}
              className="group relative block w-full cursor-pointer overflow-hidden rounded-sm bg-[#DFE4DB] text-left focus-visible:ring-2 focus-visible:ring-[#353D2D]"
            >
              <div className="aspect-[16/10] w-full overflow-hidden">
                <OptimizedImage
                  photo={PORTFOLIO_PHOTOS[0]}
                  thumbnailOnly
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="h-full w-full"
                  imgClassName="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.035]"
                />
              </div>
              <div className="flex items-center justify-between gap-4 border-t border-[#DFE4DB] bg-[#F6F7F4] px-4 py-3">
                <span className="text-sm text-[#404040]">{PORTFOLIO_PHOTOS[0].caption}</span>
                <Maximize2
                  className="h-4 w-4 shrink-0 text-[#6B7A5B] transition-colors group-hover:text-[#2F3527]"
                  aria-hidden="true"
                />
              </div>
            </button>
          </Reveal>

          <Reveal delayMs={70} className="lg:col-span-5">
            <button
              type="button"
              onClick={() => openLightbox(1)}
              className="group relative flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-sm bg-[#DFE4DB] text-left focus-visible:ring-2 focus-visible:ring-[#353D2D]"
            >
              <div className="aspect-[4/3] w-full flex-1 overflow-hidden lg:aspect-auto">
                <OptimizedImage
                  photo={PORTFOLIO_PHOTOS[1]}
                  thumbnailOnly
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="h-full w-full"
                  imgClassName="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.035]"
                />
              </div>
              <div className="flex items-center justify-between gap-4 border-t border-[#DFE4DB] bg-[#F6F7F4] px-4 py-3">
                <span className="text-sm text-[#404040]">{PORTFOLIO_PHOTOS[1].caption}</span>
                <Maximize2
                  className="h-4 w-4 shrink-0 text-[#6B7A5B] transition-colors group-hover:text-[#2F3527]"
                  aria-hidden="true"
                />
              </div>
            </button>
          </Reveal>

          {/* Row 2: Three balanced supporting photographs (4 + 4 + 4) */}
          {[2, 3, 4].map((idx, offset) => (
            <Reveal key={PORTFOLIO_PHOTOS[idx].id} delayMs={offset * 65} className="lg:col-span-4">
              <button
                type="button"
                onClick={() => openLightbox(idx)}
                className="group relative block w-full cursor-pointer overflow-hidden rounded-sm bg-[#DFE4DB] text-left focus-visible:ring-2 focus-visible:ring-[#353D2D]"
              >
                <div className="aspect-[4/3] w-full overflow-hidden">
                  <OptimizedImage
                    photo={PORTFOLIO_PHOTOS[idx]}
                    thumbnailOnly
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="h-full w-full"
                    imgClassName="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.035]"
                  />
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-[#DFE4DB] bg-[#F6F7F4] px-4 py-3">
                  <span className="text-sm text-[#404040]">{PORTFOLIO_PHOTOS[idx].caption}</span>
                  <Maximize2
                    className="h-4 w-4 shrink-0 text-[#6B7A5B] transition-colors group-hover:text-[#2F3527]"
                    aria-hidden="true"
                  />
                </div>
              </button>
            </Reveal>
          ))}

          {/* Row 3: Asymmetric closing pair (5 cols + 7 cols) */}
          <Reveal className="lg:col-span-5">
            <button
              type="button"
              onClick={() => openLightbox(5)}
              className="group relative flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-sm bg-[#DFE4DB] text-left focus-visible:ring-2 focus-visible:ring-[#353D2D]"
            >
              <div className="aspect-[4/3] w-full flex-1 overflow-hidden lg:aspect-auto">
                <OptimizedImage
                  photo={PORTFOLIO_PHOTOS[5]}
                  thumbnailOnly
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="h-full w-full"
                  imgClassName="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.035]"
                />
              </div>
              <div className="flex items-center justify-between gap-4 border-t border-[#DFE4DB] bg-[#F6F7F4] px-4 py-3">
                <span className="text-sm text-[#404040]">{PORTFOLIO_PHOTOS[5].caption}</span>
                <Maximize2
                  className="h-4 w-4 shrink-0 text-[#6B7A5B] transition-colors group-hover:text-[#2F3527]"
                  aria-hidden="true"
                />
              </div>
            </button>
          </Reveal>

          <Reveal delayMs={70} className="lg:col-span-7">
            <button
              type="button"
              onClick={() => openLightbox(6)}
              className="group relative block w-full cursor-pointer overflow-hidden rounded-sm bg-[#DFE4DB] text-left focus-visible:ring-2 focus-visible:ring-[#353D2D]"
            >
              <div className="aspect-[16/10] w-full overflow-hidden">
                <OptimizedImage
                  photo={PORTFOLIO_PHOTOS[6]}
                  thumbnailOnly
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="h-full w-full"
                  imgClassName="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.035]"
                />
              </div>
              <div className="flex items-center justify-between gap-4 border-t border-[#DFE4DB] bg-[#F6F7F4] px-4 py-3">
                <span className="text-sm text-[#404040]">{PORTFOLIO_PHOTOS[6].caption}</span>
                <Maximize2
                  className="h-4 w-4 shrink-0 text-[#6B7A5B] transition-colors group-hover:text-[#2F3527]"
                  aria-hidden="true"
                />
              </div>
            </button>
          </Reveal>
        </div>
      </div>

      {/* On-Demand High-Resolution Lightbox Modal */}
      {activePhoto && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Full-resolution project photograph"
          onClick={closeLightbox}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1b2017]/92 p-4 sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex w-full max-w-5xl flex-col overflow-hidden rounded-sm bg-[#23281E] text-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
              <p className="text-xs font-medium text-[#C0C9B6] tabular-nums">
                Photograph {activeIndex + 1} of {PORTFOLIO_PHOTOS.length} · Danscapes Landscapes
              </p>
              <button
                type="button"
                onClick={closeLightbox}
                aria-label="Close photograph viewer"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-sm text-white/80 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="relative flex max-h-[74vh] items-center justify-center bg-[#181c15]">
              <OptimizedImage
                photo={activePhoto}
                fullResolution
                sizes="90vw"
                className="max-h-[74vh] w-full bg-transparent"
                imgClassName="max-h-[74vh] w-full object-contain"
              />

              <button
                type="button"
                onClick={showPrev}
                aria-label="Previous photograph"
                className="absolute left-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-sm bg-[#23281E]/85 text-white transition-colors hover:bg-[#353D2D]"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={showNext}
                aria-label="Next photograph"
                className="absolute right-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-sm bg-[#23281E]/85 text-white transition-colors hover:bg-[#353D2D]"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="border-t border-white/10 px-5 py-4">
              <p className="text-sm text-[#DFE4DB]">{activePhoto.caption}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
