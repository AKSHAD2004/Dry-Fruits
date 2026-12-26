import { Package, Users, UsersRound } from 'lucide-react';
import { Language, UI_COPY } from '../data/balajiData';

interface MetricsBannerProps {
  lang: Language;
}

export function MetricsBanner({ lang }: MetricsBannerProps) {
  const t = UI_COPY[lang];

  const metrics = [
    {
      icon: Users,
      value: '3,000+',
      label: t.metrics.customersLabel,
    },
    {
      icon: UsersRound,
      value: '30+',
      label: t.metrics.teamLabel,
    },
    {
      icon: Package,
      value: '1,000+',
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
          {metrics.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.value}
                className="flex flex-col items-center gap-1.5"
              >
                <Icon
                  className="h-9 w-9 text-light-secondary-container mb-1"
                  aria-hidden="true"
                />
                <span className="font-display text-[32px] leading-[38px] md:text-[40px] md:leading-[46px] font-semibold tabular-nums">
                  {item.value}
                </span>
                <span className="font-title text-base font-semibold text-light-on-primary-container">
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
