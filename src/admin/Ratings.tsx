import { useMemo, useState } from 'react';
import { deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { Search, Star } from 'lucide-react';
import { toast } from 'sonner';
import { db } from '../lib/firebase';
import { Listing } from '../lib/schema';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Skeleton } from '@/components/ui/skeleton';
import { useAllListings, useRatings } from './data';
import { DeleteButton, PageHeader, Pager } from './shared';

function Override({ l }: { l: Listing }) {
  const [r, setR] = useState(String(l.manualRating)); const [c, setC] = useState(String(l.manualCount));
  const ok = Number(r) >= 0 && Number(r) <= 5 && Number.isInteger(Number(c)) && Number(c) >= 0 && r !== '' && c !== '';
  const save = () => updateDoc(doc(db, 'listings', l.id), { manualRating: Number(r), manualCount: Number(c) }).then(() => toast.success('Override saved')).catch((e) => toast.error(e.message));
  return (
    <div className="flex items-center gap-2">
      <Input className="h-8 w-20" type="number" step="0.1" value={r} onChange={(e) => setR(e.target.value)} aria-label="Manual rating" />
      <Input className="h-8 w-20" type="number" value={c} onChange={(e) => setC(e.target.value)} aria-label="Manual count" />
      <Button size="sm" disabled={!ok} onClick={save}>Save</Button>
    </div>
  );
}

export default function Ratings() {
  const listings = useAllListings(); const ratings = useRatings();
  const [q, setQ] = useState(''); const [page, setPage] = useState(1);
  const real = useMemo(() => {
    const m = new Map<string, { sum: number; n: number }>();
    for (const r of ratings ?? []) { const x = m.get(r.itemId) ?? { sum: 0, n: 0 }; x.sum += r.value; x.n++; m.set(r.itemId, x); }
    return m;
  }, [ratings]);
  const items = (listings ?? []).filter((l) => l.title.toLowerCase().includes(q.toLowerCase()));
  const recent = [...(ratings ?? [])].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const pages = Math.max(1, Math.ceil(recent.length / 20));
  const title = (id: string) => listings?.find((l) => l.id === id)?.title ?? 'Deleted item';
  const setMode = (l: Listing, manual: boolean) => updateDoc(doc(db, 'listings', l.id), { ratingMode: manual ? 'manual' : 'auto' }).catch((e) => toast.error(e.message));

  if (!listings || !ratings) return <Skeleton className="h-96" />;
  return (
    <div className="space-y-8">
      <div>
        <PageHeader title="Ratings" sub="Real visitor ratings are always kept. Turn on manual override to show your own rating and count instead." />
        <div className="relative mb-3"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search items…" className="pl-9" /></div>
        <div className="overflow-x-auto rounded-2xl border bg-card">
          <table className="w-full min-w-[680px] text-sm">
            <thead className="border-b text-left text-xs text-muted-foreground"><tr><th className="p-3">Item</th><th className="p-3">Real rating</th><th className="p-3">Manual override</th><th className="p-3">Rating · count (manual)</th><th className="p-3">Shown on site</th></tr></thead>
            <tbody>{items.length === 0 ? <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">No items.</td></tr> : items.map((l) => {
              const x = real.get(l.id);
              return (
                <tr key={l.id} className="border-b last:border-0">
                  <td className="p-3"><p className="font-medium">{l.title}</p><p className="text-xs text-muted-foreground">{l.category}</p></td>
                  <td className="p-3">{x ? `${(x.sum / x.n).toFixed(2)} (${x.n})` : '—'}</td>
                  <td className="p-3"><Switch checked={l.ratingMode === 'manual'} onCheckedChange={(v) => setMode(l, v)} /></td>
                  <td className="p-3"><Override key={`${l.manualRating}-${l.manualCount}`} l={l} /></td>
                  <td className="p-3"><span className="inline-flex items-center gap-1"><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />{l.rating.toFixed(1)} ({l.ratingCount})</span></td>
                </tr>
              );
            })}</tbody>
          </table>
        </div>
      </div>
      <div>
        <h2 className="mb-3 font-semibold">Recent ratings</h2>
        <div className="divide-y rounded-2xl border bg-card">
          {recent.length === 0 ? <p className="p-8 text-center text-sm text-muted-foreground">No ratings submitted yet.</p> : recent.slice((page - 1) * 20, page * 20).map((r) => (
            <div key={r.id} className="flex items-center gap-3 p-3 text-sm">
              <span className="flex w-24 shrink-0">{[1, 2, 3, 4, 5].map((n) => <Star key={n} className={n <= r.value ? 'h-3.5 w-3.5 fill-amber-400 text-amber-400' : 'h-3.5 w-3.5 text-muted-foreground/30'} />)}</span>
              <span className="min-w-0 flex-1 truncate">{title(r.itemId)}</span>
              <span className="hidden text-xs text-muted-foreground sm:block">{r.createdAt ? new Date(r.createdAt).toLocaleString() : ''}</span>
              <DeleteButton what="this rating" onConfirm={() => deleteDoc(doc(db, 'ratings', r.id))} />
            </div>
          ))}
          <Pager page={page} pages={pages} setPage={setPage} />
        </div>
      </div>
    </div>
  );
}
