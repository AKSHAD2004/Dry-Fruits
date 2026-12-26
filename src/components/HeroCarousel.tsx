import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, BadgeCheck } from 'lucide-react';
import { IMAGES, Language, UI_COPY } from '../data/balajiData';
import { ResilientImage } from './ResilientImage';

interface HeroCarouselProps {
  lang: Language;
  onOpenQuote: (subject: string) => void;
}

export function HeroCarousel({ lang, onOpenQuote }: HeroCarouselProps) {
  const t = UI_COPY[lang];
  const slides = t.heroSlides;
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const safeIndex = currentSlide % slides.length;
  const activeSlide = slides[safeIndex];

  useEffect(() => {
    if (isPaused) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [isPaused, slides.length]);

  const goPrev = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goNext = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-light-inverse-surface"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      aria-label="Featured highlights"
    >
      <div className="relative min-h-[540px] md:min-h-[600px] flex items-center">
        <ResilientImage
          src={IMAGES.heroVineyard}
          alt="Sunlit Maharashtra grape vineyards and baskets of green, golden, and black raisins"
          className="absolute inset-0 w-full h-full object-cover animate-ken-burns"
          fallbackLabel="Maharashtra Vineyard Raisins"
          variant="dark"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#1f231f]/95 via-[#242824]/82 to-[#2E312E]/35"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 py-12 md:py-16">
          <div key={safeIndex} className="max-w-2xl flex flex-col gap-6">
            <span
              role="status"
              className="animate-fade-up self-start inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-xs font-semibold tracking-wide shadow-sm"
            >
              <BadgeCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{activeSlide.badge}</span>
            </span>

            <h1
              style={{ animationDelay: '70ms' }}
              className="animate-fade-up font-display text-[32px] leading-[38px] md:text-[52px] md:leading-[58px] font-bold tracking-[-0.015em] text-light-inverse-on-surface text-balance"
            >
              {activeSlide.title}
            </h1>

            <p
              style={{ animationDelay: '140ms' }}
              className="animate-fade-up font-body text-base leading-[26px] text-light-inverse-on-surface/90 max-w-xl text-pretty"
            >
              {activeSlide.subtitle}
            </p>

            <div
              style={{ animationDelay: '210ms' }}
              className="animate-fade-up flex flex-wrap items-center gap-4 pt-1"
            >
              <button
                type="button"
                onClick={() => onOpenQuote('General Wholesale Inquiry')}
                className="group inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-sm font-semibold transition-all duration-200 hover:bg-accent hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-secondary-container cursor-pointer whitespace-nowrap"
              >
                <span>{t.requestBulkQuote}</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </button>

              <a
                href="#products"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-light-surface-container-lowest/95 text-light-primary font-label text-sm font-semibold transition-all duration-200 hover:bg-light-surface-container-lowest hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-surface-container-lowest whitespace-nowrap"
              >
                <span>{t.exploreVarieties}</span>
              </a>
            </div>

            {/* Carousel Controls */}
            <div className="flex items-center gap-4 pt-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous highlight"
                  className="w-10 h-10 rounded-full bg-light-surface-container-lowest/20 text-light-inverse-on-surface hover:bg-light-surface-container-lowest/35 inline-flex items-center justify-center transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-secondary-container"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next highlight"
                  className="w-10 h-10 rounded-full bg-light-surface-container-lowest/20 text-light-inverse-on-surface hover:bg-light-surface-container-lowest/35 inline-flex items-center justify-center transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-secondary-container"
                >
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <div className="flex items-center gap-2" role="tablist" aria-label="Hero slides">
                {slides.map((slide, idx) => {
                  const isActive = idx === safeIndex;
                  return (
                    <button
                      key={slide.badge}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`Slide ${idx + 1}`}
                      onClick={() => setCurrentSlide(idx)}
                      className={`h-2 rounded-full transition-all duration-150 cursor-pointer ${
                        isActive
                          ? 'w-7 bg-light-secondary-container'
                          : 'w-2 bg-light-inverse-on-surface/50 hover:bg-light-inverse-on-surface/80'
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
