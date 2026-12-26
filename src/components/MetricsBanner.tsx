import { useEffect, useRef, useState } from 'react';
import { Package, Users, UsersRound } from 'lucide-react';
import { Language, UI_COPY } from '../data/balajiData';
import { Reveal } from './Reveal';

interface MetricsBannerProps {
  lang: Language;
}

function AnimatedCount({
  target,
  suffix = '+',
}: {
  target: number;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [count, setCount] = useState(0);
  const hasStarted = useRef(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setCount(target);
      return;
    }

    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !hasStarted.current) {
          hasStarted.current = true;
          const duration = 1100;
          const start = performance.now();

          const step = (now: number) => {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.round(eased * target));
            if (progress < 1) {
              requestAnimationFrame(step);
            }
          };

          requestAnimationFrame(step);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [target]);

  return (
    <span
      ref={ref}
      className="font-display text-[32px] leading-[38px] md:text-[40px] md:leading-[46px] font-semibold tabular-nums"
    >
      {count.toLocaleString('en-IN')}
      {suffix}
    </span>
  );
}

export function MetricsBanner({ lang }: MetricsBannerProps) {
  const t = UI_COPY[lang];

  const metrics = [
    {
      icon: Users,
      target: 3000,
      label: t.metrics.customersLabel,
    },
    {
      icon: UsersRound,
      target: 30,
      label: t.metrics.teamLabel,
    },
    {
      icon: Package,
      target: 1000,
      label: t.metrics.boxesLabel,
    },
  ];

  return (
    <section
      className="bg-light-primary text-light-on-primary py-10 md:py-14"
      aria-label="Key wholesale metrics"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          {metrics.map((item, idx) => {
            const Icon = item.icon;
            return (
              <Reveal key={item.target} delayMs={idx * 90}>
                <div className="group flex flex-col items-center gap-1.5">
                  <Icon
                    className="h-9 w-9 text-light-secondary-container mb-1 transition-transform duration-300 group-hover:scale-110"
                    aria-hidden="true"
                  />
                  <AnimatedCount target={item.target} />
                  <span className="font-title text-base font-semibold text-light-on-primary-container">
                    {item.label}
                  </span>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
