import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, PackageOpen } from 'lucide-react';
import { useSite } from '../data/listings';
import ItemCard, { ItemCardSkeleton } from '../components/ItemCard';
import { cn } from '@/lib/utils';

const PER_PAGE = 12;
type Sort = 'featured' | 'newest' | 'rating' | 'name';

function Pills({ value, options, onChange }: { value: string; options: string[]; onChange: (v: string) => void }) {
  return (
    <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] md:mx-0 md:px-0">
      {options.map((o) => (
        <button key={o} onClick={() => onChange(o)}
          className={cn('h-9 shrink-0 rounded-full border px-4 text-sm transition-colors', value === o ? 'border-foreground bg-foreground text-background' : 'bg-card text-muted-foreground hover:text-foreground')}>{o}</button>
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
  }, [base, category]);
  const group = groups.includes(params.get('type') ?? '') ? params.get('type')! : 'All';

  useEffect(() => { setPage(1); }, [group, sort]);

  const list = useMemo(() => base
    .filter((i) => group === 'All' || (group === 'Coming soon' ? i.status === 'upcoming' : i.toolType === group))
    .sort((a, b) => sort === 'name' ? a.title.localeCompare(b.title) : sort === 'rating' ? b.rating - a.rating
      : sort === 'newest' ? b.updatedAt.localeCompare(a.updatedAt) : Number(b.featured) - Number(a.featured) || b.updatedAt.localeCompare(a.updatedAt)),
  [base, group, sort, category]);
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const shown = list.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const goPage = (n: number) => { setPage(n); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 md:px-8 md:py-14">
      <h1 className="text-3xl font-semibold tracking-tight md:text-5xl">{title}</h1>
      <p className="mt-2 text-muted-foreground">{subtitle}</p>
      <div className="mt-8 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        {groups.length > 1 ? <Pills value={group} options={groups} onChange={(v) => setParams(v === 'All' ? {} : { type: v })} /> : <span />}
        <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="Sort"
          className="h-9 w-fit rounded-full border bg-card px-4 text-sm outline-none focus:border-primary">
          <option value="featured">Featured first</option><option value="newest">Newest</option><option value="rating">Top rated</option><option value="name">Name A–Z</option>
        </select>
      </div>
      <div className="mt-8">
        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map((i) => <ItemCardSkeleton key={i} />)}</div>
        ) : shown.length ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">{shown.map((i) => <div key={i.id} className="page-fade"><ItemCard item={i} /></div>)}</div>
        ) : (
          <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-muted"><PackageOpen className="h-6 w-6 text-muted-foreground" /></div>
            <p className="font-medium">Nothing here yet</p>
            <p className="max-w-sm text-sm text-muted-foreground">New {title.toLowerCase()} will appear here as soon as they're published.</p>
          </div>
        )}
      </div>
      {pages > 1 && (
        <div className="mt-10 flex justify-center gap-2">
          <button disabled={page === 1} onClick={() => goPage(page - 1)} aria-label="Previous" className="flex h-10 w-10 items-center justify-center rounded-full border bg-card disabled:opacity-40"><ChevronLeft className="h-4 w-4" /></button>
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <button key={n} onClick={() => goPage(n)} className={cn('h-10 min-w-10 rounded-full px-3 text-sm', n === page ? 'bg-foreground text-background' : 'border bg-card')}>{n}</button>
          ))}
          <button disabled={page === pages} onClick={() => goPage(page + 1)} aria-label="Next" className="flex h-10 w-10 items-center justify-center rounded-full border bg-card disabled:opacity-40"><ChevronRight className="h-4 w-4" /></button>
        </div>
      )}
    </div>
  );
}
