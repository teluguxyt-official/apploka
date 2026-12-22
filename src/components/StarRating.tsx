import { useEffect, useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { Star } from '@/components/icons';
import { toast } from 'sonner';
import { db, visitorId } from '../lib/firebase';
import { cn } from '@/lib/utils';

const key = (id: string) => `txy-rated-${id}`;

/** Anonymous 1–5 star rating. One rating per browser per item (doc id = item + visitor; rules forbid overwrites). */
export default function StarRating({ itemId, rating, count }: { itemId: string; rating: number; count: number }) {
  const [mine, setMine] = useState(0);
  const [hover, setHover] = useState(0);
  const [busy, setBusy] = useState(false);
  useEffect(() => { setMine(Number(localStorage.getItem(key(itemId)) || 0)); }, [itemId]);

  const rate = async (value: number) => {
    if (mine || busy) return;
    setBusy(true); setMine(value);
    try {
      const vid = visitorId();
      await setDoc(doc(db, 'ratings', `${itemId}__${vid}`), { itemId, visitorId: vid, value, createdAt: serverTimestamp() });
      localStorage.setItem(key(itemId), String(value));
      toast.success('Thanks for rating!');
    } catch {
      // Permission denied means this browser already rated this item.
      localStorage.setItem(key(itemId), String(value));
      toast.message('You have already rated this item.');
    } finally { setBusy(false); }
  };

  const shown = hover || mine;
  return (
    <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-foreground/[0.08] pt-6">
      <div>
        <p className="font-medium">{mine ? 'Your rating' : 'Rate this'}</p>
        <p className="mt-1 text-sm text-foreground/45">
          {count > 0 ? `${rating.toFixed(1)} average · ${count} rating${count === 1 ? '' : 's'}` : 'No ratings yet — be the first.'}
        </p>
      </div>
      <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} disabled={!!mine || busy} onClick={() => rate(n)} onMouseEnter={() => !mine && setHover(n)}
            aria-label={`${n} star${n > 1 ? 's' : ''}`} className="p-1 transition-transform enabled:hover:scale-110 disabled:cursor-default">
            <Star className={cn('h-6 w-6', n <= shown ? 'fill-amber-400 text-amber-400' : 'text-foreground/20')} />
          </button>
        ))}
      </div>
    </div>
  );
}
