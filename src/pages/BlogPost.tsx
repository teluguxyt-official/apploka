import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Clock } from '@/components/icons';
import { Markdown } from '@/components/markdown';
import PostCard, { fmtDate } from '@/components/PostCard';
import ShareButton from '@/components/ShareButton';
import SmartImage from '@/components/SmartImage';
import { useSite } from '../data/listings';
import { postTags, readingTime } from '../lib/blog';
import { blogAuto, sanitizeHtml, siteOrigin } from '../lib/seo';
import { useSeo } from '../lib/useSeo';

/** Thin reading-progress bar pinned to the top of the article. */
function ReadingProgress({ target }: { target: React.RefObject<HTMLElement | null> }) {
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const el = target.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const done = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0;
      setPct(done * 100);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
  }, [target]);
  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[55] h-0.5 bg-transparent">
      <div className="h-full bg-primary transition-[width] duration-150 ease-out" style={{ width: `${pct}%` }} />
    </div>
  );
}

export default function BlogPost() {
  const { slug = '' } = useParams();
  const { blogs, loading, seo, settings } = useSite();
  const body = useRef<HTMLElement>(null);
  const post = loading ? undefined : blogs.find((b) => b.slug === slug || b.id === slug) ?? null;

  useSeo(`/blog/${post?.slug ?? slug}`, post ? blogAuto(post, siteOrigin(seo), settings.siteName) : post === null ? { title: 'Post not found', noindex: true } : null);
  const html = useMemo(() => (post?.contentFormat === 'html' ? sanitizeHtml(post.content) : ''), [post]);

  const related = useMemo(() => {
    if (!post) return [];
    const others = blogs.filter((b) => b.id !== post.id);
    const shared = (b: typeof post) => postTags(b).filter((t) => postTags(post).includes(t)).length;
    return [...others].sort((a, b) => shared(b) - shared(a) || Number(b.featured) - Number(a.featured)).slice(0, 3);
  }, [blogs, post]);

  if (post === undefined) {
    return (
      <div className="mx-auto max-w-3xl space-y-4 px-5 py-14 md:px-8">
        <div className="h-3 w-32 animate-pulse rounded-full bg-muted" />
        <div className="h-10 w-3/4 animate-pulse rounded-md bg-muted" />
        <div className="aspect-[16/9] animate-pulse rounded-2xl bg-muted" />
      </div>
    );
  }
  if (!post) {
    return (
      <div className="mx-auto max-w-md px-5 py-24 text-center md:px-8">
        <p className="text-xl font-semibold tracking-tight">Post not found</p>
        <p className="mt-2 text-sm text-muted-foreground">The article may have been moved or removed.</p>
        <Link to="/blog" className="btn-red mt-8">All posts</Link>
      </div>
    );
  }

  const tags = postTags(post);
  const minutes = readingTime(post);
  const meta = [post.category, fmtDate(post.publishDate)].filter(Boolean).join(' · ');

  return (
    <>
      <ReadingProgress target={body} />
      <article ref={body} className="mx-auto max-w-3xl px-5 py-8 md:px-8 md:py-12">
        <Link to="/blog" className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-foreground/50 transition-colors hover:text-foreground">
          <ArrowLeft weight="bold" className="h-3.5 w-3.5" />All posts
        </Link>

        <header className="mt-8">
          {post.category && <p className="eyebrow">{post.category}</p>}
          <h1 className="mt-3 text-3xl font-semibold leading-[1.08] tracking-tight md:text-[52px]">{post.title}</h1>
          {post.excerpt && <p className="mt-5 text-lg leading-relaxed text-muted-foreground md:text-xl">{post.excerpt}</p>}

          <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-y border-foreground/[0.08] py-4">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-muted-foreground">
              {post.author && <span>By <span className="font-medium text-foreground">{post.author}</span></span>}
              {post.publishDate && <span className="flex items-center gap-1.5">{fmtDate(post.publishDate)}</span>}
              <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" />{minutes} min read</span>
            </div>
            <ShareButton url={`${siteOrigin(seo)}/blog/${encodeURIComponent(post.slug)}`} image={post.image}
              title={`${post.title} — ${settings.siteName}`} meta={[post.category, 'Blog'].filter(Boolean).join(' · ')} text={post.excerpt || post.seoDescription || post.title} />
          </div>
        </header>

        {post.image && (
          <SmartImage src={post.image} alt={post.title} loading="eager"
            className="mt-8 aspect-[16/9] w-full rounded-2xl border border-foreground/10 object-cover" />
        )}

        {post.contentFormat === 'html' ? (
          <div
            className="prose prose-neutral mt-10 max-w-none dark:prose-invert prose-headings:font-semibold prose-headings:tracking-tight prose-h2:mt-12 prose-h2:text-2xl prose-p:text-foreground/70 prose-p:leading-[1.8] prose-img:rounded-xl prose-img:border prose-img:border-foreground/10 prose-a:text-primary prose-strong:text-foreground prose-blockquote:border-l-primary prose-li:text-foreground/70"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        ) : (
          <Markdown className="mt-10 prose-headings:font-semibold prose-headings:tracking-tight prose-h2:mt-12 prose-h2:text-2xl prose-p:text-foreground/70 prose-p:leading-[1.8] prose-img:rounded-xl prose-img:border prose-img:border-foreground/10 prose-a:text-primary prose-strong:text-foreground prose-blockquote:border-l-primary prose-li:text-foreground/70">
            {post.content}
          </Markdown>
        )}

        {tags.length > 0 && (
          <div className="mt-12 flex flex-wrap items-center gap-2 border-t border-foreground/[0.08] pt-6">
            <span className="mr-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-foreground/40">Tags</span>
            {tags.map((t) => (
              <Link key={t} to={`/blog?tag=${encodeURIComponent(t)}`}
                className="rounded-full border border-foreground/10 px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary">
                #{t}
              </Link>
            ))}
          </div>
        )}
      </article>

      {related.length > 0 && (
        <section className="mx-auto max-w-6xl px-5 pb-16 md:px-8">
          <div className="flex items-end justify-between gap-4 border-t border-foreground/[0.08] pt-10">
            <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">Keep reading</h2>
            <Link to="/blog" className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-primary hover:underline">
              All posts <ArrowRight weight="bold" className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => <PostCard key={p.id} post={p} />)}
          </div>
        </section>
      )}
    </>
  );
}
