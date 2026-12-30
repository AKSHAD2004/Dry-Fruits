import { Lock, Mail, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CITIES, Language, PolicyKey, UI_COPY } from '../data/balajiData';

interface FooterProps {
  lang: Language;
  onOpenPolicy: (key: PolicyKey) => void;
  onOpenQuote: (subject: string) => void;
}

const POLICY_KEYS: PolicyKey[] = ['shipping', 'privacy', 'returns', 'terms'];

export function Footer({ lang, onOpenPolicy, onOpenQuote }: FooterProps) {
  const t = UI_COPY[lang];

  return (
    <footer
      id="contact"
      className="bg-light-inverse-surface text-light-inverse-on-surface pt-10 pb-8"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col gap-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Column 1: Brand */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-full bg-[#2A1020] overflow-hidden flex items-center justify-center shrink-0 ring-1 ring-[#F2B63D]/40">
                <img src="/logo.jpg" alt="Balaji Mall logo" className="w-full h-full object-cover scale-110" />
              </div>
              <span className="font-headline text-xl font-semibold">
                Balaji Mall
              </span>
            </div>
            <p className="font-body text-sm leading-[22px] text-light-inverse-on-surface/80 text-pretty">
              {t.footerDesc}
            </p>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-light-inverse-on-surface/15 font-label text-xs font-medium">
                IndiaMART
              </span>
              <span className="px-3 py-1 rounded-full bg-light-inverse-on-surface/15 font-label text-xs font-medium">
                JustDial
              </span>
            </div>
          </div>

          {/* Column 2: Quick & Policy Links */}
          <div className="flex flex-col gap-3">
            <h3 className="font-title text-base font-semibold text-light-secondary-container">
              {t.footerQuickLinks}
            </h3>
            <ul className="flex flex-col gap-1.5 font-body text-sm text-light-inverse-on-surface/85">
              <li>
                <a
                  href="#about"
                  className="hover:text-light-secondary-container transition-colors"
                >
                  {t.nav.about}
                </a>
              </li>
              <li>
                <a
                  href="#products"
                  className="hover:text-light-secondary-container transition-colors"
                >
                  {t.nav.products}
                </a>
              </li>
              <li>
                <a
                  href="#contact"
                  className="hover:text-light-secondary-container transition-colors"
                >
                  {t.nav.contact}
                </a>
              </li>
              {POLICY_KEYS.map((key) => (
                <li key={key}>
                  <button
                    type="button"
                    onClick={() => onOpenPolicy(key)}
                    className="hover:text-light-secondary-container transition-colors text-left cursor-pointer"
                  >
                    {t.policyLabels[key]}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Contact Details */}
          <div className="flex flex-col gap-3">
            <h3 className="font-title text-base font-semibold text-light-secondary-container">
              {t.footerContact}
            </h3>
            <div className="flex flex-col gap-3 font-body text-sm text-light-inverse-on-surface/85">
              <div className="flex items-start gap-2.5">
                <Phone
                  className="h-4 w-4 text-light-secondary-container shrink-0 mt-1"
                  aria-hidden="true"
                />
                <div className="flex flex-col font-mono text-xs font-medium tabular-nums gap-0.5">
                  <a
                    href="tel:+918446310771"
                    className="hover:text-light-secondary-container transition-colors"
                  >
                    +91 84463 10771
                  </a>
                  <a
                    href="tel:+918446309771"
                    className="hover:text-light-secondary-container transition-colors"
                  >
                    +91 84463 09771
                  </a>
                  <a
                    href="tel:+919607310771"
                    className="hover:text-light-secondary-container transition-colors"
                  >
                    +91 96073 10771
                  </a>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail
                  className="h-4 w-4 text-light-secondary-container shrink-0"
                  aria-hidden="true"
                />
                <a
                  href="mailto:balajimall016@gmail.com"
                  className="hover:text-light-secondary-container transition-colors break-all"
                >
                  balajimall016@gmail.com
                </a>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin
                  className="h-4 w-4 text-light-secondary-container shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>Om Garjana Chowk, Saiful, Solapur, Maharashtra 413004</span>
              </div>
            </div>
          </div>

          {/* Column 4: Our City Products */}
          <div className="flex flex-col gap-3">
            <h3 className="font-title text-base font-semibold text-light-secondary-container">
              {t.footerCities}
            </h3>
            <p className="font-body text-sm text-light-inverse-on-surface/80">
              {t.footerCitiesSub}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {CITIES.map((city) => (
                <button
                  key={city}
                  type="button"
                  onClick={() =>
                    onOpenQuote(`Wholesale Raisins Delivery — ${city}`)
                  }
                  className="px-2.5 py-1 rounded-full bg-light-inverse-on-surface/15 hover:bg-light-secondary-container hover:text-light-on-secondary-container transition-colors font-label text-xs font-medium cursor-pointer"
                >
                  {city}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-light-inverse-on-surface/20 flex flex-col sm:flex-row items-center justify-between gap-2 font-label text-xs font-medium text-light-inverse-on-surface/75">
          <span>{t.copyright}</span>
          <div className="flex items-center gap-4">
            <span>{t.utilityShipping}</span>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-light-inverse-on-surface/10 hover:bg-light-secondary-container hover:text-light-on-secondary-container transition-colors"
            >
              <Lock className="h-3 w-3" aria-hidden="true" />
              <span>Admin</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
