import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { collection, getDocs, limit, orderBy, query, QueryConstraint, Timestamp, where } from 'firebase/firestore';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Download, Eye, Globe, PlayCircle, Share2, Star, Users } from 'lucide-react';
import { db } from '../lib/firebase';
import { StatDoc } from '../lib/schema';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { useAllBlogs, useAllListings, useRatings } from './data';
import { useCol } from './useAdmin';
import { Ev } from './events';
import { PageHeader, StatCard } from './shared';

type Range = 'today' | '7' | '30' | 'all';
type Metric = 'views' | 'downloads' | 'ratings' | 'engagement';
type Counts = { views: number; downloads: number; website: number; howto: number; shares: number };
const zero = (): Counts => ({ views: 0, downloads: 0, website: 0, howto: 0, shares: 0 });
const key: Record<string, keyof Counts> = { view: 'views', click: 'downloads', website: 'website', howto: 'howto', share: 'shares' };

function since(r: Range) {
  if (r === 'all') return null;
  if (r === 'today') { const d = new Date(); d.setHours(0, 0, 0, 0); return d; }
  return new Date(Date.now() - Number(r) * 864e5);
}

function useRangeEvents(r: Range) {
  const [ev, setEv] = useState<Ev[] | null>(null);
  useEffect(() => {
    setEv(null);
    const s = since(r); const q: QueryConstraint[] = [orderBy('createdAt', 'desc'), limit(20000)];
    if (s) q.unshift(where('createdAt', '>=', Timestamp.fromDate(s)));
    getDocs(query(collection(db, 'events'), ...q))
      .then((snap) => setEv(snap.docs.map((d) => { const x = d.data(); return { type: x.type, path: x.path, itemId: x.itemId ?? '', visitorId: x.visitorId ?? '', at: (x.createdAt as Timestamp)?.toDate() ?? new Date() }; })))
      .catch((e) => { console.error(e); setEv([]); });
  }, [r]);
  return ev;
}

export default function ViewAnalytics() {
  const [range, setRange] = useState<Range>('7'); const [section, setSection] = useState('Apps'); const [metric, setMetric] = useState<Metric>('views');
  const listings = useAllListings(); const blogs = useAllBlogs(); const ratings = useRatings();
  const stats = useCol('stats', (d) => d as StatDoc & { id: string });
  const users = useCol('users', (d) => d.id);
  const events = useRangeEvents(range);
  const from = since(range);

  const perItem = useMemo(() => {
    const m = new Map<string, Counts>();
    if (range === 'all') for (const s of stats ?? []) m.set(s.id, { views: s.views ?? 0, downloads: s.opens ?? 0, website: s.websiteClicks ?? 0, howto: s.howtoClicks ?? 0, shares: s.shares ?? 0 });
    else for (const e of events ?? []) { if (!e.itemId || !key[e.type]) continue; const c = m.get(e.itemId) ?? zero(); c[key[e.type]]++; m.set(e.itemId, c); }
    return m;
  }, [events, stats, range]);
  const rangeRatings = useMemo(() => (ratings ?? []).filter((r) => !from || (r.createdAt && new Date(r.createdAt) >= from)), [ratings, from]);

  const daily = useMemo(() => {
    const days = range === 'today' ? 1 : range === 'all' ? 30 : Number(range);
    return Array.from({ length: days }, (_, i) => {
      const d = new Date(Date.now() - (days - 1 - i) * 864e5); const k = d.toDateString();
      const ev = (events ?? []).filter((e) => e.at.toDateString() === k);
      return { day: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }), Views: ev.filter((e) => e.type === 'view').length,
        Visitors: new Set(ev.filter((e) => e.type === 'view').map((e) => e.visitorId)).size, Downloads: ev.filter((e) => e.type === 'click').length };
    });
  }, [events, range]);

  if (!listings || !blogs || !ratings || !stats || !users) return <Skeleton className="h-[70vh]" />;

  const views = (events ?? []).filter((e) => e.type === 'view');
  const tot = [...perItem.values()].reduce((a, c) => ({ views: a.views + c.views, downloads: a.downloads + c.downloads, website: a.website + c.website, howto: a.howto + c.howto, shares: a.shares + c.shares }), zero());
  const rows = (section === 'Blogs'
    ? blogs.map((b) => ({ id: b.id, title: b.title, link: `/weback30/blogs/${b.id}` }))
    : listings.filter((l) => l.category === section).map((l) => ({ id: l.id, title: l.title, link: `/weback30/items/${l.id}` })))
    .map((r) => {
      const c = perItem.get(r.id) ?? zero(); const rs = rangeRatings.filter((x) => x.itemId === r.id);
      return { ...r, ...c, ratings: rs.length, avg: rs.length ? rs.reduce((s, x) => s + x.value, 0) / rs.length : 0, engagement: c.downloads + c.website + c.howto + c.shares + rs.length };
    }).sort((a, b) => b[metric] - a[metric] || b.views - a.views);
  const topRated = listings.map((l) => { const rs = rangeRatings.filter((r) => r.itemId === l.id); return { l, n: rs.length, avg: rs.length ? rs.reduce((s, r) => s + r.value, 0) / rs.length : 0 }; })
    .filter((x) => x.n > 0).sort((a, b) => b.avg - a.avg || b.n - a.n).slice(0, 10);
  const pages = Object.entries(views.reduce<Record<string, number>>((m, e) => { m[e.path] = (m[e.path] ?? 0) + 1; return m; }, {})).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const label = { today: 'Today', '7': 'Last 7 days', '30': 'Last 30 days', all: 'All time' }[range];

  return (
    <div className="space-y-4">
      <PageHeader title="View Analytics" sub={`${label} · anonymous visitor IDs only, no personal data`}
        action={<Tabs value={range} onValueChange={(v) => setRange(v as Range)}><TabsList><TabsTrigger value="today">Today</TabsTrigger><TabsTrigger value="7">7 days</TabsTrigger><TabsTrigger value="30">30 days</TabsTrigger><TabsTrigger value="all">All time</TabsTrigger></TabsList></Tabs>} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Page views" value={events ? views.length.toLocaleString() : '…'} hint={range === 'all' && events?.length === 20000 ? 'Latest 20,000 events' : label} Icon={Eye} />
        <StatCard label="Unique visitors" value={events ? new Set(views.map((e) => e.visitorId)).size.toLocaleString() : '…'} hint={`${users.length} signed-in accounts`} Icon={Users} />
        <StatCard label="Downloads / opens" value={tot.downloads.toLocaleString()} hint={`${tot.website} website · ${tot.howto} how-to`} Icon={Download} />
        <StatCard label="Ratings" value={rangeRatings.length} hint={`${tot.shares} shares`} Icon={Star} />
      </div>
      <div className="h-72 rounded-2xl border bg-card p-4">
        <p className="mb-2 font-medium">Traffic {range === 'all' && <span className="text-xs font-normal text-muted-foreground">(last 30 days)</span>}</p>
        {!events ? <Skeleton className="h-56" /> : <ResponsiveContainer height="88%"><BarChart data={daily}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-border" /><XAxis dataKey="day" fontSize={11} /><YAxis allowDecimals={false} fontSize={11} width={32} /><Tooltip /><Legend />
          <Bar dataKey="Views" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} /><Bar dataKey="Visitors" fill="hsl(var(--muted-foreground))" radius={[4, 4, 0, 0]} /><Bar dataKey="Downloads" fill="hsl(var(--chart-2, 40 90% 50%))" radius={[4, 4, 0, 0]} />
        </BarChart></ResponsiveContainer>}
      </div>
      <div className="rounded-2xl border bg-card">
        <div className="flex flex-wrap items-center gap-2 border-b p-3">
          <Tabs value={section} onValueChange={setSection}><TabsList>{['Apps', 'Games', 'Products', 'Blogs'].map((s) => <TabsTrigger key={s} value={s}>{s}</TabsTrigger>)}</TabsList></Tabs>
          <div className="ml-auto flex items-center gap-2 text-xs text-muted-foreground">Rank by
            <Tabs value={metric} onValueChange={(v) => setMetric(v as Metric)}><TabsList className="h-8">{(['views', 'downloads', 'ratings', 'engagement'] as Metric[]).map((m) => <TabsTrigger key={m} value={m} className="text-xs capitalize">{m}</TabsTrigger>)}</TabsList></Tabs></div>
        </div>
        <div className="overflow-x-auto"><Table>
          <TableHeader><TableRow><TableHead className="w-8">#</TableHead><TableHead>Title</TableHead><TableHead className="text-right"><Eye className="ml-auto h-4 w-4" /></TableHead>
            <TableHead className="text-right"><Download className="ml-auto h-4 w-4" /></TableHead><TableHead className="text-right"><Globe className="ml-auto h-4 w-4" /></TableHead>
            <TableHead className="text-right"><PlayCircle className="ml-auto h-4 w-4" /></TableHead><TableHead className="text-right"><Share2 className="ml-auto h-4 w-4" /></TableHead>
            <TableHead className="text-right">Ratings</TableHead><TableHead className="text-right">Engagement</TableHead></TableRow></TableHeader>
          <TableBody>
            {rows.length === 0 ? <TableRow><TableCell colSpan={9} className="py-10 text-center text-muted-foreground">Nothing in {section} yet.</TableCell></TableRow>
              : rows.slice(0, 25).map((r, i) => (
                <TableRow key={r.id}>
                  <TableCell className={cn('tabular-nums', i < 3 && 'font-semibold text-primary')}>{i + 1}</TableCell>
                  <TableCell className="max-w-[220px] truncate"><Link to={r.link} className="hover:text-primary">{r.title}</Link></TableCell>
                  {[r.views, r.downloads, r.website, r.howto, r.shares].map((n, j) => <TableCell key={j} className="text-right tabular-nums">{n.toLocaleString()}</TableCell>)}
                  <TableCell className="text-right tabular-nums">{r.ratings ? `${r.avg.toFixed(1)} (${r.ratings})` : '—'}</TableCell>
                  <TableCell className="text-right font-medium tabular-nums">{r.engagement.toLocaleString()}</TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table></div>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border bg-card p-4">
          <p className="font-medium">Top rated</p><p className="mb-3 text-xs text-muted-foreground">Real visitor ratings only ({label.toLowerCase()}), manual overrides excluded.</p>
          {topRated.length === 0 ? <p className="text-sm text-muted-foreground">No ratings in this period.</p> : topRated.map(({ l, n, avg }, i) => (
            <div key={l.id} className="flex items-center gap-3 border-b py-2 text-sm last:border-0">
              <span className="w-5 tabular-nums text-muted-foreground">{i + 1}</span><span className="min-w-0 flex-1 truncate">{l.title} <span className="text-xs text-muted-foreground">{l.category}</span></span>
              <div className="hidden h-1.5 w-24 overflow-hidden rounded-full bg-muted sm:block"><div className="h-full bg-amber-400" style={{ width: `${(avg / 5) * 100}%` }} /></div>
              <span className="flex w-24 items-center justify-end gap-1 tabular-nums"><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />{avg.toFixed(2)} <span className="text-xs text-muted-foreground">({n})</span></span>
            </div>
          ))}
        </div>
        <div className="rounded-2xl border bg-card p-4">
          <p className="mb-3 font-medium">Most viewed pages</p>
          {pages.length === 0 ? <p className="text-sm text-muted-foreground">No views in this period.</p> : pages.map(([p, n]) => (
            <div key={p} className="flex items-center gap-3 py-1.5 text-sm">
              <span className="min-w-0 flex-1 truncate font-mono text-xs">{p}</span>
              <div className="h-1.5 w-28 overflow-hidden rounded-full bg-muted"><div className="h-full bg-primary" style={{ width: `${(n / pages[0][1]) * 100}%` }} /></div>
              <span className="w-12 text-right tabular-nums">{n}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
