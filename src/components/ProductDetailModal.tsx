import { useEffect } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { Language, ProductItem, UI_COPY } from '../data/balajiData';
import { productArt, ResilientImage } from './ResilientImage';

interface ProductDetailModalProps {
  product: ProductItem | null;
  lang: Language;
  onClose: () => void;
  onInquire: (subject: string) => void;
}

function isGifMedia(url: string): boolean {
  return /\.gif(\?|#|$)/i.test(url.trim()) || url.trim().startsWith('data:image/gif');
}

function getYouTubeEmbedUrl(url: string): string | null {
  try {
    const u = new URL(url.trim());
    if (u.hostname.includes('youtu.be')) {
      const id = u.pathname.replace(/^\//, '').split('/')[0];
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (u.hostname.includes('youtube.com')) {
      const id = u.searchParams.get('v') || u.pathname.split('/shorts/')[1]?.split('/')[0];
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
  } catch {
    return null;
  }
  return null;
}

export function ProductDetailModal({
  product,
  lang,
  onClose,
  onInquire,
}: ProductDetailModalProps) {
  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  if (!product) return null;
  const t = UI_COPY[lang];

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-light-scrim/65"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-detail-title"
      onClick={onClose}
    >
      <div
        className="animate-modal-in w-full max-w-2xl max-h-[90svh] overflow-y-auto bg-light-surface-container-lowest rounded-2xl border border-light-outline-variant shadow-xl grid grid-cols-1 md:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="md:col-span-5 bg-light-surface-container relative aspect-[4/3] md:aspect-auto">
          {product.videoUrl ? (
            (() => {
              const ytUrl = getYouTubeEmbedUrl(product.videoUrl);
              if (ytUrl) {
                return (
                  <iframe
                    src={ytUrl}
                    title={`${product.name[lang]} video`}
                    className="w-full h-full min-h-[240px]"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                );
              }
              if (isGifMedia(product.videoUrl)) {
                return (
                  <img
                    src={product.videoUrl}
                    alt={`${product.name[lang]} preview`}
                    className="w-full h-full object-cover"
                  />
                );
              }
              return (
                <video
                  src={product.videoUrl}
                  poster={product.imageUrl || productArt(product.id)}
                  controls
                  playsInline
                  autoPlay
                  muted
                  loop
                  preload="metadata"
                  className="w-full h-full object-cover"
                />
              );
            })()
          ) : (
            <ResilientImage
              src={product.imageUrl}
              alt={product.imageAlt}
              fallbackSrc={productArt(product.id)}
              className="w-full h-full object-cover"
            />
          )}
        </div>
        <div className="md:col-span-7 p-6 flex flex-col justify-between gap-5">
          <div className="flex flex-col gap-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-label text-xs font-semibold text-light-primary mb-1">
                  {product.badge[lang]} · {product.packSpec[lang]}
                </p>
                <h3
                  id="product-detail-title"
                  className="font-headline text-2xl font-semibold text-light-on-surface"
                >
                  {product.name[lang]}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close product details"
                className="w-9 h-9 rounded-full bg-light-surface-container text-light-on-surface hover:bg-light-surface-container-high inline-flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <p className="font-body text-sm leading-[22px] text-light-on-surface-variant">
              {product.gradeNotes}
            </p>

            <dl className="grid grid-cols-1 gap-2 pt-2 border-t border-light-surface-container text-xs">
              {product.pricePerKg ? (
                <div className="flex items-center justify-between gap-4">
                  <dt className="font-label font-semibold text-light-on-surface-variant">
                    Wholesale Price
                  </dt>
                  <dd className="font-mono font-semibold text-light-primary tabular-nums">
                    ₹{product.pricePerKg.toLocaleString('en-IN')} / kg
                  </dd>
                </div>
              ) : null}
              <div className="flex items-center justify-between gap-4">
                <dt className="font-label font-semibold text-light-on-surface-variant">
                  Origin
                </dt>
                <dd className="font-body text-light-on-surface text-right">
                  {product.origin}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="font-label font-semibold text-light-on-surface-variant">
                  Moisture
                </dt>
                <dd className="font-mono text-light-on-surface tabular-nums">
                  {product.moisture}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="font-label font-semibold text-light-on-surface-variant">
                  Shelf Life
                </dt>
                <dd className="font-body text-light-on-surface text-right">
                  {product.shelfLife}
                </dd>
              </div>
            </dl>

            <div className="pt-2 border-t border-light-surface-container">
              <p className="font-label text-xs font-semibold text-light-on-surface-variant mb-1.5">
                Available Wholesale Packs
              </p>
              <p className="font-mono text-xs text-light-on-surface leading-relaxed">
                {product.packOptions.join(' · ')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onInquire(product.name.en);
            }}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-sm font-semibold hover:bg-light-primary-container transition-colors cursor-pointer"
          >
            <span>{t.inquireNow}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
