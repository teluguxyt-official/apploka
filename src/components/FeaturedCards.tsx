import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useListings } from '../data/listings';
import ItemCard, { ItemCardSkeleton } from './ItemCard';
import Reveal from './Reveal';
import { cn } from '@/lib/utils';

const filters = ['All', 'Apps', 'Games', 'Products'] as const;

export default function FeaturedCards() {
  const { listings, loading } = useListings();
  const [filter, setFilter] = useState<(typeof filters)[number]>('All');
  const list = listings.filter((i) => i.featured && i.status !== 'upcoming' && (filter === 'All' || i.category === filter)).slice(0, 8);
  if (!loading && !listings.some((i) => i.featured && i.status !== 'upcoming')) return null;

  return (
    <section className="section">
      <Reveal className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="eyebrow">Featured</p><h2 className="section-title">Popular right now.</h2></div>
        <div className="inline-flex w-fit gap-1 rounded-full border bg-card p-1">
          {filters.map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={cn('min-h-9 rounded-full px-4 text-sm transition-all', filter === f ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground')}>{f}</button>
          ))}
        </div>
      </Reveal>
      <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {loading ? Array.from({ length: 4 }).map((_, i) => <ItemCardSkeleton key={i} />)
          : list.map((item) => <div key={item.id} className="page-fade"><ItemCard item={item} /></div>)}
      </div>
      {!loading && !list.length && (
        <div className="mt-6 rounded-3xl border border-dashed p-10 text-center text-sm text-muted-foreground">No featured items in this category yet.</div>
      )}
      <div className="mt-8 text-center"><Link to="/apps" className="text-sm font-medium text-primary hover:underline">Browse the full library →</Link></div>
    </section>
  );
}
