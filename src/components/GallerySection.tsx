import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { GALLERY_ITEMS, GalleryItem, Language, UI_COPY } from '../data/balajiData';
import { productArt, ResilientImage } from './ResilientImage';
import { Reveal } from './Reveal';

interface GallerySectionProps {
  lang: Language;
  items?: GalleryItem[];
}

export function GallerySection({ lang, items = GALLERY_ITEMS }: GallerySectionProps) {
  const t = UI_COPY[lang];
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  useEffect(() => {
    if (selectedIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedIndex(null);
      if (e.key === 'ArrowRight') {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev + 1) % items.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setSelectedIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + items.length) % items.length
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [selectedIndex, items.length]);

  const activeItem =
    selectedIndex !== null ? items[selectedIndex] : null;

  return (
    <section id="gallery" className="py-12 md:py-16 bg-orchard">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col gap-8">
        <Reveal>
          <div className="flex flex-col gap-2 max-w-2xl">
            <span className="font-label text-xs font-semibold text-light-primary uppercase tracking-wider">
              {t.galleryKicker}
            </span>
            <h2 className="font-display text-[28px] leading-[34px] md:text-[40px] md:leading-[46px] font-semibold tracking-[-0.012em] text-light-on-surface text-balance">
              {t.galleryTitle}
            </h2>
            <p className="font-body text-base leading-[26px] text-light-on-surface-variant text-pretty">
              {t.gallerySubtitle}
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {items.map((item, idx) => (
            <Reveal key={item.id} delayMs={idx * 80} from="zoom" className="flex">
              <figure
                className="w-full group rounded-xl overflow-hidden border border-light-outline-variant bg-light-surface-container-lowest flex flex-col shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lg hover:border-light-primary/35"
              >
                <button
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  className="aspect-square overflow-hidden bg-light-surface-container cursor-pointer block w-full focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-light-primary"
                  aria-label={`Open gallery image: ${item.label[lang]}`}
                >
                  <ResilientImage
                    src={item.imageUrl}
                    alt={item.imageAlt}
                    fallbackSrc={item.id === 'g-dispatch' ? '/img/mix.webp' : productArt(item.id)}
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                </button>
                <figcaption className="px-4 py-2.5 border-t border-light-outline-variant text-light-on-surface font-label text-xs font-semibold">
                  {item.label[lang]}
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>

      {/* Lightbox Viewer */}
      {activeItem && selectedIndex !== null && (
        <div
          className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-scrim/75"
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.label[lang]}
          onClick={() => setSelectedIndex(null)}
        >
          <div
            className="animate-modal-in w-full max-w-3xl bg-light-surface-container-lowest rounded-2xl overflow-hidden border border-light-outline-variant shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative bg-light-inverse-surface aspect-[4/3] max-h-[65vh] w-full flex items-center justify-center">
              <ResilientImage
                src={activeItem.imageUrl}
                alt={activeItem.imageAlt}
                fallbackSrc={activeItem.id === 'g-dispatch' ? '/img/mix.webp' : productArt(activeItem.id)}
                variant="dark"
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setSelectedIndex(null)}
                aria-label="Close gallery viewer"
                className="absolute top-3 right-3 w-10 h-10 rounded-full bg-light-inverse-surface/80 text-light-inverse-on-surface hover:bg-light-inverse-surface inline-flex items-center justify-center cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="font-headline text-xl font-semibold text-light-on-surface">
                  {activeItem.label[lang]}
                </h3>
                <p className="font-body text-sm text-light-on-surface-variant">
                  {activeItem.detail[lang]}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setSelectedIndex(
                      (selectedIndex - 1 + items.length) %
                        items.length
                    )
                  }
                  aria-label="Previous image"
                  className="w-10 h-10 rounded-full border border-light-outline-variant bg-light-surface hover:bg-light-surface-container text-light-on-surface inline-flex items-center justify-center cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <span className="font-mono text-xs font-medium text-light-on-surface-variant tabular-nums px-1.5">
                  {selectedIndex + 1} / {items.length}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setSelectedIndex((selectedIndex + 1) % items.length)
                  }
                  aria-label="Next image"
                  className="w-10 h-10 rounded-full border border-light-outline-variant bg-light-surface hover:bg-light-surface-container text-light-on-surface inline-flex items-center justify-center cursor-pointer"
                >
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
