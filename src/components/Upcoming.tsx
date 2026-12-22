import { CalendarClock } from 'lucide-react';
import { useListings } from '../data/listings';
import ItemCard from './ItemCard';
import Reveal from './Reveal';

export default function Upcoming() {
  const { listings, loading } = useListings();
  const upcoming = listings.filter((l) => l.status === 'upcoming')
    .sort((a, b) => (a.releaseDate || '9999').localeCompare(b.releaseDate || '9999')).slice(0, 6);

  return (
    <section id="upcoming" className="section scroll-mt-20">
      <Reveal>
        <p className="eyebrow">Coming soon</p>
        <h2 className="section-title">Upcoming releases.</h2>
        <p className="mt-3 max-w-xl text-muted-foreground">New apps, games, products and updates we're getting ready to publish.</p>
      </Reveal>
      {!loading && upcoming.length === 0 ? (
        <div className="mt-10 flex flex-col items-center gap-3 rounded-3xl border border-dashed bg-card/50 px-6 py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-muted"><CalendarClock className="h-6 w-6 text-muted-foreground" /></div>
          <p className="font-medium">Nothing scheduled right now</p>
          <p className="max-w-sm text-sm text-muted-foreground">New releases will show up here as soon as they're announced. Follow the channel to hear first.</p>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {upcoming.map((l) => <ItemCard key={l.id} item={l} />)}
        </div>
      )}
    </section>
  );
}
