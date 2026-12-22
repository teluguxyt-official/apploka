import { useState } from 'react';
import { Search } from 'lucide-react';
import { iso } from '../lib/schema';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useCol } from './useAdmin';
import { PageHeader, Pager } from './shared';

export default function UsersPage() {
  const users = useCol('users', (d) => ({ id: d.id, email: String(d.email ?? ''), name: String(d.name ?? ''), photo: String(d.photo ?? ''), lastLogin: iso(d.lastLogin) }));
  const admins = useCol('admins', (d) => d.id);
  const [q, setQ] = useState(''); const [page, setPage] = useState(1);
  if (!users || !admins) return <Skeleton className="h-80" />;
  const rows = users.filter((u) => `${u.name} ${u.email}`.toLowerCase().includes(q.toLowerCase())).sort((a, b) => b.lastLogin.localeCompare(a.lastLogin));
  const pages = Math.max(1, Math.ceil(rows.length / 20));
  return (
    <div>
      <PageHeader title="Users" sub={`${users.length} people have signed in with Google`} />
      <div className="relative mb-3"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search by name or email…" className="pl-9" /></div>
      <div className="divide-y rounded-2xl border bg-card">
        {rows.length === 0 ? <p className="p-8 text-center text-sm text-muted-foreground">No users found.</p> : rows.slice((page - 1) * 20, page * 20).map((u) => (
          <div key={u.id} className="flex items-center gap-3 p-3 text-sm">
            {u.photo ? <img src={u.photo} alt="" className="h-9 w-9 rounded-full" /> : <div className="flex h-9 w-9 items-center justify-center rounded-full bg-muted text-xs">{(u.name || u.email).charAt(0).toUpperCase()}</div>}
            <div className="min-w-0 flex-1"><p className="truncate font-medium">{u.name || u.email}</p><p className="truncate text-xs text-muted-foreground">{u.email}</p></div>
            {admins.includes(u.email) && <Badge>Admin</Badge>}
            <span className="hidden text-xs text-muted-foreground sm:block">Last sign-in {u.lastLogin ? new Date(u.lastLogin).toLocaleDateString() : '—'}</span>
          </div>
        ))}
        <Pager page={page} pages={pages} setPage={setPage} />
      </div>
    </div>
  );
}
