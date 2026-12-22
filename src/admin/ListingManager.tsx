import { useMemo, useState } from 'react';
import { deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import { ArrowUpDown, BarChart3, Pencil, Plus, Search, Star } from 'lucide-react';
import { toast } from 'sonner';
import { db } from '../lib/firebase';
import { Category, Listing } from '../lib/schema';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAllListings, useCategories } from './data';
import ListingForm from './ListingForm';
import { DeleteButton, PageHeader, Pager } from './shared';

const PER = 15;
type SortKey = 'title' | 'updatedAt' | 'rating';

export default function ListingManager({ category }: { category: Category }) {
  const all = useAllListings(); const cats = useCategories();
  const [q, setQ] = useState(''); const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState<{ k: SortKey; asc: boolean }>({ k: 'updatedAt', asc: false });
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<Listing | null>(null); const [open, setOpen] = useState(false);

  const mine = useMemo(() => (all ?? []).filter((l) => l.category === category), [all, category]);
  const rows = useMemo(() => mine
    .filter((l) => (filter === 'all' || (filter === 'enabled' ? l.published : filter === 'disabled' ? !l.published : l.featured))
      && `${l.title} ${l.toolType} ${l.platform}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => { const r = sort.k === 'rating' ? a.rating - b.rating : a[sort.k].localeCompare(b[sort.k]); return sort.asc ? r : -r; }),
  [mine, filter, q, sort]);
  const pages = Math.max(1, Math.ceil(rows.length / PER)); const shown = rows.slice((page - 1) * PER, page * PER);

  const toggle = (l: Listing, k: 'published' | 'featured', v: boolean) =>
    updateDoc(doc(db, 'listings', l.id), { [k]: v }).catch((e) => toast.error(e.message));
  const th = (k: SortKey, label: string) => (
    <button className="inline-flex items-center gap-1" onClick={() => setSort((s) => ({ k, asc: s.k === k ? !s.asc : true }))}>{label}<ArrowUpDown className="h-3 w-3" /></button>
  );

  return (
    <div>
      <PageHeader title={category} sub={`${mine.length} total · ${mine.filter((l) => l.published).length} enabled`}
        action={<Button onClick={() => { setEditing(null); setOpen(true); }}><Plus className="mr-1.5 h-4 w-4" />Add {category.slice(0, -1).toLowerCase()}</Button>} />
      <div className="mb-4 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder={`Search ${category.toLowerCase()}…`} className="pl-9" /></div>
        <Select value={filter} onValueChange={(v) => { setFilter(v); setPage(1); }}>
          <SelectTrigger className="sm:w-40"><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="all">All</SelectItem><SelectItem value="enabled">Enabled</SelectItem><SelectItem value="disabled">Disabled</SelectItem><SelectItem value="featured">Featured</SelectItem></SelectContent>
        </Select>
      </div>
      <div className="overflow-x-auto rounded-2xl border bg-card">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="border-b text-left text-xs text-muted-foreground"><tr>
            <th className="p-3">{th('title', 'Item')}</th><th className="p-3">Status</th><th className="p-3">Views · Opens</th><th className="p-3">{th('rating', 'Rating')}</th>
            <th className="p-3">Enabled</th><th className="p-3">Featured</th><th className="p-3">{th('updatedAt', 'Updated')}</th><th className="p-3" />
          </tr></thead>
          <tbody>
            {all === null ? [0, 1, 2].map((i) => <tr key={i}><td colSpan={8} className="p-3"><Skeleton className="h-10 w-full" /></td></tr>)
              : shown.length === 0 ? <tr><td colSpan={8} className="p-10 text-center text-muted-foreground">No {category.toLowerCase()} yet. Add your first one.</td></tr>
              : shown.map((l) => (
                <tr key={l.id} className="border-b last:border-0 hover:bg-muted/40">
                  <td className="p-3"><div className="flex items-center gap-3">
                    <div className="h-10 w-14 shrink-0 overflow-hidden rounded-lg bg-muted">{l.image && <img src={l.image} alt="" className="h-full w-full object-cover" />}</div>
                    <div className="min-w-0"><p className="truncate font-medium">{l.title}</p><p className="text-xs text-muted-foreground">{[l.itemType, l.toolType, l.platform].filter(Boolean).join(' · ') || '—'}</p></div>
                  </div></td>
                  <td className="p-3 capitalize">{l.status}</td>
                  <td className="p-3 tabular-nums text-muted-foreground">{l.views} · {l.opens}</td>
                  <td className="p-3"><span className="inline-flex items-center gap-1"><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />{l.rating.toFixed(1)}
                    <span className="text-xs text-muted-foreground">({l.ratingCount}{l.ratingMode === 'manual' ? ', manual' : ''})</span></span></td>
                  <td className="p-3"><Switch checked={l.published} onCheckedChange={(v) => toggle(l, 'published', v)} /></td>
                  <td className="p-3"><Switch checked={l.featured} onCheckedChange={(v) => toggle(l, 'featured', v)} /></td>
                  <td className="p-3 text-xs text-muted-foreground">{l.updatedAt ? new Date(l.updatedAt).toLocaleDateString() : '—'}</td>
                  <td className="p-3"><div className="flex justify-end">
                    <Button asChild size="icon" variant="ghost" aria-label="Analytics"><Link to={`/weback30/items/${l.id}`}><BarChart3 className="h-4 w-4" /></Link></Button>
                    <Button size="icon" variant="ghost" aria-label="Edit" onClick={() => { setEditing(l); setOpen(true); }}><Pencil className="h-4 w-4" /></Button>
                    <DeleteButton what={l.title} onConfirm={() => deleteDoc(doc(db, 'listings', l.id))} />
                  </div></td>
                </tr>
              ))}
          </tbody>
        </table>
        <Pager page={page} pages={pages} setPage={setPage} />
      </div>
      <ListingForm category={category} item={editing} open={open} onClose={() => setOpen(false)} categories={cats?.[category] ?? []} />
    </div>
  );
}
