import { useState } from 'react';
import { ArrowRight, Truck } from 'lucide-react';
import {
  Language,
  PRODUCTS,
  ProductCategory,
  ProductItem,
  UI_COPY,
} from '../data/balajiData';
import { productArt, ResilientImage } from './ResilientImage';
import { Reveal } from './Reveal';

interface ProductsSectionProps {
  lang: Language;
  products?: ProductItem[];
  onOpenQuote: (subject: string) => void;
  onSelectProduct: (product: ProductItem) => void;
}

const FILTER_ORDER: ProductCategory[] = [
  'all',
  'green-golden',
  'brown-black',
  'mix',
];

export function ProductsSection({
  lang,
  products = PRODUCTS,
  onOpenQuote,
  onSelectProduct,
}: ProductsSectionProps) {
  const [filter, setFilter] = useState<ProductCategory>('all');
  const t = UI_COPY[lang];

  const visibleProducts = products.filter(
    (product) => filter === 'all' || product.category === filter
  );

  return (
    <section
      id="products"
      className="py-12 md:py-16 bg-orchard bg-orchard-deep"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col gap-8">
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="flex flex-col gap-2 max-w-2xl">
            <span className="font-label text-xs font-semibold text-light-primary uppercase tracking-wider">
              {t.productsKicker}
            </span>
            <h2 className="font-display text-[28px] leading-[34px] md:text-[40px] md:leading-[46px] font-semibold tracking-[-0.012em] text-light-on-surface text-balance">
              {t.productsTitle}
            </h2>
            <p className="font-body text-base leading-[26px] text-light-on-surface-variant text-pretty">
              {t.productsSubtitle}
            </p>
          </div>

          {/* Interactive Category Filters */}
          <div
            className="flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="Filter raisin varieties"
          >
            {FILTER_ORDER.map((category) => {
              const isActive = filter === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setFilter(category)}
                  className={`px-4 py-2 rounded-full font-label text-xs font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-lowest text-light-on-surface-variant border border-light-outline-variant hover:bg-light-surface-container'
                  }`}
                >
                  {t.filters[category]}
                </button>
              );
            })}
          </div>
        </div>
        </Reveal>

        <div
          key={filter}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 items-stretch"
        >
          {visibleProducts.map((product, idx) => (
            <Reveal key={product.id} delayMs={idx * 80} from="zoom" className="flex">
              <article
                className="w-full bg-light-surface-container-lowest rounded-xl border border-light-outline-variant overflow-hidden shadow-sm flex flex-col justify-between transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-lg hover:border-light-primary/40"
              >
                <div>
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className="block w-full aspect-[4/3] overflow-hidden bg-light-surface-container text-left cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-light-primary"
                    aria-label={`View details for ${product.name[lang]}`}
                  >
                    {product.videoUrl && !/youtube\.com|youtu\.be/i.test(product.videoUrl) ? (
                      /\.gif(\?|#|$)/i.test(product.videoUrl) || product.videoUrl.startsWith('data:image/gif') ? (
                        <img
                          src={product.videoUrl}
                          alt={product.imageAlt}
                          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                        />
                      ) : (
                        <video
                          src={product.videoUrl}
                          poster={product.imageUrl || productArt(product.id)}
                          autoPlay
                          muted
                          loop
                          playsInline
                          preload="metadata"
                          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                        />
                      )
                    ) : (
                      <ResilientImage
                        src={product.imageUrl}
                        alt={product.imageAlt}
                        fallbackSrc={productArt(product.id)}
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                    )}
                  </button>
                  <div className="p-6 flex flex-col gap-2">
                    <header className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="font-headline text-xl font-semibold text-light-on-surface hover:text-light-primary transition-colors text-left cursor-pointer"
                      >
                        {product.name[lang]}
                      </button>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {product.videoUrl && (
                          <span className="px-2.5 py-1 rounded-full bg-light-primary/10 text-light-primary font-label text-[11px] font-semibold whitespace-nowrap">
                            Video
                          </span>
                        )}
                        <span
                          className={`px-3 py-1 rounded-full font-label text-xs font-medium whitespace-nowrap shrink-0 ${
                            product.isHighlightedBadge
                              ? 'bg-light-secondary-container text-light-on-secondary-container'
                              : 'bg-light-surface-container text-light-primary'
                          }`}
                        >
                          {product.badge[lang]}
                        </span>
                      </div>
                    </header>
                    <p className="font-body text-sm leading-[22px] text-light-on-surface-variant text-pretty">
                      {product.description[lang]}
                    </p>
                  </div>
                </div>
                <footer className="px-6 pb-6 pt-3 flex items-center justify-between gap-3 border-t border-light-surface-container">
                  <div className="flex flex-col">
                    {product.pricePerKg ? (
                      <span className="font-mono text-sm font-semibold text-light-primary tabular-nums">
                        ₹{product.pricePerKg.toLocaleString('en-IN')}/kg
                      </span>
                    ) : null}
                    <span className="font-mono text-xs font-medium text-light-on-surface-variant tabular-nums">
                      {product.packSpec[lang]}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenQuote(product.name.en)}
                    className="group/btn inline-flex items-center gap-1 font-label text-sm font-semibold text-light-primary hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>{t.inquireNow}</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-200 group-hover/btn:translate-x-1"
                      aria-hidden="true"
                    />
                  </button>
                </footer>
              </article>
            </Reveal>
          ))}

          {/* Custom Bulk Order Card */}
          <Reveal delayMs={visibleProducts.length * 70} className="flex">
            <article className="w-full bg-light-primary text-light-on-primary rounded-xl p-6 flex flex-col justify-between gap-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
              <div className="flex flex-col gap-4">
                <span className="w-12 h-12 rounded-full bg-light-primary-container text-light-on-primary-container inline-flex items-center justify-center">
                  <Truck className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="font-headline text-2xl leading-[30px] font-semibold text-light-on-primary">
                  {t.customBulkTitle}
                </h3>
                <p className="font-body text-sm leading-[22px] text-light-on-primary/90 text-pretty">
                  {t.customBulkBody}
                </p>
              </div>
              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    onOpenQuote('Custom Distributor Order (50+ Boxes)')
                  }
                  className="group/cta w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-sm font-semibold hover:bg-accent transition-all duration-200 cursor-pointer whitespace-nowrap"
                >
                  <span>{t.customBulkCta}</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 group-hover/cta:translate-x-1"
                    aria-hidden="true"
                  />
                </button>
                <a
                  href="tel:+918446310771"
                  className="font-mono text-xs font-medium text-light-on-primary-container text-center hover:text-light-on-primary transition-colors tabular-nums"
                >
                  {t.callPrefix} +91 84463 10771
                </a>
              </div>
            </article>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
