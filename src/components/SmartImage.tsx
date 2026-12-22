import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * An <img> that fades in once decoded and swaps to a designed placeholder when
 * the source fails to load (several listings point at expired third-party links).
 * The fade itself lives in `img.smart-img` in index.css so a caller's own
 * transition utilities (hover zoom, etc.) never cancel it.
 *
 * An image that was already cached can finish before React attaches `onLoad`,
 * so the ref checks `complete` on mount — without that check a cached image
 * would stay invisible.
 */
export default function SmartImage({ src, alt, className, fallback, loading = 'lazy', priority }: {
  src?: string;
  alt: string;
  className?: string;
  fallback?: ReactNode;
  loading?: 'lazy' | 'eager';
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const img = useRef<HTMLImageElement>(null);

  useEffect(() => {
    setFailed(false);
    setLoaded(false);
  }, [src]);

  useEffect(() => {
    const el = img.current;
    if (!el || !el.complete) return;
    if (el.naturalWidth > 0) setLoaded(true);
    else setFailed(true);
  }, [src]);

  if (!src || failed) return <>{fallback ?? null}</>;
  // `fetchpriority` is written in lowercase so it reaches the DOM as a plain
  // attribute; React 18 warns about the camelCase spelling.
  const priorityAttr = priority ? ({ fetchpriority: 'high' } as Record<string, string>) : {};
  return (
    <img
      ref={img}
      src={src}
      alt={alt}
      loading={loading}
      decoding="async"
      {...priorityAttr}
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
