import { useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * An <img> that fades in once decoded and swaps to a designed placeholder when
 * the source fails to load (several listings point at expired third-party links).
 * The fade itself lives in `img.smart-img` in index.css so a caller's own
 * transition utilities (hover zoom, etc.) never cancel it.
 */
export default function SmartImage({ src, alt, className, fallback, loading = 'lazy' }: {
  src?: string;
  alt: string;
  className?: string;
  fallback?: ReactNode;
  loading?: 'lazy' | 'eager';
}) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  if (!src || failed) return <>{fallback ?? null}</>;
  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      decoding="async"
      draggable={false}
      data-loaded={loaded}
      onLoad={() => setLoaded(true)}
      onError={() => setFailed(true)}
      className={cn('smart-img', className)}
    />
  );
}

/** App-icon tile built from a listing's initial, used wherever artwork is missing. */
export function Monogram({ text, className }: { text: string; className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        'flex items-center justify-center bg-[radial-gradient(circle_at_30%_20%,hsl(var(--primary)/0.3),transparent_62%),linear-gradient(160deg,hsl(var(--muted)),hsl(var(--card)))]',
        className,
      )}
    >
      <span className="font-display text-4xl leading-none text-foreground/30">{text.trim().charAt(0).toUpperCase() || 'A'}</span>
    </div>
  );
}
