import { useMemo, useState } from 'react';
import { deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { Eye, EyeOff, Pencil, Plus, Search } from 'lucide-react';
import { toast } from 'sonner';
import { db } from '../lib/firebase';
import { Blog } from '../lib/schema';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAllBlogs } from './data';
import { useNavigate } from 'react-router-dom';
import { DeleteButton, fmt, PageHeader, Pager } from './shared';

const PER = 15;
const tone: Record<Blog['status'], 'default' | 'secondary' | 'outline'> = { published: 'default', draft: 'secondary', unpublished: 'outline' };

export default function BlogManager() {
  const nav = useNavigate();
  const blogs = useAllBlogs();
  const [q, setQ] = useState(''); const [tab, setTab] = useState('all'); const [page, setPage] = useState(1);
  const rows = useMemo(() => (blogs ?? [])
    .filter((b) => (tab === 'all' || b.status === tab) && `${b.title} ${b.category} ${b.tags}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || '')), [blogs, tab, q]);
  const pages = Math.max(1, Math.ceil(rows.length / PER)); const shown = rows.slice((page - 1) * PER, page * PER);
  const setStatus = (b: Blog, status: Blog['status']) =>
    updateDoc(doc(db, 'blogs', b.id), { status, published: status === 'published' })
      .then(() => toast.success(status === 'published' ? 'Published' : 'Unpublished')).catch((e) => toast.error(e.message));

  return (
    <div>
      <PageHeader title="Blogs" sub={`${blogs?.filter((b) => b.published).length ?? 0} published · ${blogs?.filter((b) => b.status === 'draft').length ?? 0} drafts`}
        action={<Button onClick={() => nav('/weback30/blogs/new')}><Plus className="mr-1.5 h-4 w-4" />New post</Button>} />
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <Tabs value={tab} onValueChange={(v) => { setTab(v); setPage(1); }}>
          <TabsList><TabsTrigger value="all">All</TabsTrigger><TabsTrigger value="published">Published</TabsTrigger><TabsTrigger value="draft">Drafts</TabsTrigger><TabsTrigger value="unpublished">Unpublished</TabsTrigger></TabsList>
        </Tabs>
        <div className="relative flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search posts…" className="pl-9" /></div>
      </div>
      <div className="divide-y rounded-2xl border bg-card">
        {blogs === null ? [0, 1, 2].map((i) => <div key={i} className="p-4"><Skeleton className="h-12 w-full" /></div>)
          : shown.length === 0 ? <p className="p-10 text-center text-sm text-muted-foreground">No posts here yet.</p>
          : shown.map((b) => (
            <div key={b.id} className="flex items-center gap-3 p-3">
              <div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-muted">{b.image && <img src={b.image} alt="" className="h-full w-full object-cover" />}</div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2"><p className="truncate font-medium">{b.title}</p><Badge variant={tone[b.status]} className="capitalize">{b.status}</Badge>{b.featured && <Badge variant="outline">Featured</Badge>}</div>
                <p className="truncate text-xs text-muted-foreground">/{b.slug} · {b.category || 'Uncategorized'} · {fmt(b.publishDate)}</p>
              </div>
              {b.published
                ? <Button size="sm" variant="outline" onClick={() => setStatus(b, 'unpublished')}><EyeOff className="mr-1.5 h-3.5 w-3.5" />Unpublish</Button>
                : <Button size="sm" variant="outline" onClick={() => setStatus(b, 'published')}><Eye className="mr-1.5 h-3.5 w-3.5" />Publish</Button>}
              <Button size="icon" variant="ghost" aria-label="Edit" onClick={() => nav(`/weback30/blogs/${b.id}`)}><Pencil className="h-4 w-4" /></Button>
              <DeleteButton what={b.title} onConfirm={() => deleteDoc(doc(db, 'blogs', b.id))} />
            </div>
          ))}
        <Pager page={page} pages={pages} setPage={setPage} />
      </div>
    </div>
  );
}
