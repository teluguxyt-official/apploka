import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CaretLeft, CaretRight, MagnifyingGlass, Package } from '@/components/icons';
import { useSite } from '../data/listings';
import ItemCard, { ItemCardSkeleton } from '../components/ItemCard';
import Reveal from '../components/Reveal';
import { search, type SearchDoc } from '@/lib/search';
import { cn } from '@/lib/utils';

const PER_PAGE = 12;
type Sort = 'featured' | 'newest' | 'rating' | 'name';

const SORTS: { value: Sort; label: string }[] = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest' },
  { value: 'rating', label: 'Top rated' },
  { value: 'name', label: 'A–Z' },
];

function Chips({ value, options, onChange }: { value: string; options: string[]; onChange: (v: string) => void }) {
  return (
    <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 md:mx-0 md:px-0">
      {options.map((o) => (
        <button
          key={o}
          onClick={() => onChange(o)}
          className={cn(
            'shrink-0 rounded-full border px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] transition-all duration-300',
            value === o
              ? 'border-primary bg-primary text-primary-foreground shadow-[0_10px_24px_-12px_hsl(var(--primary)/0.9)]'
              : 'border-foreground/10 bg-background/60 text-foreground/60 hover:border-foreground/25 hover:text-foreground',
          )}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

export default function BrowsePage({ category, title, subtitle }: { category: 'Apps' | 'Games' | 'Products'; title: string; subtitle: string }) {
  const { listings, loading } = useSite();
  const [params, setParams] = useSearchParams();
  const [sort, setSort] = useState<Sort>('featured');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  const base = useMemo(() => listings.filter((i) => i.category === category), [listings, category]);
  const groups = useMemo(() => {
    const types = Array.from(new Set(base.map((i) => i.toolType).filter(Boolean)));
    const extra = base.some((i) => i.status === 'upcoming') ? ['Coming soon'] : [];
    return ['All', ...types, ...extra];
  }, [base]);
  const group = groups.includes(params.get('type') ?? '') ? params.get('type')! : 'All';

  useEffect(() => { setPage(1); }, [group, sort, query]);

  const docs = useMemo<SearchDoc[]>(() => base.map((l) => ({
    key: l.id, title: l.title, subtitle: l.description,
    body: [l.description, l.category, l.toolType, l.platform, l.itemType, l.version].join(' '),
    type: l.category, to: `/item/${l.id}`,
  })), [base]);

  const list = useMemo(() => {
    // Same fuzzy, typo-tolerant matcher the site search uses, with rank order.
    const ranked = query.trim() ? search(docs, query, 200) : null;
    const order = ranked ? new Map(ranked.map((h, i) => [h.key, i])) : null;
    return base
      .filter((i) => group === 'All' || (group === 'Coming soon' ? i.status === 'upcoming' : i.toolType === group))
      .filter((i) => !order || order.has(i.id))
      .sort((a, b) => {
        if (order) return (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0);
        return sort === 'name' ? a.title.localeCompare(b.title) : sort === 'rating' ? b.rating - a.rating
          : sort === 'newest' ? b.updatedAt.localeCompare(a.updatedAt) : Number(b.featured) - Number(a.featured) || b.updatedAt.localeCompare(a.updatedAt);
      });
  }, [base, docs, group, sort, query]);

  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const shown = list.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const goPage = (n: number) => { setPage(n); document.getElementById('browse-top')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };

  return (
    <div id="browse-top" className="px-5 py-10 md:px-8 md:py-14">
      {/* Page header */}
      <div className="relative overflow-hidden rounded-3xl border border-foreground/[0.08] bg-card px-6 py-9 md:px-10 md:py-12">
        <div aria-hidden className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-primary/15 blur-[90px]" />
        <p className="eyebrow relative">Library</p>
        <h1 className="relative mt-3 text-3xl font-semibold tracking-tight md:text-5xl">{title}</h1>
        <p className="relative mt-3 max-w-xl text-[15px] leading-relaxed text-muted-foreground">{subtitle}</p>
        {!loading && (
          <p className="relative mt-5 inline-flex items-center gap-2 rounded-full border border-foreground/10 bg-background/70 px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-foreground/60">
            {base.length} {base.length === 1 ? 'item' : 'items'} published
          </p>
        )}
      </div>

      {/* Toolbar */}
      <div className="mt-8 flex flex-col gap-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <label className="relative flex-1 sm:max-w-xs">
            <MagnifyingGlass className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${title.toLowerCase()}…`}
              aria-label={`Search ${title}`}
              className="input h-11 rounded-full pl-10 pr-4 text-[14px]"
            />
          </label>
          <div className="flex items-center gap-1 rounded-full border border-foreground/10 bg-background/60 p-1">
            {SORTS.map((s) => (
              <button
                key={s.value}
                onClick={() => setSort(s.value)}
                className={cn(
                  'rounded-full px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors',
                  sort === s.value ? 'bg-foreground text-background' : 'text-foreground/55 hover:text-foreground',
                )}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
        {groups.length > 1 && <Chips value={group} options={groups} onChange={(v) => setParams(v === 'All' ? {} : { type: v })} />}
      </div>

      {/* Results */}
      <div className="mt-8">
        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2, 3, 4, 5].map((i) => <ItemCardSkeleton key={i} />)}</div>
        ) : shown.length ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((i, n) => (
              <Reveal key={i.id} delay={(n % 3) * 60} className="h-full"><ItemCard item={i} priority={n < 3} /></Reveal>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 rounded-3xl border border-dashed border-foreground/15 px-6 py-16 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-foreground/[0.05] text-foreground/40"><Package className="h-6 w-6" /></span>
            <p className="mt-3 font-medium">{query ? 'No matches' : 'Nothing here yet'}</p>
            <p className="max-w-sm text-sm text-muted-foreground">
              {query ? `Nothing in ${title} matches “${query}”.` : `New ${title.toLowerCase()} will appear here as soon as they're published.`}
            </p>
          </div>
        )}
      </div>

      {pages > 1 && (
        <div className="mt-12 flex items-center justify-center gap-2">
          <button disabled={page === 1} onClick={() => goPage(page - 1)} aria-label="Previous page"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-foreground/10 bg-background text-foreground/70 transition-colors hover:border-primary hover:text-primary disabled:opacity-30">
            <CaretLeft weight="bold" className="h-4 w-4" />
          </button>
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <button key={n} onClick={() => goPage(n)}
              className={cn('h-10 min-w-10 rounded-full px-3 text-sm font-medium transition-colors',
                n === page ? 'bg-primary text-primary-foreground shadow-[0_10px_24px_-12px_hsl(var(--primary)/0.9)]' : 'border border-foreground/10 bg-background text-foreground/70 hover:text-foreground')}>
              {n}
            </button>
          ))}
          <button disabled={page === pages} onClick={() => goPage(page + 1)} aria-label="Next page"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-foreground/10 bg-background text-foreground/70 transition-colors hover:border-primary hover:text-primary disabled:opacity-30">
            <CaretRight weight="bold" className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
