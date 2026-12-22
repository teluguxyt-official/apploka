import { useState, type ReactNode } from 'react';

/**
 * An <img> that swaps to a designed placeholder when the source fails to load
 * (several listings point at expired third-party image links).
 */
export default function SmartImage({ src, alt, className, fallback, loading = 'lazy' }: {
  src?: string;
  alt: string;
  className?: string;
  fallback?: ReactNode;
  loading?: 'lazy' | 'eager';
}) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return <>{fallback ?? null}</>;
  return <img src={src} alt={alt} loading={loading} onError={() => setFailed(true)} className={className} />;
}

/** Dark gradient monogram used wherever a listing image is missing. */
export function Monogram({ text, className }: { text: string; className?: string }) {
  return (
    <div
      aria-hidden
      className={`flex items-center justify-center bg-[radial-gradient(circle_at_30%_20%,hsl(var(--primary)/0.32),transparent_62%),linear-gradient(160deg,hsl(222_30%_12%),hsl(222_36%_7%))] ${className ?? ''}`}
    >
      <span className="font-display text-5xl leading-none text-foreground/25">{text.trim().charAt(0).toUpperCase() || 'A'}</span>
    </div>
  );
}
