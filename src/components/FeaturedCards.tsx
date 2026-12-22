import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from '@/components/icons';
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
    <section className="section border-t border-foreground/[0.06]">
      <Reveal className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Featured</p>
          <h2 className="section-title">Popular right now.</h2>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex gap-6">
            {filters.map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  'relative pb-1.5 text-[11px] font-medium uppercase tracking-[0.2em] transition-colors after:absolute after:bottom-0 after:left-0 after:h-px after:bg-primary after:transition-all',
                  filter === f ? 'text-foreground after:w-full' : 'text-foreground/45 after:w-0 hover:text-foreground hover:after:w-full',
                )}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </Reveal>
      <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {loading ? Array.from({ length: 4 }).map((_, i) => <ItemCardSkeleton key={i} />)
          : list.map((item) => <div key={item.id} className="page-fade"><ItemCard item={item} /></div>)}
      </div>
      {!loading && !list.length && (
        <div className="mt-6 rounded-md border border-dashed border-foreground/10 p-10 text-center text-sm text-muted-foreground">No featured items in this category yet.</div>
      )}
      <div className="mt-10 flex justify-end">
        <Link to="/apps" className="group inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-foreground/70 transition-colors hover:text-primary">
          Browse the full library <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </section>
  );
}
