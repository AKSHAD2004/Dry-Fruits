import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Pause, Play } from 'lucide-react';
import { Language, PRODUCTS, ProductItem, UI_COPY } from '../data/balajiData';
import { productArt } from './ResilientImage';

interface HeroCarouselProps {
  lang: Language;
  ready: boolean;
  onOpenQuote: (subject: string) => void;
  onSelectProduct: (product: ProductItem) => void;
}

export function HeroCarousel({ lang, ready, onOpenQuote, onSelectProduct }: HeroCarouselProps) {
  const t = UI_COPY[lang];
  const slides = t.heroSlides;
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(
    () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const [hovered, setHovered] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const slide = slides[current % slides.length];

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (playing) video.play().catch(() => setPlaying(false));
    else video.pause();
  }, [playing]);

  useEffect(() => {
    if (!ready || !playing || hovered) return;
    const timer = window.setInterval(() => setCurrent((c) => (c + 1) % slides.length), 6500);
    return () => window.clearInterval(timer);
  }, [ready, playing, hovered, slides.length]);

  return (
    <section id="home" className="relative overflow-hidden bg-[#1E0A16] text-[#FDF6E8]" aria-label="Highlights">
      <video
        ref={videoRef}
        className="absolute inset-0 w-full h-full object-cover"
        src="/hero.mp4"
        poster="/hero-poster.jpg"
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 bg-gradient-to-r from-[#1E0A16]/95 via-[#1E0A16]/70 to-transparent"
        aria-hidden="true"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-8 md:pt-14 flex flex-col gap-10 min-h-[calc(100svh-120px)] justify-between">
        {ready && (
          <div
            key={current}
            className="max-w-2xl flex flex-col gap-6 my-auto"
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
          >
            <h1 className="animate-fade-up font-display text-4xl leading-[1.12] md:text-6xl md:leading-[1.08] font-bold text-balance">
              {slide.title}
            </h1>
            <p style={{ animationDelay: '120ms' }} className="animate-fade-up text-base md:text-lg leading-relaxed text-[#FDF6E8]/85 max-w-xl">
              {slide.subtitle}
            </p>
            <p style={{ animationDelay: '180ms' }} className="animate-fade-up text-sm font-semibold text-[#F2B63D]">
              {slide.badge}
            </p>
            <div style={{ animationDelay: '240ms' }} className="animate-fade-up flex flex-wrap gap-4">
              <button
                type="button"
                onClick={() => onOpenQuote('General Wholesale Inquiry')}
                className="btn-shine group inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#F2B63D] text-[#2A1020] text-sm font-semibold hover:bg-[#FFCB5C] transition-colors cursor-pointer"
              >
                {t.requestBulkQuote}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </button>
              <a
                href="#products"
                className="inline-flex items-center px-7 py-3.5 rounded-full border border-[#FDF6E8]/60 text-sm font-semibold hover:bg-[#FDF6E8] hover:text-[#2A1020] transition-colors"
              >
                {t.exploreVarieties}
              </a>
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mt-auto">
          <ul className="grid grid-cols-4 gap-3 sm:gap-5">
            {PRODUCTS.filter((p) => p.category !== 'mix').map((product, i) => (
              <li key={product.id} className={ready ? 'animate-fade-up' : 'opacity-0'} style={{ animationDelay: `${350 + i * 110}ms` }}>
                <button
                  type="button"
                  onClick={() => onSelectProduct(product)}
                  className="group flex flex-col items-center gap-2 cursor-pointer"
                >
                  <img
                    src={productArt(product.id)}
                    alt=""
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover border-2 border-[#FDF6E8]/40 group-hover:border-[#F2B63D] group-hover:scale-110 group-hover:rotate-6 transition-all duration-300"
                  />
                  <span className="text-xs font-semibold text-center">{product.name[lang]}</span>
                </button>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-3 sm:mr-44">
            {slides.map((s, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Show highlight ${i + 1}`}
                aria-current={i === current}
                onClick={() => setCurrent(i)}
                className={`h-2 rounded-full transition-all cursor-pointer ${i === current ? 'w-8 bg-[#F2B63D]' : 'w-2 bg-[#FDF6E8]/50'}`}
              />
            ))}
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? 'Pause background video' : 'Play background video'}
              className="ml-2 w-10 h-10 rounded-full bg-[#FDF6E8]/15 hover:bg-[#FDF6E8]/30 inline-flex items-center justify-center cursor-pointer"
            >
              {playing ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
