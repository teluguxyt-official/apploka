import { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Eye, MousePointerClick, Users } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAllBlogs, useAllListings } from './data';
import { useDaily, useEvents } from './events';
import { PageHeader, StatCard } from './shared';

function Top({ title, rows }: { title: string; rows: [string, number][] }) {
  return (
    <div className="rounded-2xl border bg-card p-4">
      <p className="mb-3 font-medium">{title}</p>
      {rows.length === 0 ? <p className="text-sm text-muted-foreground">No data yet.</p> : rows.map(([k, v]) => (
        <div key={k} className="flex justify-between gap-3 border-b py-2 text-sm last:border-0"><span className="truncate">{k}</span><span className="tabular-nums text-muted-foreground">{v}</span></div>
      ))}
    </div>
  );
}
const tally = (xs: string[]) => Object.entries(xs.reduce<Record<string, number>>((m, x) => ((m[x] = (m[x] ?? 0) + 1), m), {})).sort((a, b) => b[1] - a[1]).slice(0, 10);

export default function Analytics() {
  const [days, setDays] = useState(30);
  const events = useEvents(days); const daily = useDaily(events, days);
  const listings = useAllListings(); const blogs = useAllBlogs();
  const name = useMemo(() => new Map([...(listings ?? []).map((l) => [l.id, l.title] as const), ...(blogs ?? []).map((b) => [b.id, b.title] as const)]), [listings, blogs]);
  const views = (events ?? []).filter((e) => e.type === 'view'); const clicks = (events ?? []).filter((e) => e.type === 'click');

  return (
    <div>
      <PageHeader title="Analytics" sub="Anonymous page views and download clicks tracked on the website"
        action={<Tabs value={String(days)} onValueChange={(v) => setDays(Number(v))}><TabsList><TabsTrigger value="7">7d</TabsTrigger><TabsTrigger value="30">30d</TabsTrigger><TabsTrigger value="90">90d</TabsTrigger></TabsList></Tabs>} />
      {!events ? <Skeleton className="h-80" /> : (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <StatCard label="Page views" value={views.length} Icon={Eye} />
            <StatCard label="Unique visitors" value={new Set(views.map((e) => e.visitorId)).size} Icon={Users} />
            <StatCard label="Download clicks" value={clicks.length} Icon={MousePointerClick} />
          </div>
          <div className="mt-4 h-72 rounded-2xl border bg-card p-4"><ResponsiveContainer><BarChart data={daily}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-border" /><XAxis dataKey="day" fontSize={11} /><YAxis allowDecimals={false} fontSize={11} width={30} /><Tooltip /><Legend />
            <Bar dataKey="views" name="Views" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} /><Bar dataKey="visitors" name="Visitors" fill="hsl(var(--primary) / 0.4)" radius={[4, 4, 0, 0]} />
          </BarChart></ResponsiveContainer></div>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <Top title="Top pages" rows={tally(views.map((e) => e.path))} />
            <Top title="Most viewed items" rows={tally(views.filter((e) => e.itemId).map((e) => name.get(e.itemId) ?? 'Deleted item'))} />
            <Top title="Most downloaded" rows={tally(clicks.map((e) => name.get(e.itemId) ?? 'Deleted item'))} />
          </div>
        </>
      )}
    </div>
  );
}
