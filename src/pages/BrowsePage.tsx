import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, PackageOpen } from 'lucide-react';
import { useSite } from '../data/listings';
import ItemCard, { ItemCardSkeleton } from '../components/ItemCard';
import { cn } from '@/lib/utils';

const PER_PAGE = 12;
type Sort = 'featured' | 'newest' | 'rating' | 'name';

function Tabs({ value, options, onChange }: { value: string; options: string[]; onChange: (v: string) => void }) {
  return (
    <div className="-mx-5 flex gap-7 overflow-x-auto px-5 pb-1 [scrollbar-width:none] md:mx-0 md:px-0">
      {options.map((o) => (
        <button key={o} onClick={() => onChange(o)}
          className={cn('relative shrink-0 pb-2 text-[11px] font-medium uppercase tracking-[0.2em] transition-colors after:absolute after:bottom-0 after:left-0 after:h-px after:bg-primary after:transition-all',
            value === o ? 'text-foreground after:w-full' : 'text-foreground/45 after:w-0 hover:text-foreground hover:after:w-full')}>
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
  const [page, setPage] = useState(1);

  const base = useMemo(() => listings.filter((i) => i.category === category), [listings, category]);
  const groups = useMemo(() => {
    return ['All', ...Array.from(new Set(base.map((i) => i.toolType).filter(Boolean))), ...(base.some((i) => i.status === 'upcoming') ? ['Coming soon'] : [])];
  }, [base]);
  const group = groups.includes(params.get('type') ?? '') ? params.get('type')! : 'All';

  useEffect(() => { setPage(1); }, [group, sort]);

  const list = useMemo(() => base
    .filter((i) => group === 'All' || (group === 'Coming soon' ? i.status === 'upcoming' : i.toolType === group))
    .sort((a, b) => sort === 'name' ? a.title.localeCompare(b.title) : sort === 'rating' ? b.rating - a.rating
      : sort === 'newest' ? b.updatedAt.localeCompare(a.updatedAt) : Number(b.featured) - Number(a.featured) || b.updatedAt.localeCompare(a.updatedAt)),
  [base, group, sort]);
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const shown = list.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const goPage = (n: number) => { setPage(n); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  return (
    <div className="px-5 py-10 md:px-8 md:py-14">
      <p className="eyebrow">Library</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight md:text-6xl">{title}</h1>
      <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted-foreground">{subtitle}</p>
      <div className="mt-10 flex flex-col gap-4 border-b border-foreground/[0.08] md:flex-row md:items-end md:justify-between">
        {groups.length > 1 ? <Tabs value={group} options={groups} onChange={(v) => setParams(v === 'All' ? {} : { type: v })} /> : <span className="pb-2" />}
        <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="Sort"
          className="mb-2 h-9 w-fit rounded-sm border border-foreground/10 bg-card px-3 text-[11px] uppercase tracking-[0.14em] text-foreground/70 outline-none focus:border-primary">
          <option value="featured">Featured first</option><option value="newest">Newest</option><option value="rating">Top rated</option><option value="name">Name A–Z</option>
        </select>
      </div>
      <div className="mt-8">
        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map((i) => <ItemCardSkeleton key={i} />)}</div>
        ) : shown.length ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">{shown.map((i) => <div key={i.id} className="page-fade"><ItemCard item={i} /></div>)}</div>
        ) : (
          <div className="flex flex-col items-center gap-2 rounded-md border border-dashed border-foreground/10 px-6 py-16 text-center">
            <PackageOpen className="h-6 w-6 text-foreground/35" />
            <p className="mt-2 font-medium">Nothing here yet</p>
            <p className="max-w-sm text-sm text-muted-foreground">New {title.toLowerCase()} will appear here as soon as they're published.</p>
          </div>
        )}
      </div>
      {pages > 1 && (
        <div className="mt-12 flex justify-center gap-2">
          <button disabled={page === 1} onClick={() => goPage(page - 1)} aria-label="Previous" className="cut flex h-9 w-9 items-center justify-center bg-foreground/[0.05] text-foreground/70 shadow-[inset_0_0_0_1px_hsl(var(--foreground)/0.12)] disabled:opacity-30"><ChevronLeft className="h-4 w-4" /></button>
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <button key={n} onClick={() => goPage(n)}
              className={cn('cut h-9 min-w-9 px-3 text-xs font-medium', n === page ? 'bg-primary text-primary-foreground' : 'bg-foreground/[0.05] text-foreground/70 shadow-[inset_0_0_0_1px_hsl(var(--foreground)/0.12)] hover:text-foreground')}>{n}</button>
          ))}
          <button disabled={page === pages} onClick={() => goPage(page + 1)} aria-label="Next" className="cut flex h-9 w-9 items-center justify-center bg-foreground/[0.05] text-foreground/70 shadow-[inset_0_0_0_1px_hsl(var(--foreground)/0.12)] disabled:opacity-30"><ChevronRight className="h-4 w-4" /></button>
        </div>
      )}
    </div>
  );
}
