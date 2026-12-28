import { useState } from 'react';
import { Leaf } from 'lucide-react';

/** Local artwork bundled with the site, used when a remote photo cannot load. */
export const productArt = (id: string) => `/img/${id.replace(/^g-/, '').replace('-raisins', '')}.webp`;

interface ResilientImageProps {
  fallbackSrc?: string;
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  variant?: 'default' | 'dark';
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  variant = 'default',
  fallbackSrc,
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed && fallbackSrc) {
    return <img src={fallbackSrc} alt={alt} loading="lazy" className={className} />;
  }

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-3 p-6 text-center ${
          variant === 'dark'
            ? 'bg-gradient-to-br from-light-primary via-light-inverse-surface to-light-primary-container text-light-inverse-on-surface'
            : 'bg-gradient-to-br from-light-surface-container via-light-surface-variant to-light-surface-container-low text-light-primary'
        } ${className}`}
      >
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-full ${
            variant === 'dark'
              ? 'bg-light-on-primary/15 text-light-secondary-container'
              : 'bg-light-primary/10 text-light-primary'
          }`}
        >
          <Leaf className="h-6 w-6" aria-hidden="true" />
        </div>
        <span className="font-headline text-base font-semibold opacity-90">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
