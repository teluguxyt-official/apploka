import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Newspaper } from '@/components/icons';
import type { Blog as Post } from '@/lib/schema';
import { postTags, readingTime } from '@/lib/blog';
import { cn } from '@/lib/utils';
import SmartImage from './SmartImage';

export const fmtDate = (d: string) => (d ? new Date(d).toLocaleDateString(undefined, { dateStyle: 'medium' }) : '');

const fallback = (
  <div className="flex h-full min-h-40 items-center justify-center bg-[radial-gradient(circle_at_30%_20%,hsl(var(--primary)/0.28),transparent_62%),linear-gradient(160deg,hsl(var(--muted)),hsl(var(--background)))]">
    <Newspaper className="h-8 w-8 text-foreground/25" />
  </div>
);

/** Blog card — `lead` is the wide hero variant, `row` is the compact list variant. */
export default function PostCard({ post, variant = 'grid' }: { post: Post; variant?: 'grid' | 'lead' | 'row' }) {
  const lead = variant === 'lead';
  const row = variant === 'row';
  const tags = postTags(post).slice(0, 3);

  return (
    <Link
      to={`/blog/${post.slug}`}
      className={cn(
        'card lift group flex h-full overflow-hidden',
        row ? 'flex-row items-stretch' : 'flex-col',
        lead && 'md:flex-row',
      )}
    >
      <div className={cn(
        'relative shrink-0 overflow-hidden bg-muted',
        row ? 'w-28 sm:w-44' : 'aspect-[16/9]',
        lead && 'md:aspect-auto md:w-[54%]',
      )}>
        <SmartImage
          src={post.image}
          alt=""
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
          fallback={fallback}
        />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
        {lead && post.category && (
          <span className="absolute left-4 top-4 rounded-full bg-background/85 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-foreground backdrop-blur">
            {post.category}
          </span>
        )}
      </div>

      <div className={cn('flex min-w-0 flex-1 flex-col gap-2', row ? 'justify-center p-4' : 'p-5', lead && 'md:justify-center md:gap-3 md:p-9')}>
        {!row && (
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">
            {!lead && post.category && <span>{post.category}</span>}
            {!lead && post.category && post.publishDate && <span className="text-foreground/25">·</span>}
            {post.publishDate && <span className="text-muted-foreground">{fmtDate(post.publishDate)}</span>}
          </p>
        )}
        <h3 className={cn(
          'font-semibold leading-snug tracking-tight transition-colors group-hover:text-primary',
          lead ? 'text-xl md:text-[34px] md:leading-[1.1]' : row ? 'line-clamp-2 text-[15px]' : 'line-clamp-2 text-[17px]',
        )}>
          {post.title}
        </h3>
        {post.excerpt && (
          <p className={cn('text-sm leading-relaxed text-muted-foreground', lead ? 'line-clamp-3 md:text-[15px]' : row ? 'hidden sm:line-clamp-2' : 'line-clamp-2')}>
            {post.excerpt}
          </p>
        )}

        {lead && tags.length > 0 && (
          <div className="mt-1 flex flex-wrap gap-2">
            {tags.map((t) => <span key={t} className="rounded-full border border-foreground/10 px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-muted-foreground">#{t}</span>)}
          </div>
        )}

        <div className={cn('mt-auto flex items-center justify-between gap-3 text-[11px] uppercase tracking-[0.16em] text-foreground/40', row ? 'pt-1' : 'pt-3')}>
          <span className="flex items-center gap-3">
            {post.author && <span>By {post.author}</span>}
            {!row && <span className="flex items-center gap-1 normal-case tracking-normal"><Clock className="h-3.5 w-3.5" />{readingTime(post)} min read</span>}
          </span>
          <ArrowRight weight="bold" className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1 group-hover:text-primary" />
        </div>
      </div>
    </Link>
  );
}
