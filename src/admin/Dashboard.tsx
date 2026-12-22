import { Link } from 'react-router-dom';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { BarChart3, Eye, FileText, Gamepad2, Plus, SearchCheck, ShoppingBag, Smartphone, Star, Users } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { useAllBlogs, useAllListings, useRatings } from './data';
import { useCol } from './useAdmin';
import { useDaily, useEvents } from './events';
import { EmptyState, PageHeader, Panel, StatCard } from './shared';

const quick = [
  { to: '/weback30/apps', label: 'Add app', Icon: Plus },
  { to: '/weback30/blogs/new', label: 'New post', Icon: FileText },
  { to: '/weback30/seo', label: 'SEO health', Icon: SearchCheck },
  { to: '/weback30/views', label: 'Analytics', Icon: BarChart3 },
];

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

  // Anything an admin can act on right now: published items with no working link, hidden items, draft posts.
  const noLink = listings.filter((l) => l.published && l.status === 'released' && !l.downloadUrl && !l.playUrl && !l.websiteUrl);
  const hidden = listings.filter((l) => !l.published);
  const drafts = blogs.filter((b) => b.status === 'draft');

  const recent = [
    ...listings.map((l) => ({ id: l.id, title: l.title, kind: l.category, at: l.updatedAt, to: `/weback30/${l.category.toLowerCase()}` })),
    ...blogs.map((b) => ({ id: b.id, title: b.title, kind: 'Blog', at: b.updatedAt, to: `/weback30/blogs/${b.id}` })),
  ].filter((r) => r.at).sort((a, b) => b.at.localeCompare(a.at)).slice(0, 6);

  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard" sub="Live numbers from Firebase"
        action={quick.map(({ to, label, Icon }) => (
          <Button key={to} asChild size="sm" variant="outline"><Link to={to}><Icon className="mr-1.5 h-3.5 w-3.5" />{label}</Link></Button>
        ))} />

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

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel className="lg:col-span-2" title="Page views" description="Last 14 days"
          action={<Link to="/weback30/views" className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"><BarChart3 className="h-3.5 w-3.5" />View Analytics</Link>}>
          <div className="h-56"><ResponsiveContainer><AreaChart data={daily}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-border" /><XAxis dataKey="day" fontSize={11} /><YAxis allowDecimals={false} fontSize={11} width={30} /><Tooltip />
            <Area dataKey="views" stroke="hsl(var(--primary))" fill="hsl(var(--primary) / 0.15)" />
          </AreaChart></ResponsiveContainer></div>
        </Panel>

        <Panel title="Needs attention">
          <div className="space-y-2 text-sm">
            {[
              { n: noLink.length, label: 'published with no button link', to: '/weback30/apps' },
              { n: hidden.length, label: 'items hidden from the site', to: '/weback30/apps' },
              { n: drafts.length, label: 'blog drafts', to: '/weback30/blogs' },
            ].map((r) => (
              <Link key={r.label} to={r.to} className="flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 transition-colors hover:border-primary/40 hover:bg-muted/50">
                <span className="min-w-0 truncate text-[13px] text-muted-foreground">{r.label}</span>
                <span className={r.n ? 'rounded-full bg-amber-500/15 px-2 py-0.5 text-xs font-semibold tabular-nums text-amber-700 dark:text-amber-400' : 'text-xs tabular-nums text-muted-foreground'}>{r.n}</span>
              </Link>
            ))}
            {noLink.length + hidden.length + drafts.length === 0 && <p className="text-xs text-muted-foreground">Everything is published and linked.</p>}
          </div>
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Top rated">
          {topRated.length === 0 ? <EmptyState title="No ratings yet." hint="Visitor ratings show up here." /> : topRated.map((l) => (
            <div key={l.id} className="flex items-center justify-between border-b py-2 text-sm last:border-0">
              <span className="truncate">{l.title}</span>
              <span className="flex shrink-0 items-center gap-1 tabular-nums"><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />{l.rating.toFixed(1)} <span className="text-xs text-muted-foreground">({l.ratingCount})</span></span>
            </div>
          ))}
        </Panel>

        <Panel title="Recently updated">
          {recent.length === 0 ? <EmptyState title="Nothing saved yet." /> : recent.map((r) => (
            <Link key={r.id} to={r.to} className="flex items-center justify-between gap-3 border-b py-2 text-sm last:border-0 hover:text-primary">
              <span className="min-w-0 truncate">{r.title}<span className="ml-2 text-xs text-muted-foreground">{r.kind}</span></span>
              <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{new Date(r.at).toLocaleDateString()}</span>
            </Link>
          ))}
        </Panel>
      </div>
    </div>
  );
}
