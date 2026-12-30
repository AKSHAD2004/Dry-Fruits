import { useEffect, useState } from 'react';
import {
  BadgeCheck,
  Menu,
  MessageCircle,
  Star,
  Truck,
  X,
} from 'lucide-react';
import { Language, UI_COPY } from '../data/balajiData';

interface HeaderProps {
  lang: Language;
  onLanguageChange: (lang: Language) => void;
  activeSection: string;
  onOpenQuote: (subject: string) => void;
}

const LANGUAGES: { code: Language; label: string }[] = [
  { code: 'en', label: 'EN' },
  { code: 'hi', label: 'HI' },
  { code: 'fr', label: 'FR' },
];

export function Header({
  lang,
  onLanguageChange,
  activeSection,
  onOpenQuote,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrollRatio, setScrollRatio] = useState(0);
  const t = UI_COPY[lang];

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [mobileOpen]);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      setScrollRatio(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems = [
    { id: 'home', href: '#home', label: t.nav.home },
    { id: 'about', href: '#about', label: t.nav.about },
    { id: 'products', href: '#products', label: t.nav.products },
    { id: 'gallery', href: '#gallery', label: t.nav.gallery },
    { id: 'contact', href: '#contact', label: t.nav.contact },
  ];

  return (
    <>
      {/* Top Utility Bar */}
      <div className="bg-light-primary text-light-on-primary">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <Truck className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 text-light-secondary-container" aria-hidden="true" />
            <span className="font-label text-[11px] sm:text-xs font-semibold tracking-wide uppercase truncate">
              {t.utilityShipping}
            </span>
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <div className="hidden sm:flex items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-xs font-medium whitespace-nowrap">
                <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.indiaMart}</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-xs font-medium whitespace-nowrap">
                <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                <span>{t.justDial}</span>
              </span>
            </div>
            <div
              className="flex items-center gap-0.5 bg-light-primary-container rounded-full p-0.5"
              role="group"
              aria-label="Language selector"
            >
              {LANGUAGES.map((option) => {
                const isActive = lang === option.code;
                return (
                  <button
                    key={option.code}
                    type="button"
                    onClick={() => onLanguageChange(option.code)}
                    aria-pressed={isActive}
                    className={`px-2.5 py-0.5 rounded-full font-label text-xs font-medium transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-secondary-container ${
                      isActive
                        ? 'bg-light-on-primary text-light-primary'
                        : 'text-light-on-primary hover:bg-light-primary'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Main Header */}
      <header className="sticky top-0 z-40 bg-light-surface/98 backdrop-blur-xs border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-3 sm:gap-4">
          {/* Brand Mark */}
          <a href="#home" className="flex items-center gap-2 sm:gap-2.5 group shrink-0">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#2A1020] overflow-hidden flex items-center justify-center shrink-0 ring-1 ring-[#F2B63D]/40 transition-transform duration-150 group-hover:scale-105">
              <img src="/logo.jpg" alt="Balaji Mall logo" className="w-full h-full object-cover scale-110" />
            </div>
            <div className="flex flex-col">
              <span className="font-headline text-lg sm:text-xl font-semibold text-light-on-surface leading-tight whitespace-nowrap">
                Balaji Mall
              </span>
              <span className="font-label text-[11px] sm:text-xs font-medium text-light-on-surface-variant whitespace-nowrap">
                {t.locationShort}
              </span>
            </div>
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-8" aria-label="Main navigation">
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  className={`font-label text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 relative py-1 ${
                    isActive
                      ? 'text-light-primary'
                      : 'text-light-on-surface-variant hover:text-light-primary'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      className="absolute left-0 right-0 -bottom-0.5 h-0.5 rounded-full bg-light-primary"
                      aria-hidden="true"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Header Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onOpenQuote('WhatsApp Channel & Bulk Price List')}
              className="hidden sm:inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-sm font-semibold transition-all duration-200 hover:bg-light-primary-container hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary whitespace-nowrap shrink-0 cursor-pointer"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>{t.joinWhatsapp}</span>
            </button>

            <button
              type="button"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant transition-colors duration-150 hover:bg-light-surface-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary cursor-pointer"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileOpen && (
          <div className="lg:hidden animate-slide-down border-t border-light-outline-variant bg-light-surface-container-lowest px-4 py-5 shadow-md">
            <nav className="flex flex-col gap-3" aria-label="Mobile navigation">
              {navItems.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`font-label text-sm font-semibold py-2 px-2 rounded-md transition-colors ${
                    activeSection === item.id
                      ? 'text-light-primary bg-light-surface-container'
                      : 'text-light-on-surface hover:bg-light-surface-container-low'
                  }`}
                >
                  {item.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenQuote('WhatsApp Channel & Bulk Price List');
                }}
                className="mt-2 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-sm font-semibold cursor-pointer"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>{t.joinWhatsapp}</span>
              </button>
            </nav>
          </div>
        )}
        <div
          className="scroll-progress"
          style={{ transform: `scaleX(${scrollRatio})` }}
          aria-hidden="true"
        />
      </header>
    </>
  );
}
