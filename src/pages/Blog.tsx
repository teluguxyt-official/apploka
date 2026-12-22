import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Newspaper } from 'lucide-react';
import { useSite, BlogCard } from '../data/listings';
import { cn } from '@/lib/utils';

export const fmtDate = (d: string) => d ? new Date(d).toLocaleDateString(undefined, { dateStyle: 'medium' }) : '';

export function PostCard({ post, large }: { post: BlogCard; large?: boolean }) {
  return (
    <Link to={`/blog/${post.slug}`} className={cn('lift group flex h-full flex-col overflow-hidden rounded-3xl border bg-card shadow-sm', large && 'md:flex-row')}>
      <div className={cn('aspect-[16/9] overflow-hidden bg-muted', large && 'md:aspect-auto md:w-1/2')}>
        {post.image ? <img src={post.image} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
          : <div className="flex h-full min-h-40 items-center justify-center"><Newspaper className="h-8 w-8 text-muted-foreground" /></div>}
      </div>
      <div className={cn('flex flex-1 flex-col gap-2 p-5', large && 'md:justify-center md:p-8')}>
        <p className="text-xs text-muted-foreground">{[post.category, fmtDate(post.publishDate)].filter(Boolean).join(' · ')}</p>
        <h3 className={cn('font-semibold leading-snug', large ? 'text-xl md:text-2xl' : 'text-base')}>{post.title}</h3>
        {post.excerpt && <p className="line-clamp-3 text-sm text-muted-foreground">{post.excerpt}</p>}
        {post.author && <p className="mt-auto pt-2 text-xs text-muted-foreground">By {post.author}</p>}
      </div>
    </Link>
  );
}

export default function Blog() {
  const { blogs, loading } = useSite();
  const cats = useMemo(() => ['All', ...Array.from(new Set(blogs.map((b) => b.category).filter(Boolean)))], [blogs]);
  const [cat, setCat] = useState('All');
  const list = blogs.filter((b) => cat === 'All' || b.category === cat);
  const [lead, ...rest] = cat === 'All' ? [...list].sort((a, b) => Number(b.featured) - Number(a.featured)) : list;

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 md:px-8 md:py-14">
      <h1 className="text-3xl font-semibold tracking-tight md:text-5xl">Blog</h1>
      <p className="mt-2 text-muted-foreground">Guides, reviews and updates from the channel.</p>
      {cats.length > 2 && (
        <div className="-mx-5 mt-8 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none] md:mx-0 md:px-0">
          {cats.map((c) => <button key={c} onClick={() => setCat(c)} className={cn('h-9 shrink-0 rounded-full border px-4 text-sm', cat === c ? 'border-foreground bg-foreground text-background' : 'bg-card text-muted-foreground')}>{c}</button>)}
        </div>
      )}
      <div className="mt-8">
        {loading ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="h-72 animate-pulse rounded-3xl bg-muted" />)}</div>
          : !lead ? (
            <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed px-6 py-16 text-center">
              <Newspaper className="h-8 w-8 text-muted-foreground" /><p className="font-medium">No posts yet</p>
              <p className="text-sm text-muted-foreground">New articles will show up here once they're published.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-5">
              <PostCard post={lead} large />
              {rest.length > 0 && <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{rest.map((p) => <PostCard key={p.id} post={p} />)}</div>}
            </div>
          )}
      </div>
    </div>
  );
}
