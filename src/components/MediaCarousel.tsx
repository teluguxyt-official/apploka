import { useCallback, useEffect, useRef, useState } from 'react';
import { CaretLeft, CaretRight, FilmStrip, Image as ImageIcon, Play } from '@/components/icons';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import SmartImage, { Monogram } from './SmartImage';
import { cn } from '@/lib/utils';

export type MediaKind = 'image' | 'video' | 'embed';
export type MediaItem = { url: string; kind: MediaKind; label?: string };

const YOUTUBE = /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/;
const VIMEO = /vimeo\.com\/(?:video\/)?(\d+)/;
const VIDEO_FILE = /\.(mp4|webm|mov|m4v)(\?|#|$)/i;

/** Classify a media URL so screenshots, clips and embeds can share one carousel. */
export function toMedia(urls: string[], extra?: { url?: string; label?: string }): MediaItem[] {
  const items: MediaItem[] = urls.filter(Boolean).map((url) => ({
    url,
    kind: VIDEO_FILE.test(url) ? 'video' : 'image',
  }));
  const e = extra?.url;
  if (e && (YOUTUBE.test(e) || VIMEO.test(e) || VIDEO_FILE.test(e)) && !items.some((i) => i.url === e)) {
    items.push({ url: e, kind: VIDEO_FILE.test(e) ? 'video' : 'embed', label: extra?.label });
  }
  return items;
}

export function embedSrc(url: string): string | null {
  const yt = url.match(YOUTUBE);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}`;
  const v = url.match(VIMEO);
  if (v) return `https://player.vimeo.com/video/${v[1]}`;
  return null;
}

function Slide({ item, title, active, controls = true }: { item: MediaItem; title: string; active: boolean; controls?: boolean }) {
  if (item.kind === 'image') {
    return (
      <SmartImage
        src={item.url}
        alt={`${title} screenshot`}
        loading={active ? 'eager' : 'lazy'}
        className="h-full w-full object-contain"
        fallback={<Monogram text={title} className="h-full w-full" />}
      />
    );
  }
  if (item.kind === 'video') {
    return <video src={item.url} controls={controls} playsInline preload="metadata" className="h-full w-full rounded-xl object-contain" />;
  }
  const src = embedSrc(item.url);
  return src ? (
    <iframe
      src={src}
      title={`${title} video`}
      loading="lazy"
      allow="accelerometer; clipboard-write; encrypted-media; picture-in-picture"
      allowFullScreen
      className="h-full w-full rounded-xl border-0"
    />
  ) : null;
}

/**
 * Swipeable media viewer: a sliding track for the big view, a snap-scrolling
 * strip of thumbnails underneath, and a lightbox that keeps the same controls.
 */
export default function MediaCarousel({ items, title }: { items: MediaItem[]; title: string }) {
  const [index, setIndex] = useState(0);
  const [drag, setDrag] = useState<number | null>(null);
  const [zoom, setZoom] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const startX = useRef(0);
  const width = useRef(1);
  const moved = useRef(false);
  const strip = useRef<HTMLDivElement>(null);

  const count = items.length;
  const go = useCallback((next: number) => {
    if (count < 1) return;
    setIndex(Math.max(0, Math.min(count - 1, next)));
  }, [count]);

  useEffect(() => { if (index >= count) setIndex(Math.max(0, count - 1)); }, [count, index]);

  // Centre the active thumbnail inside the strip without touching the page
  // scroll — scrollIntoView would drag the whole page down to the carousel.
  useEffect(() => {
    const box = strip.current;
    const el = box?.children[index] as HTMLElement | undefined;
    if (!box || !el) return;
    const left = el.getBoundingClientRect().left - box.getBoundingClientRect().left + box.scrollLeft;
    box.scrollTo({ left: left - (box.clientWidth - el.offsetWidth) / 2, behavior: 'smooth' });
  }, [index]);

  useEffect(() => {
    if (!zoom) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(index + 1);
      if (e.key === 'ArrowLeft') go(index - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoom, index, go]);

  if (!count) return null;

  const onDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('video,iframe')) return;
    startX.current = e.clientX;
    width.current = stage.current?.offsetWidth || 1;
    moved.current = false;
    if (count < 2) return;
    setDrag(0);
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    if (drag === null) return;
    let dx = e.clientX - startX.current;
    if (Math.abs(dx) > 5) moved.current = true;
    if ((index === 0 && dx > 0) || (index === count - 1 && dx < 0)) dx *= 0.32;
    setDrag(dx);
  };
  const onUp = () => {
    if (drag === null) return;
    const cut = Math.max(46, width.current * 0.12);
    if (drag < -cut) go(index + 1);
    else if (drag > cut) go(index - 1);
    setDrag(null);
  };

  const trackStyle = {
    transform: `translate3d(calc(${-index * 100}% + ${drag ?? 0}px), 0, 0)`,
    transition: drag === null ? 'transform 0.65s cubic-bezier(0.22, 0.9, 0.24, 1)' : 'none',
  };

  return (
    <section aria-label={`${title} media`} className="mt-12">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">Screenshots</h2>
        {count > 1 && (
          <div className="flex items-center gap-3">
            <span className="font-mono text-[11px] tabular-nums text-muted-foreground">{String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}</span>
            <div className="flex gap-1.5">
              <button onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous screenshot"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-foreground/10 bg-background text-foreground/70 transition-colors hover:border-primary hover:text-primary disabled:opacity-30">
                <CaretLeft weight="bold" className="h-4 w-4" />
              </button>
              <button onClick={() => go(index + 1)} disabled={index === count - 1} aria-label="Next screenshot"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-foreground/10 bg-background text-foreground/70 transition-colors hover:border-primary hover:text-primary disabled:opacity-30">
                <CaretRight weight="bold" className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      <div
        ref={stage}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onClick={() => { if (!moved.current && items[index]?.kind === 'image') setZoom(true); }}
        className={cn(
          'relative mt-4 aspect-[16/10] overflow-hidden rounded-2xl border border-foreground/10 bg-muted select-none md:aspect-[16/9]',
          count > 1 ? 'cursor-grab active:cursor-grabbing' : items[index]?.kind === 'image' && 'cursor-zoom-in',
        )}
      >
        <div className="flex h-full will-change-transform" style={trackStyle}>
          {items.map((item, i) => (
            <div key={item.url + i} className="relative h-full w-full shrink-0">
              <Slide item={item} title={title} active={i === index} controls={i === index} />
              {item.label && (
                <span className="pointer-events-none absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-background/85 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-foreground/80 backdrop-blur">
                  {item.kind === 'image' ? <ImageIcon className="h-3 w-3" /> : item.kind === 'video' ? <FilmStrip className="h-3 w-3" /> : <Play weight="fill" className="h-3 w-3" />}
                  {item.label}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      {count > 1 && (
        <div ref={strip} className="no-scrollbar mt-3 flex snap-x snap-mandatory gap-2.5 overflow-x-auto pb-1">
          {items.map((item, i) => (
            <button
              key={item.url + i}
              onClick={() => go(i)}
              aria-label={`Show ${item.kind === 'image' ? 'screenshot' : 'video'} ${i + 1}`}
              aria-current={i === index}
              className={cn(
                'relative h-16 w-24 shrink-0 snap-start overflow-hidden rounded-lg border transition-all duration-300 md:h-20 md:w-32',
                i === index ? 'border-primary ring-2 ring-primary/30' : 'border-foreground/10 opacity-55 hover:opacity-90',
              )}
            >
              {item.kind === 'image'
                ? <SmartImage src={item.url} alt="" className="h-full w-full object-cover" fallback={<Monogram text={title} className="h-full w-full" />} />
                : (
                  <span className="flex h-full w-full items-center justify-center bg-foreground/[0.06] text-foreground/70">
                    {item.kind === 'video' ? <FilmStrip className="h-5 w-5" /> : <Play weight="fill" className="h-5 w-5" />}
                  </span>
                )}
            </button>
          ))}
        </div>
      )}

      <Dialog open={zoom} onOpenChange={setZoom}>
        <DialogContent className="max-w-5xl border-0 bg-transparent p-0 shadow-none [&>button]:hidden">
          <DialogTitle className="sr-only">{title} screenshot</DialogTitle>
          <div className="relative overflow-hidden rounded-2xl bg-background/60 backdrop-blur">
            <div className="flex h-[75svh] will-change-transform" style={trackStyle}>
              {items.map((item, i) => (
                <div key={item.url + i} className="flex h-full w-full shrink-0 items-center justify-center">
                  <Slide item={item} title={title} active={i === index} />
                </div>
              ))}
            </div>
            {count > 1 && (
              <>
                <button onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous"
                  className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-background/85 text-foreground shadow-lg backdrop-blur transition-transform hover:scale-105 disabled:opacity-30">
                  <CaretLeft weight="bold" className="h-5 w-5" />
                </button>
                <button onClick={() => go(index + 1)} disabled={index === count - 1} aria-label="Next"
                  className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-background/85 text-foreground shadow-lg backdrop-blur transition-transform hover:scale-105 disabled:opacity-30">
                  <CaretRight weight="bold" className="h-5 w-5" />
                </button>
              </>
            )}
          </div>
          {count > 1 && (
            <div className="mt-3 flex justify-center gap-1.5">
              {items.map((_, i) => (
                <button key={i} aria-label={`Slide ${i + 1}`} onClick={() => go(i)}
                  className={cn('h-1.5 rounded-full transition-all duration-300', i === index ? 'w-6 bg-primary' : 'w-1.5 bg-foreground/30')} />
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
