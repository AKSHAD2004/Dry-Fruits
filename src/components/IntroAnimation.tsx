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

  const pieces = useMemo(
    () =>
      Array.from({ length: 70 }, (_, i) => {
        const x = (i * 61.8) % 100; // evenly scattered across the width
        const heap = Math.max(0, 1 - Math.abs(x - 50) / 55);
        return {
          src: `/raisins/${COLORS[i % 4]}-${((i >> 2) % 4) + 1}.webp`,
          left: x,
          bottom: ((i * 37) % 100) / 100 * (5 + heap * 17) - 3,
          size: 62 + ((i * 29) % 50),
          turn: ((i * 83) % 360) - 180,
          delay: (i % 23) * 45 + (i % 3) * 60,
        };
      }),
    []
  );

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const timer = window.setTimeout(() => setLeaving(true), 2700);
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
    }, 750);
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
      <div className="intro-title">
        <p className="font-display text-5xl md:text-7xl font-bold text-[#FDF6E8]">Balaji Mall</p>
        <p className="font-body text-base md:text-lg text-[#F2B63D] mt-3">
          Wholesale raisins from Solapur
        </p>
      </div>
      <button type="button" onClick={() => setLeaving(true)} className="intro-skip">
        Skip intro
      </button>
    </div>
  );
}
