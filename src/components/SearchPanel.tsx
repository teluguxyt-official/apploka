import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, FileText, Gamepad2, Loader2, Newspaper, Search, ShoppingBag, Smartphone, X } from 'lucide-react';
import { useSite } from '../data/listings';
import { badgeClass } from './ItemCard';
import { cn } from '@/lib/utils';

type Result = { key: string; title: string; desc: string; image: string; type: string; to: string };

/** Searches the already-loaded, lightweight site index (no extra network calls per keystroke). */
function useSearch(q: string) {
  const { listings, blogs } = useSite();
  const index = useMemo<(Result & { hay: string })[]>(() => [
    ...listings.map((l) => ({ key: l.id, title: l.title, desc: l.description, image: l.icon || l.image, type: l.category, to: `/item/${l.id}`,
      hay: `${l.title} ${l.description} ${l.category} ${l.toolType} ${l.platform}`.toLowerCase() })),
    ...blogs.map((b) => ({ key: b.id, title: b.title, desc: b.excerpt, image: b.image, type: 'Blog', to: `/blog/${b.slug}`,
      hay: `${b.title} ${b.excerpt} ${b.category} ${b.tags} ${b.author}`.toLowerCase() })),
  ], [listings, blogs]);
  const terms = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return terms.length ? index.filter((r) => terms.every((t) => r.hay.includes(t)))
    .sort((a, b) => Number(b.title.toLowerCase().startsWith(terms[0])) - Number(a.title.toLowerCase().startsWith(terms[0]))).slice(0, 8) : [];
}

export default function SearchPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState('');
  const { loading } = useSite();
  const results = useSearch(q);
  const nav = useNavigate();
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setTimeout(() => input.current?.focus(), 30);
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [open]);

  const go = (to: string) => { nav(to); setQ(''); onClose(); };
  const quick = [['Apps', '/apps', Smartphone], ['Games', '/games', Gamepad2], ['Products', '/products', ShoppingBag], ['Blog', '/blog', Newspaper]] as const;

  return (
    <>
      <div onClick={onClose} className={cn('fixed inset-0 z-[60] hidden bg-black/40 backdrop-blur-sm transition-opacity duration-200 md:block', open ? 'opacity-100' : 'pointer-events-none opacity-0')} />
      <div role="dialog" aria-modal="true" aria-label="Search"
        className={cn('fixed inset-0 z-[61] flex flex-col bg-background transition-all duration-200 ease-out md:inset-x-0 md:bottom-auto md:top-24 md:mx-auto md:max-h-[70vh] md:max-w-xl md:rounded-3xl md:border md:shadow-2xl',
          open ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0 md:-translate-y-2')}>
        <form onSubmit={(e) => { e.preventDefault(); if (results[0]) go(results[0].to); }}
          className="flex items-center gap-2 border-b px-3 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] md:px-4 md:pt-3">
          <button type="button" onClick={onClose} aria-label="Close search" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full hover:bg-muted md:hidden">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="flex h-11 flex-1 items-center gap-2 rounded-full bg-muted px-4 ring-primary/40 focus-within:ring-2 md:bg-transparent md:px-1 md:ring-0">
            <Search className="h-[18px] w-[18px] shrink-0 text-muted-foreground" />
            <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search apps, games, products, blog"
              type="search" inputMode="search" enterKeyHint="search" autoComplete="off" autoCorrect="off" spellCheck={false}
              className="h-full w-full min-w-0 bg-transparent text-base outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden" />
            {q && <button type="button" onClick={() => { setQ(''); input.current?.focus(); }} aria-label="Clear" className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted-foreground/20"><X className="h-3.5 w-3.5" /></button>}
          </div>
          <button type="button" onClick={onClose} className="hidden h-9 shrink-0 rounded-full px-3 text-sm text-muted-foreground hover:bg-muted md:block">Esc</button>
        </form>
        <div className="flex-1 overflow-y-auto overscroll-contain pb-[env(safe-area-inset-bottom)]">
          {loading ? (
            <p className="flex items-center justify-center gap-2 p-10 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />Loading…</p>
          ) : !q.trim() ? (
            <div className="p-4">
              <p className="px-1 pb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground/70">Browse</p>
              <div className="grid grid-cols-2 gap-2">
                {quick.map(([label, to, Icon]) => (
                  <button key={to} onClick={() => go(to)} className="flex h-14 items-center gap-3 rounded-2xl border bg-card px-4 text-sm font-medium transition-colors active:scale-[0.98] hover:bg-muted">
                    <Icon className="h-5 w-5 text-primary" />{label}
                  </button>
                ))}
              </div>
            </div>
          ) : results.length ? (
            <div className="p-2">
              <p className="px-3 pb-1 pt-2 text-xs text-muted-foreground">{results.length} result{results.length > 1 ? 's' : ''}</p>
              {results.map((r) => (
                <button key={r.key} onClick={() => go(r.to)} className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors hover:bg-muted active:bg-muted">
                  {r.image ? <img src={r.image} alt="" className="h-12 w-12 shrink-0 rounded-xl object-cover" loading="lazy" />
                    : <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-muted"><FileText className="h-5 w-5 text-muted-foreground" /></div>}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] font-medium">{r.title}</p>
                    {r.desc && <p className="line-clamp-1 text-[13px] text-muted-foreground">{r.desc}</p>}
                  </div>
                  <span className={cn('shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium', badgeClass[r.type] ?? 'bg-muted text-muted-foreground')}>{r.type}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center p-10 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-muted"><Search className="h-5 w-5 text-muted-foreground" /></div>
              <p className="mt-3 text-sm font-medium">No results for "{q}"</p><p className="mt-1 text-xs text-muted-foreground">Try a different word or check the spelling.</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
