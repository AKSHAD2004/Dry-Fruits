import { ArrowRight, Award, Package } from 'lucide-react';
import { IMAGES, Language, UI_COPY } from '../data/balajiData';
import type { SiteGeneralSettings } from '../hooks/useSiteContent';
import { ResilientImage } from './ResilientImage';
import { Reveal } from './Reveal';

interface AboutSectionProps {
  lang: Language;
  settings?: SiteGeneralSettings;
}

export function AboutSection({ lang, settings }: AboutSectionProps) {
  const t = UI_COPY[lang];
  const aboutTitle = lang === 'en' && settings?.aboutTitle ? settings.aboutTitle : t.aboutTitle;
  const aboutP1 = lang === 'en' && settings?.aboutP1 ? settings.aboutP1 : t.aboutP1;

  return (
    <section id="about" className="py-12 md:py-16 bg-orchard">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <Reveal from="left" className="lg:col-span-6 flex flex-col gap-4">
            <span
              role="status"
              className="animate-badge-float self-start inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-surface-container text-light-primary font-label text-xs font-semibold"
            >
              <span className="w-2 h-2 rounded-full bg-light-primary" aria-hidden="true" />
              <span>{t.aboutBadge}</span>
            </span>

            <h2 className="font-display text-[28px] leading-[34px] md:text-[40px] md:leading-[46px] font-semibold tracking-[-0.012em] text-light-on-surface text-balance">
              {aboutTitle}
            </h2>

            <p className="font-body text-base leading-[26px] text-light-on-surface-variant text-pretty">
              {aboutP1}
            </p>

            <p className="font-body text-sm leading-[22px] text-light-on-surface-variant text-pretty">
              {t.aboutP2}
            </p>

            <div className="flex flex-wrap items-center gap-6 pt-2">
              <a
                href="#products"
                className="group inline-flex items-center gap-2 px-6 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-sm font-semibold transition-all duration-200 hover:bg-light-primary-container hover:shadow-md hover:-translate-y-0.5 whitespace-nowrap"
              >
                <span>{t.knowMore}</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </a>
              <div className="flex items-center gap-2.5">
                <Award className="h-6 w-6 text-light-secondary shrink-0" aria-hidden="true" />
                <div className="flex flex-col">
                  <span className="font-title text-base font-semibold text-light-on-surface leading-tight">
                    {t.yearsCount}
                  </span>
                  <span className="font-label text-xs font-medium text-light-on-surface-variant">
                    {t.yearsLabel}
                  </span>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal delayMs={120} from="right" className="lg:col-span-6">
            <div className="group relative rounded-2xl overflow-hidden border border-light-outline-variant bg-light-surface-container-lowest shadow-sm transition-shadow duration-300 hover:shadow-md">
              <div className="overflow-hidden">
                <ResilientImage
                  src={IMAGES.warehouse}
                  alt="Balaji Mall hygienic raisin sorting and wholesale packaging warehouse in Solapur"
                  className="w-full h-80 md:h-[420px] object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  fallbackSrc="/img/mix.webp"
                />
              </div>
              <div className="p-6 bg-light-surface-container-lowest border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Package className="h-6 w-6 text-light-primary shrink-0" aria-hidden="true" />
                  <div>
                    <p className="font-title text-base font-semibold text-light-on-surface">
                      {t.warehouseTitle}
                    </p>
                    <p className="font-body text-sm text-light-on-surface-variant">
                      {t.warehouseSubtitle}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-xs font-medium px-3 py-1 rounded-full bg-light-surface-container text-light-primary tabular-nums whitespace-nowrap">
                  Solapur · 413004
                </span>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
