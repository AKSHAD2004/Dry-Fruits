import { useEffect, useMemo, useState } from 'react';

const COLORS = ['golden', 'green', 'brown', 'black'];
const SEEN_KEY = 'balaji_intro_seen';

export function shouldPlayIntro(): boolean {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    return !sessionStorage.getItem(SEEN_KEY);
  } catch {
    return true;
  }
}

/** Raisins pour into a heap, the shop name appears, then the screen opens onto the site. */
export function IntroAnimation({ onDone }: { onDone: () => void }) {
  const [leaving, setLeaving] = useState(false);

  const pieces = useMemo(() => {
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;
    const count = isMobile ? 38 : 70;
    const baseSize = isMobile ? 48 : 64;
    const variance = isMobile ? 34 : 52;

    return Array.from({ length: count }, (_, i) => {
      const x = (i * 61.8) % 100; // evenly scattered across the width
      const heap = Math.max(0, 1 - Math.abs(x - 50) / 55);
      return {
        src: `/raisins/${COLORS[i % 4]}-${((i >> 2) % 4) + 1}.webp`,
        left: x,
        bottom: ((i * 37) % 100) / 100 * (4 + heap * 16) - 2,
        size: baseSize + ((i * 29) % variance),
        turn: ((i * 83) % 360) - 180,
        delay: (i % 23) * 68 + (i % 3) * 80,
      };
    });
  }, []);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const timer = window.setTimeout(() => setLeaving(true), 4400);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = previous;
    };
  }, []);

  useEffect(() => {
    if (!leaving) return;
    const timer = window.setTimeout(() => {
      try {
        sessionStorage.setItem(SEEN_KEY, '1');
      } catch {
        // private mode: the intro simply plays again next time
      }
      onDone();
    }, 1050);
    return () => window.clearTimeout(timer);
  }, [leaving, onDone]);

  return (
    <div className={`intro ${leaving ? 'intro-leave' : ''}`}>
      <div aria-hidden="true">
        {pieces.map((p, i) => (
          <img
            key={i}
            src={p.src}
            alt=""
            className="intro-raisin"
            style={{
              left: `calc(${p.left}% - ${p.size / 2}px)`,
              bottom: `${p.bottom}%`,
              width: p.size,
              animationDelay: `${p.delay}ms`,
              ['--turn' as string]: `${p.turn}deg`,
            }}
          />
        ))}
      </div>
      <div className="intro-title px-4 flex flex-col items-center">
        <div className="intro-logo-wrap w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[#2A1020] overflow-hidden ring-2 ring-[#F2B63D]/80 mb-5">
          <img
            src="/logo.jpg"
            alt="Balaji Mall logo"
            className="w-full h-full object-cover scale-110"
          />
        </div>
        <p className="font-display text-4xl sm:text-5xl md:text-7xl font-bold text-[#FDF6E8] tracking-tight">
          Balaji Mall
        </p>
        <div className="w-16 h-0.5 rounded-full bg-[#F2B63D]/80 my-3" aria-hidden="true" />
        <p className="font-body text-sm sm:text-base md:text-lg text-[#F2B63D] font-medium tracking-wide">
          Wholesale raisins from Solapur
        </p>
      </div>
      <button
        type="button"
        onClick={() => setLeaving(true)}
        className="intro-skip min-h-[44px] inline-flex items-center hover:bg-white/10 transition-colors"
      >
        Skip intro
      </button>
    </div>
  );
}
