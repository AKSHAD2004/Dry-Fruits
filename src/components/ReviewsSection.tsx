import { useState } from 'react';
import { ArrowLeft, ArrowRight, Star } from 'lucide-react';
import { Language, REVIEWS, ReviewItem, UI_COPY } from '../data/balajiData';
import { Reveal } from './Reveal';

interface ReviewsSectionProps {
  lang: Language;
  reviews?: ReviewItem[];
}

const PER_PAGE = 3;

export function ReviewsSection({ lang, reviews = REVIEWS }: ReviewsSectionProps) {
  const t = UI_COPY[lang];
  const [page, setPage] = useState(0);
  const totalPages = Math.max(1, Math.ceil(reviews.length / PER_PAGE));

  const visibleReviews = reviews.slice(
    page * PER_PAGE,
    page * PER_PAGE + PER_PAGE
  );

  return (
    <section
      id="reviews"
      className="py-12 md:py-16 bg-orchard bg-orchard-deep"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col gap-8">
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex flex-col gap-2">
            <span className="font-label text-xs font-semibold text-light-primary uppercase tracking-wider">
              {t.reviewsKicker}
            </span>
            <h2 className="font-display text-[28px] leading-[34px] md:text-[40px] md:leading-[46px] font-semibold tracking-[-0.012em] text-light-on-surface text-balance">
              {t.reviewsTitle}
            </h2>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setPage((p) => (p - 1 + totalPages) % totalPages)}
              aria-label="Previous reviews"
              className="w-11 h-11 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container inline-flex items-center justify-center transition-colors duration-150 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="font-mono text-xs font-medium text-light-on-surface-variant px-2 tabular-nums">
              {page + 1} / {totalPages}
            </span>
            <button
              type="button"
              onClick={() => setPage((p) => (p + 1) % totalPages)}
              aria-label="Next reviews"
              className="w-11 h-11 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container inline-flex items-center justify-center transition-colors duration-150 cursor-pointer"
            >
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {visibleReviews.map((review, idx) => (
            <article
              key={`${page}-${review.id}`}
              style={{ animationDelay: `${idx * 70}ms` }}
              className="animate-fade-up bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-6 shadow-sm flex flex-col justify-between gap-4 h-full transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lg hover:border-light-primary/35"
            >
              <div className="flex flex-col gap-3">
                <header className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-title text-lg font-semibold text-light-on-surface leading-snug">
                      {review.name}
                    </h3>
                    <p className="font-body text-sm text-light-on-surface-variant">
                      {review.role}
                    </p>
                  </div>
                  <span className="font-label text-xs font-semibold text-light-secondary whitespace-nowrap shrink-0">
                    {t.verifiedLabel}
                  </span>
                </header>
                <p className="font-body text-sm leading-[22px] text-light-on-surface-variant text-pretty">
                  “{review.quote}”
                </p>
              </div>
              <div
                className="flex items-center gap-1 text-accent"
                aria-label="5 out of 5 stars"
              >
                {[0, 1, 2, 3, 4].map((starIdx) => (
                  <Star
                    key={starIdx}
                    className="h-4 w-4 fill-current"
                    aria-hidden="true"
                  />
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
