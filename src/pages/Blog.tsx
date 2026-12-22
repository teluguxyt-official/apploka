import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Newspaper } from '@/components/icons';
import { useSite, BlogCard } from '../data/listings';
import { cn } from '@/lib/utils';
import SmartImage from '../components/SmartImage';

export const fmtDate = (d: string) => d ? new Date(d).toLocaleDateString(undefined, { dateStyle: 'medium' }) : '';

export function PostCard({ post, large }: { post: BlogCard; large?: boolean }) {
  return (
    <Link to={`/blog/${post.slug}`} className={cn('card lift group flex h-full flex-col overflow-hidden', large && 'md:flex-row')}>
      <div className={cn('relative aspect-[16/9] overflow-hidden bg-muted', large && 'md:aspect-auto md:w-1/2')}>
        <SmartImage
          src={post.image}
          alt=""
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
          fallback={<div className="flex h-full min-h-40 items-center justify-center bg-[radial-gradient(circle_at_30%_20%,hsl(var(--primary)/0.28),transparent_62%),linear-gradient(160deg,hsl(222_30%_12%),hsl(222_36%_7%))]"><Newspaper className="h-8 w-8 text-foreground/25" /></div>}
        />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
      </div>
      <div className={cn('flex flex-1 flex-col gap-2.5 p-5', large && 'md:justify-center md:p-9')}>
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">{[post.category, fmtDate(post.publishDate)].filter(Boolean).join(' · ')}</p>
        <h3 className={cn('font-semibold leading-snug tracking-tight transition-colors group-hover:text-primary', large ? 'text-2xl md:text-[32px] md:leading-[1.12]' : 'text-base')}>{post.title}</h3>
        {post.excerpt && <p className={cn('text-sm leading-relaxed text-muted-foreground', large ? 'line-clamp-3 md:text-[15px]' : 'line-clamp-2')}>{post.excerpt}</p>}
        <div className="mt-auto flex items-center justify-between pt-3 text-[11px] uppercase tracking-[0.16em] text-foreground/40">
          {post.author ? <span>By {post.author}</span> : <span />}
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1 group-hover:text-primary" />
        </div>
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
    <div className="px-5 py-10 md:px-8 md:py-14">
      <p className="eyebrow">Journal</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight md:text-6xl">Blog</h1>
      <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted-foreground">Guides, reviews and updates from the channel.</p>
      {cats.length > 2 && (
        <div className="-mx-5 mt-8 flex gap-7 overflow-x-auto border-b border-foreground/[0.08] px-5 [scrollbar-width:none] md:mx-0 md:px-0">
          {cats.map((c) => (
            <button key={c} onClick={() => setCat(c)}
              className={cn('relative shrink-0 pb-3 text-[11px] font-medium uppercase tracking-[0.2em] transition-colors after:absolute after:bottom-0 after:left-0 after:h-px after:bg-primary after:transition-all',
                cat === c ? 'text-foreground after:w-full' : 'text-foreground/45 after:w-0 hover:text-foreground hover:after:w-full')}>
              {c}
            </button>
          ))}
        </div>
      )}
      <div className="mt-10">
        {loading ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="h-72 animate-pulse rounded-md bg-muted" />)}</div>
          : !lead ? (
            <div className="flex flex-col items-center gap-2 rounded-md border border-dashed border-foreground/10 px-6 py-16 text-center">
              <Newspaper className="h-6 w-6 text-foreground/35" /><p className="mt-2 font-medium">No posts yet</p>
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
