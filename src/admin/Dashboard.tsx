import { Link } from 'react-router-dom';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { BarChart3, Eye, FileText, Gamepad2, Smartphone, Star, Users, ShoppingBag } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useAllBlogs, useAllListings, useRatings } from './data';
import { useCol } from './useAdmin';
import { useDaily, useEvents } from './events';
import { PageHeader, StatCard } from './shared';

export default function Dashboard() {
  const listings = useAllListings(); const blogs = useAllBlogs(); const ratings = useRatings();
  const users = useCol('users', (d) => d.id);
  const stats = useCol('stats', (d) => d as { views?: number; opens?: number });
  const events = useEvents(14); const daily = useDaily(events, 14);
  if (!listings || !blogs || !ratings || !users || !stats) return <div className="grid gap-3 sm:grid-cols-4">{Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-24" />)}</div>;

  const by = (c: string) => listings.filter((l) => l.category === c);
  const cnt = (c: string) => `${by(c).filter((l) => l.published).length} enabled`;
  const avg = ratings.length ? (ratings.reduce((s, r) => s + r.value, 0) / ratings.length).toFixed(2) : '—';
  const views = events?.filter((e) => e.type === 'view') ?? [];
  const topRated = [...listings].filter((l) => l.ratingCount > 0).sort((a, b) => b.rating - a.rating).slice(0, 5);

  return (
    <div>
      <PageHeader title="Dashboard" sub="Live numbers from Firebase" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Users" value={users.length} hint="Signed-in accounts" Icon={Users} />
        <StatCard label="Apps" value={by('Apps').length} hint={cnt('Apps')} Icon={Smartphone} />
        <StatCard label="Games" value={by('Games').length} hint={cnt('Games')} Icon={Gamepad2} />
        <StatCard label="Products" value={by('Products').length} hint={cnt('Products')} Icon={ShoppingBag} />
        <StatCard label="Blogs" value={blogs.length} hint={`${blogs.filter((b) => b.published).length} published`} Icon={FileText} />
        <StatCard label="Ratings" value={ratings.length} hint={`Average ${avg}`} Icon={Star} />
        <StatCard label="Views today" value={events ? views.filter((e) => e.at.toDateString() === new Date().toDateString()).length : '…'} hint={`${stats.reduce((s, x) => s + (x.views ?? 0), 0).toLocaleString()} item & post views all time`} Icon={Eye} />
        <StatCard label="Views (14 days)" value={events ? views.length : '…'} hint={events ? `${new Set(views.map((e) => e.visitorId)).size} unique visitors` : ''} Icon={Eye} />
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border bg-card p-4 lg:col-span-2">
          <div className="mb-3 flex items-center justify-between"><p className="font-medium">Page views</p><Link to="/weback30/views" className="flex items-center gap-1 text-xs text-primary"><BarChart3 className="h-3.5 w-3.5" />View Analytics</Link></div>
          <div className="h-56"><ResponsiveContainer><AreaChart data={daily}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-border" /><XAxis dataKey="day" fontSize={11} /><YAxis allowDecimals={false} fontSize={11} width={30} /><Tooltip />
            <Area dataKey="views" stroke="hsl(var(--primary))" fill="hsl(var(--primary) / 0.15)" />
          </AreaChart></ResponsiveContainer></div>
        </div>
        <div className="rounded-2xl border bg-card p-4">
          <p className="mb-3 font-medium">Top rated</p>
          {topRated.length === 0 ? <p className="text-sm text-muted-foreground">No ratings yet.</p> : topRated.map((l) => (
            <div key={l.id} className="flex items-center justify-between border-b py-2 text-sm last:border-0">
              <span className="truncate">{l.title}</span><span className="flex shrink-0 items-center gap-1"><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />{l.rating.toFixed(1)} <span className="text-xs text-muted-foreground">({l.ratingCount})</span></span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
