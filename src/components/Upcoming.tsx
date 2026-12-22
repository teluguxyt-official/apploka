import { CalendarBlank } from '@/components/icons';
import { useListings } from '../data/listings';
import ItemCard from './ItemCard';
import Reveal from './Reveal';

export default function Upcoming() {
  const { listings, loading } = useListings();
  const upcoming = listings.filter((l) => l.status === 'upcoming')
    .sort((a, b) => (a.releaseDate || '9999').localeCompare(b.releaseDate || '9999')).slice(0, 6);

  return (
    <section id="upcoming" className="section scroll-mt-20 border-t border-foreground/[0.06]">
      <Reveal>
        <p className="eyebrow">Coming soon</p>
        <h2 className="section-title">Upcoming releases.</h2>
        <p className="mt-3 max-w-xl text-muted-foreground">New apps, games, products and updates we're getting ready to publish.</p>
      </Reveal>
      {!loading && upcoming.length === 0 ? (
        <div className="mt-10 flex items-center gap-4 rounded-md border border-dashed border-foreground/10 px-6 py-8">
          <CalendarBlank className="h-5 w-5 shrink-0 text-foreground/35" />
          <div>
            <p className="text-sm font-medium">Nothing scheduled right now</p>
            <p className="mt-1 text-sm text-muted-foreground">New releases will show up here as soon as they're announced. Follow the channel to hear first.</p>
          </div>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {upcoming.map((l) => <ItemCard key={l.id} item={l} />)}
        </div>
      )}
    </section>
  );
}
