import { ShieldCheck } from 'lucide-react';
import { IMAGES, Language, UI_COPY } from '../data/balajiData';
import type { SiteGeneralSettings } from '../hooks/useSiteContent';
import { ResilientImage } from './ResilientImage';
import { Reveal } from './Reveal';

interface FounderSectionProps {
  lang: Language;
  settings?: SiteGeneralSettings;
}

export function FounderSection({ lang, settings }: FounderSectionProps) {
  const t = UI_COPY[lang];
  const founderName = settings?.founderName || 'Tukaram Survase';
  const founderBadge =
    lang === 'en' && settings?.founderBadge ? settings.founderBadge : t.founderBadge;
  const trustedSeal =
    lang === 'en' && settings?.trustedSeal ? settings.trustedSeal : t.trustedSeal;
  const founderBio1 = lang === 'en' && settings?.founderP1 ? settings.founderP1 : t.founderP1;
  const founderBio2 = lang === 'en' && settings?.founderP2 ? settings.founderP2 : t.founderP2;
  const founderImage = settings?.founderImageUrl || IMAGES.founder;

  return (
    <section className="py-12 md:py-16 bg-orchard">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <Reveal>
          <div className="group bg-light-surface-container-lowest rounded-2xl border border-light-outline-variant p-6 md:p-8 shadow-sm transition-shadow duration-300 hover:shadow-md grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-4">
              <div className="aspect-square rounded-xl overflow-hidden border border-light-outline-variant bg-light-surface-container">
                <ResilientImage
                  src={founderImage}
                  alt={`${founderName}, ${founderBadge} of Balaji Mall`}
                  fallbackLabel={founderName}
                  className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-105"
                />
              </div>
            </div>
          <div className="md:col-span-8 flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-xs font-medium">
                {founderBadge}
              </span>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-light-surface-container text-light-primary font-label text-xs font-medium">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{trustedSeal}</span>
              </span>
            </div>
            <h2 className="font-display text-[28px] leading-[34px] md:text-[40px] md:leading-[46px] font-semibold tracking-[-0.012em] text-light-on-surface">
              {founderName}
            </h2>
            <p className="font-body text-base leading-[26px] text-light-on-surface-variant text-pretty">
              {founderBio1}
            </p>
            <p className="font-body text-sm leading-[22px] text-light-on-surface-variant text-pretty">
              {founderBio2}
            </p>
          </div>
        </div>
        </Reveal>
      </div>
    </section>
  );
}
