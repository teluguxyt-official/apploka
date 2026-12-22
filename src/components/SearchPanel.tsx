import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CaretRight, CircleNotch, DeviceMobile, FileText, GameController, MagnifyingGlass, Newspaper, ShoppingBag, X } from '@/components/icons';
import { useSite } from '../data/listings';
import { badgeClass } from './ItemCard';
import SmartImage from './SmartImage';
import { useSearchIndex } from '@/lib/use-search-index';
import { search, type SearchDoc, type TextPart } from '@/lib/search';
import { cn } from '@/lib/utils';

const TYPE_ICON: Record<string, typeof FileText> = { Apps: DeviceMobile, Games: GameController, Products: ShoppingBag, Blog: Newspaper, Page: FileText };

/** Render text with matched query runs highlighted. */
export function Highlight({ parts, className }: { parts: TextPart[]; className?: string }) {
  return (
    <span className={className}>
      {parts.map((p, i) => (p.hit ? <mark key={i} className="rounded-[3px] bg-primary/25 px-0.5 text-foreground">{p.text}</mark> : <span key={i}>{p.text}</span>))}
    </span>
  );
}

/** One result row, shared by the quick panel and the full search page. */
export function ResultRow({ doc, query, active, onNavigate }: { doc: SearchDoc; query: string; active?: boolean; onNavigate?: () => void }) {
  const hits = useMemo(() => search([doc], query, 1)[0], [doc, query]);
  const titleParts = hits?.titleParts ?? [{ text: doc.title, hit: false }];
  const subParts = hits?.subtitleParts ?? [];
  const Icon = TYPE_ICON[doc.type] ?? FileText;
  return (
    <Link
      to={doc.to}
      onClick={onNavigate}
      data-active={active || undefined}
      className={cn(
        'flex w-full items-center gap-3.5 rounded-xl px-3 py-2.5 text-left transition-colors',
        active ? 'bg-foreground/[0.07]' : 'hover:bg-foreground/[0.04]',
      )}
    >
      <span className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-foreground/[0.05] ring-1 ring-foreground/10">
        {doc.image
          ? <SmartImage src={doc.image} alt="" className="h-full w-full object-cover" fallback={<Icon className="h-5 w-5 text-foreground/45" />} />
          : <Icon className="h-5 w-5 text-foreground/45" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-medium leading-snug">
          <Highlight parts={titleParts} />
        </span>
        {doc.subtitle && (
          <span className="mt-0.5 line-clamp-1 block text-[13px] leading-snug text-muted-foreground">
            <Highlight parts={subParts.length ? subParts : [{ text: doc.subtitle, hit: false }]} />
          </span>
        )}
      </span>
      <span className={cn('chip hidden shrink-0 sm:block', badgeClass[doc.type] ?? 'text-muted-foreground')}>{doc.type}</span>
      <CaretRight className="h-4 w-4 shrink-0 text-foreground/25" />
    </Link>
  );
}

export const SEARCH_QUICK = [
  { label: 'Apps', to: '/apps', Icon: DeviceMobile },
  { label: 'Games', to: '/games', Icon: GameController },
  { label: 'Products', to: '/products', Icon: ShoppingBag },
  { label: 'Blog', to: '/blog', Icon: Newspaper },
];

/**
 * Quick search — opens over the page, filters the whole site as you type and
 * keeps modifier-clicks working (results are real links, so Shift/Ctrl-click
 * opens them in a new tab).
 */
export default function SearchPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const docs = useSearchIndex();
  const { loading } = useSite();
  const nav = useNavigate();
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);

  const results = useMemo(() => search(docs, q, 8), [docs, q]);
  const total = useMemo(() => search(docs, q, 200).length, [docs, q]);
  const query = q.trim();

  useEffect(() => { setActive(0); }, [q]);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => input.current?.focus(), 30);
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', esc);
    return () => { clearTimeout(t); window.removeEventListener('keydown', esc); };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    list.current?.querySelector('[data-active]')?.scrollIntoView({ block: 'nearest' });
  }, [active, open]);

  const go = (to: string) => { nav(to); onClose(); };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(results.length - 1, a + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
    else if (e.key === 'Enter') {
      e.preventDefault();
      if (query && e.shiftKey) return go(`/search?q=${encodeURIComponent(query)}`);
      const target = results[active];
      if (target && !(e.metaKey || e.ctrlKey)) { e.preventDefault(); go(target.to); }
      else if (query) { e.preventDefault(); go(`/search?q=${encodeURIComponent(query)}`); }
    }
  };

  return (
    <>
      <div
        onClick={onClose}
        aria-hidden
        className={cn('fixed inset-0 z-[60] bg-black/60 backdrop-blur-[2px] transition-opacity duration-200', open ? 'opacity-100' : 'pointer-events-none opacity-0')}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search"
        onKeyDown={onKeyDown}
        className={cn(
          'fixed inset-x-0 top-0 z-[61] flex h-[100dvh] flex-col bg-background transition-all duration-200 ease-out',
          'md:inset-x-auto md:left-1/2 md:top-[10vh] md:h-auto md:max-h-[74vh] md:w-[min(42rem,calc(100vw-3rem))] md:-translate-x-1/2 md:rounded-2xl md:border md:border-foreground/10 md:bg-card md:shadow-[0_40px_90px_-30px_rgb(0_0_0/0.7)]',
          open ? 'translate-y-0 opacity-100' : 'pointer-events-none -translate-y-3 opacity-0 md:-translate-y-3',
        )}
      >
        <div className="flex items-center gap-2 border-b border-foreground/[0.08] px-3 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] md:px-4 md:pt-3">
          <button type="button" onClick={onClose} aria-label="Close search" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full hover:bg-foreground/[0.06] md:hidden">
            <ArrowLeft weight="bold" className="h-5 w-5" />
          </button>
          <div className="flex h-11 flex-1 items-center gap-2.5 rounded-full bg-foreground/[0.05] px-4 md:bg-transparent md:px-1">
            <MagnifyingGlass weight="bold" className="h-[18px] w-[18px] shrink-0 text-foreground/40" />
            <input
              ref={input}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search apps, games, products, guides…"
              aria-label="Search the site"
              type="search"
              inputMode="search"
              enterKeyHint="search"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              className="h-full w-full min-w-0 bg-transparent text-base outline-none placeholder:text-foreground/35 [&::-webkit-search-cancel-button]:hidden"
            />
            {q && (
              <button type="button" onClick={() => { setQ(''); input.current?.focus(); }} aria-label="Clear search" className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-foreground/10">
                <X weight="bold" className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <button type="button" onClick={onClose} aria-label="Close search" className="hidden h-7 shrink-0 rounded-full border border-foreground/10 px-2.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-foreground/50 hover:text-foreground md:block">
            Esc
          </button>
        </div>

        <div ref={list} className="flex-1 overflow-y-auto overscroll-contain p-2 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          {loading ? (
            <p className="flex items-center justify-center gap-2 p-10 text-sm text-muted-foreground"><CircleNotch className="h-4 w-4 animate-spin" />Loading…</p>
          ) : !query ? (
            <div className="p-2">
              <p className="px-2 pb-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-foreground/40">Browse</p>
              <div className="grid grid-cols-2 gap-2">
                {SEARCH_QUICK.map(({ label, to, Icon }) => (
                  <Link key={to} to={to} onClick={onClose} className="flex h-12 items-center gap-3 rounded-xl border border-foreground/[0.08] bg-background/60 px-3.5 text-sm font-medium transition-colors hover:border-primary/40 hover:text-primary">
                    <Icon className="h-[18px] w-[18px] text-primary" />{label}
                  </Link>
                ))}
              </div>
              <p className="mt-4 px-2 text-xs leading-relaxed text-muted-foreground">
                Type anything — a name, a platform, a topic. Results appear as you type and nothing you search leaves your browser.
              </p>
            </div>
          ) : results.length ? (
            <div>
              <p className="px-3 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-foreground/40">
                {total} result{total === 1 ? '' : 's'} for “{query}”
              </p>
              {results.map((r, i) => (
                <ResultRow key={r.key} doc={r} query={query} active={i === active} onNavigate={onClose} />
              ))}
              <Link
                to={`/search?q=${encodeURIComponent(query)}`}
                onClick={onClose}
                className="mt-1 flex items-center justify-between rounded-xl px-3 py-3 text-[13px] font-medium text-primary transition-colors hover:bg-primary/[0.08]"
              >
                <span>See all results for “{query}”</span>
                <CaretRight weight="bold" className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <div className="flex flex-col items-center px-6 py-10 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-foreground/[0.05]"><MagnifyingGlass className="h-5 w-5 text-foreground/40" /></span>
              <p className="mt-3 text-sm font-medium">No results for “{query}”</p>
              <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted-foreground">Check the spelling, or try a shorter word — “game”, “photo”, “pdf”.</p>
            </div>
          )}
        </div>

        <div className="hidden items-center justify-between border-t border-foreground/[0.08] px-4 py-2.5 text-[11px] text-foreground/40 md:flex">
          <span><kbd className="font-sans font-medium text-foreground/60">↑ ↓</kbd> to navigate · <kbd className="font-sans font-medium text-foreground/60">Enter</kbd> to open</span>
          <span><kbd className="font-sans font-medium text-foreground/60">Shift + Enter</kbd> to see every result</span>
        </div>
      </div>
    </>
  );
}
