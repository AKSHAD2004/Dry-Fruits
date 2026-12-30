import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AboutSection } from './components/AboutSection';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { Footer } from './components/Footer';
import { FounderSection } from './components/FounderSection';
import { GallerySection } from './components/GallerySection';
import { Header } from './components/Header';
import { HeroCarousel } from './components/HeroCarousel';
import { IntroAnimation, shouldPlayIntro } from './components/IntroAnimation';
import { RaisinStrip } from './components/RaisinStrip';
import { MetricsBanner } from './components/MetricsBanner';
import { PolicyModal } from './components/PolicyModal';
import { ProductDetailModal } from './components/ProductDetailModal';
import { ProductsSection } from './components/ProductsSection';
import { QuoteModal } from './components/QuoteModal';
import { ReviewsSection } from './components/ReviewsSection';
import { Language, PolicyKey, ProductItem } from './data/balajiData';
import { useSiteContent } from './hooks/useSiteContent';

const AdminApp = lazy(() => import('./admin/AdminApp'));

const SECTION_IDS = ['home', 'about', 'products', 'gallery', 'contact'];

function PublicSite() {
  const [lang, setLang] = useState<Language>('en');
  const [activeSection, setActiveSection] = useState<string>('home');
  const [quoteSubject, setQuoteSubject] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(
    null
  );
  const [activePolicy, setActivePolicy] = useState<PolicyKey | null>(null);

  const [showIntro, setShowIntro] = useState(shouldPlayIntro);
  const finishIntro = useCallback(() => setShowIntro(false), []);
  const { products, gallery, reviews, settings } = useSiteContent();

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.4, 0.7] }
    );

    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface font-body">
      {showIntro && <IntroAnimation onDone={finishIntro} />}

      <Header
        lang={lang}
        onLanguageChange={setLang}
        activeSection={activeSection}
        onOpenQuote={setQuoteSubject}
      />

      <main className="flex-1">
        <HeroCarousel
          lang={lang}
          ready={!showIntro}
          products={products}
          onOpenQuote={setQuoteSubject}
          onSelectProduct={setSelectedProduct}
        />
        <RaisinStrip />
        <AboutSection lang={lang} settings={settings} />
        <ProductsSection
          lang={lang}
          products={products}
          onOpenQuote={setQuoteSubject}
          onSelectProduct={setSelectedProduct}
        />
        <MetricsBanner lang={lang} />
        <GallerySection lang={lang} items={gallery} />
        <ReviewsSection lang={lang} reviews={reviews} />
        <FounderSection lang={lang} settings={settings} />
      </main>

      <Footer
        lang={lang}
        settings={settings}
        onOpenPolicy={setActivePolicy}
        onOpenQuote={setQuoteSubject}
      />

      <QuoteModal
        isOpen={quoteSubject !== null}
        subject={quoteSubject || 'General Wholesale Inquiry'}
        onClose={() => setQuoteSubject(null)}
      />

      <ProductDetailModal
        product={selectedProduct}
        lang={lang}
        onClose={() => setSelectedProduct(null)}
        onInquire={setQuoteSubject}
      />

      <PolicyModal
        policyKey={activePolicy}
        onClose={() => setActivePolicy(null)}
      />

      <FloatingWhatsApp whatsappNumber={settings.whatsappNumber} />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/admin/*"
          element={
            <Suspense
              fallback={
                <div className="min-h-screen flex items-center justify-center bg-[#f6f7f9] text-[#1c1e21] font-sans text-sm">
                  Loading Balaji Mall Admin...
                </div>
              }
            >
              <AdminApp />
            </Suspense>
          }
        />
        <Route path="*" element={<PublicSite />} />
      </Routes>
    </BrowserRouter>
  );
}
