import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { collection, getDocs, limit, query, Timestamp, where } from 'firebase/firestore';
import { Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ArrowLeft, Download, Eye, Globe, PlayCircle, Star, Users } from 'lucide-react';
import { db } from '../lib/firebase';
import { downloadText } from '../lib/schema';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAllListings, useRatings } from './data';
import { Ev } from './events';
import { PageHeader, StatCard } from './shared';

export default function ItemAnalytics() {
  const { id = '' } = useParams();
  const listings = useAllListings(); const ratings = useRatings();
  const [events, setEvents] = useState<Ev[] | null>(null); const [days, setDays] = useState(30);
  useEffect(() => {
    getDocs(query(collection(db, 'events'), where('itemId', '==', id), limit(20000)))
      .then((s) => setEvents(s.docs.map((d) => { const x = d.data(); return { type: x.type, path: x.path, itemId: id, visitorId: x.visitorId ?? '', at: (x.createdAt as Timestamp)?.toDate() ?? new Date() }; })))
      .catch(() => setEvents([]));
  }, [id]);
  const item = listings?.find((l) => l.id === id);
  const mine = useMemo(() => (ratings ?? []).filter((r) => r.itemId === id), [ratings, id]);
  const series = useMemo(() => Array.from({ length: days }, (_, i) => {
    const d = new Date(Date.now() - (days - 1 - i) * 864e5); const k = d.toDateString();
    const ev = (events ?? []).filter((e) => e.at.toDateString() === k);
    return { day: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }), views: ev.filter((e) => e.type === 'view').length, opens: ev.filter((e) => e.type === 'click').length,
      ratings: mine.filter((r) => r.createdAt && new Date(r.createdAt).toDateString() === k).length };
  }), [events, mine, days]);

  if (!listings || !ratings) return <Skeleton className="h-96" />;
  if (!item) return <p className="text-sm text-muted-foreground">Item not found. <Link to="/weback30" className="text-primary">Back</Link></p>;
  const real = mine.length ? mine.reduce((s, r) => s + r.value, 0) / mine.length : 0;
  const dist = [5, 4, 3, 2, 1].map((n) => ({ n, c: mine.filter((r) => r.value === n).length }));
  const visitors = new Set((events ?? []).map((e) => e.visitorId)).size;

  return (
    <div>
      <Link to={`/weback30/${item.category.toLowerCase()}`} className="mb-3 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />{item.category}</Link>
      <PageHeader title={item.title} sub={`${item.category}${item.toolType ? ` · ${item.toolType}` : ''} · Showing on site: ${downloadText(item) || 'no download text'}`}
        action={<Tabs value={String(days)} onValueChange={(v) => setDays(Number(v))}><TabsList><TabsTrigger value="7">7d</TabsTrigger><TabsTrigger value="30">30d</TabsTrigger><TabsTrigger value="90">90d</TabsTrigger></TabsList></Tabs>} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Views" value={item.views.toLocaleString()} Icon={Eye} hint="All time" />
        <StatCard label="Downloads" value={item.opens.toLocaleString()} Icon={Download} hint="All time" />
        <StatCard label="Website clicks" value={item.websiteClicks.toLocaleString()} Icon={Globe} hint="All time" />
        <StatCard label="How-to clicks" value={item.howtoClicks.toLocaleString()} Icon={PlayCircle} hint="All time" />
        <StatCard label="Unique visitors" value={events ? visitors : '…'} Icon={Users} />
        <StatCard label="Average rating" value={real ? real.toFixed(2) : '—'} Icon={Star} hint={item.ratingMode === 'manual' ? `Site shows manual ${item.manualRating} (${item.manualCount})` : 'Automatic'} />
        <StatCard label="Rating count" value={mine.length} Icon={Star} hint="Real visitor ratings" />
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className="h-80 rounded-2xl border bg-card p-4 lg:col-span-2">
          <p className="mb-2 font-medium">Activity over time</p>
          {!events ? <Skeleton className="h-64" /> : <ResponsiveContainer height="90%"><AreaChart data={series}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-border" /><XAxis dataKey="day" fontSize={11} /><YAxis allowDecimals={false} fontSize={11} width={30} /><Tooltip /><Legend />
            <Area dataKey="views" name="Views" stroke="hsl(var(--primary))" fill="hsl(var(--primary) / 0.12)" />
            <Area dataKey="opens" name="Downloads" stroke="hsl(var(--gold, 40 90% 50%))" fill="hsl(var(--gold, 40 90% 50%) / 0.15)" />
            <Area dataKey="ratings" name="Ratings" stroke="hsl(var(--muted-foreground))" fill="transparent" />
          </AreaChart></ResponsiveContainer>}
        </div>
        <div className="rounded-2xl border bg-card p-4">
          <p className="mb-3 font-medium">Rating breakdown</p>
          {dist.map(({ n, c }) => (
            <div key={n} className="mb-2 flex items-center gap-2 text-sm">
              <span className="w-6">{n}★</span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted"><div className="h-full bg-amber-400" style={{ width: `${mine.length ? (c / mine.length) * 100 : 0}%` }} /></div>
              <span className="w-8 text-right tabular-nums text-muted-foreground">{c}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
