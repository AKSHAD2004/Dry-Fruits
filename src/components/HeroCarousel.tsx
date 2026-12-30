import { useEffect, useState } from 'react';
import { ArrowRight, Pause, Play } from 'lucide-react';
import { Language, PRODUCTS, ProductItem, UI_COPY } from '../data/balajiData';
import { HeroRaisinCanvas } from './HeroRaisinCanvas';
import { productArt } from './ResilientImage';

interface HeroCarouselProps {
  lang: Language;
  ready: boolean;
  products?: ProductItem[];
  onOpenQuote: (subject: string) => void;
  onSelectProduct: (product: ProductItem) => void;
}

export function HeroCarousel({ lang, ready, products = PRODUCTS, onOpenQuote, onSelectProduct }: HeroCarouselProps) {
  const t = UI_COPY[lang];
  const slides = t.heroSlides;
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(
    () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const [hovered, setHovered] = useState(false);
  const slide = slides[current % slides.length];

  useEffect(() => {
    if (!ready || !playing || hovered) return;
    const timer = window.setInterval(() => setCurrent((c) => (c + 1) % slides.length), 6500);
    return () => window.clearInterval(timer);
  }, [ready, playing, hovered, slides.length]);

  return (
    <section id="home" className="relative overflow-hidden bg-[#1E0A16] text-[#FDF6E8]" aria-label="Highlights">
      {/* Real photographic raisin harvest backdrop with smooth Ken Burns motion */}
      <img
        src="/img/mix.webp"
        alt=""
        aria-hidden="true"
        className={`absolute inset-0 w-full h-full object-cover opacity-35 ${playing ? 'animate-ken-burns' : ''}`}
      />

      {/* Deep plum gradient scrim for crisp text contrast */}
      <div
        className="absolute inset-0 bg-gradient-to-r from-[#1E0A16]/95 via-[#1E0A16]/80 to-[#2A1020]/55"
        aria-hidden="true"
      />

      {/* Smooth 60fps real raisin cascade */}
      <HeroRaisinCanvas playing={playing} />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-20 sm:pb-10 md:pt-14 flex flex-col gap-8 sm:gap-10 min-h-[calc(100svh-112px)] justify-between">
        {ready && (
          <div
            key={current}
            className="max-w-2xl flex flex-col gap-5 sm:gap-6 my-auto"
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
          >
            <h1 className="animate-fade-up font-display text-3xl sm:text-4xl leading-[1.12] md:text-6xl md:leading-[1.08] font-bold text-balance">
              {slide.title}
            </h1>
            <p style={{ animationDelay: '100ms' }} className="animate-fade-up text-sm sm:text-base md:text-lg leading-relaxed text-[#FDF6E8]/85 max-w-xl">
              {slide.subtitle}
            </p>
            <p style={{ animationDelay: '180ms' }} className="animate-fade-up text-xs sm:text-sm font-semibold text-[#F2B63D]">
              {slide.badge}
            </p>
            <div style={{ animationDelay: '260ms' }} className="animate-fade-up flex flex-col xs:flex-row sm:flex-row flex-wrap gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() => onOpenQuote('General Wholesale Inquiry')}
                className="btn-shine group w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 sm:px-7 py-3 sm:py-3.5 rounded-full bg-[#F2B63D] text-[#2A1020] text-sm font-semibold hover:bg-[#FFCB5C] active:scale-[0.98] transition-all cursor-pointer shadow-md"
              >
                {t.requestBulkQuote}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </button>
              <a
                href="#products"
                className="w-full sm:w-auto inline-flex items-center justify-center px-6 sm:px-7 py-3 sm:py-3.5 rounded-full border border-[#FDF6E8]/60 text-sm font-semibold hover:bg-[#FDF6E8] hover:text-[#2A1020] active:scale-[0.98] transition-all"
              >
                {t.exploreVarieties}
              </a>
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mt-auto">
          <ul className="grid grid-cols-4 gap-2 sm:gap-5">
            {products.filter((p) => p.category !== 'mix').map((product, i) => (
              <li
                key={product.id}
                className={ready ? 'animate-fade-up' : 'opacity-0'}
                style={{ animationDelay: `${300 + i * 90}ms` }}
              >
                <button
                  type="button"
                  onClick={() => onSelectProduct(product)}
                  className="group w-full flex flex-col items-center gap-1.5 sm:gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F2B63D] rounded-xl py-1"
                >
                  <img
                    src={productArt(product.id)}
                    alt={product.name[lang]}
                    className="w-14 h-14 sm:w-20 sm:h-20 rounded-full object-cover border-2 border-[#FDF6E8]/45 shadow-md group-hover:border-[#F2B63D] group-hover:scale-110 group-hover:rotate-3 group-active:scale-95 transition-all duration-300"
                  />
                  <span className="text-[11px] sm:text-xs font-semibold text-center leading-tight group-hover:text-[#F2B63D] transition-colors">
                    {product.name[lang]}
                  </span>
                </button>
              </li>
            ))}
          </ul>

          <div className="flex items-center justify-between sm:justify-end gap-3 lg:mr-36">
            <div className="flex items-center gap-2.5">
              {slides.map((s, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Show highlight ${i + 1}`}
                  aria-current={i === current}
                  onClick={() => setCurrent(i)}
                  className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${i === current ? 'w-8 bg-[#F2B63D]' : 'w-2.5 bg-[#FDF6E8]/50 hover:bg-[#FDF6E8]/80'}`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? 'Pause background animation' : 'Play background animation'}
              className="ml-2 w-10 h-10 rounded-full bg-[#FDF6E8]/15 hover:bg-[#FDF6E8]/30 active:scale-95 inline-flex items-center justify-center transition-all cursor-pointer"
            >
              {playing ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
