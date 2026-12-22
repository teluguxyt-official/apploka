import { useEffect, useMemo } from 'react';
import { useSeo } from '../lib/useSeo';
import ShareButton from '../components/ShareButton';
import { blogAuto, sanitizeHtml, siteOrigin } from '../lib/seo';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from '@/components/icons';
import { Markdown } from '@/components/markdown';
import SmartImage from '@/components/SmartImage';
import { fmtDate } from './Blog';
import { useSite } from '../data/listings';
import { track } from '../lib/firebase';

export default function BlogPost() {
  const { slug = '' } = useParams();
  const { blogs, loading } = useSite();
  const post = loading ? undefined : blogs.find((b) => b.slug === slug || b.id === slug) ?? null;
  const postId = post?.id;
  useEffect(() => { if (postId) track('view', `/blog/${slug}`, postId); }, [postId, slug]);

  const { seo, settings } = useSite();
  useSeo(`/blog/${post?.slug ?? slug}`, post ? blogAuto(post, siteOrigin(seo), settings.siteName) : post === null ? { title: 'Post not found', noindex: true } : null);
  const html = useMemo(() => (post?.contentFormat === 'html' ? sanitizeHtml(post.content) : ''), [post]);

  if (post === undefined) return (
    <div className="mx-auto max-w-3xl space-y-4 px-5 py-14">
      <div className="h-8 w-2/3 animate-pulse rounded-sm bg-muted" /><div className="aspect-[16/9] animate-pulse rounded-md bg-muted" />
    </div>
  );
  if (!post) return (
    <div className="mx-auto max-w-md px-5 py-24 text-center">
      <p className="text-xl font-semibold tracking-tight">Post not found</p>
      <Link to="/blog" className="btn-red mt-8">All posts</Link>
    </div>
  );

  const tags = post.tags.split(',').map((t) => t.trim()).filter(Boolean);
  return (
    <article className="mx-auto max-w-3xl px-5 py-8 md:px-8 md:py-12">
      <Link to="/blog" className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-foreground/50 transition-colors hover:text-foreground">
        <ArrowLeft className="h-3.5 w-3.5" />All posts
      </Link>
      <p className="mt-8 text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">{[post.category, fmtDate(post.publishDate)].filter(Boolean).join(' · ')}</p>
      <h1 className="mt-3 text-3xl font-semibold leading-[1.08] tracking-tight md:text-5xl">{post.title}</h1>
      {post.excerpt && <p className="mt-5 text-lg leading-relaxed text-foreground/60">{post.excerpt}</p>}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-y border-foreground/[0.08] py-4">
        {post.author ? <p className="text-sm text-foreground/60">By <span className="font-medium text-foreground">{post.author}</span></p> : <span />}
        <ShareButton itemId={post.id} path={`/blog/${post.slug}`} url={`${siteOrigin(seo)}/blog/${encodeURIComponent(post.slug)}`} image={post.image}
          title={`${post.title} — ${settings.siteName}`} meta={[post.category, 'Blog'].filter(Boolean).join(' · ')} text={post.excerpt || post.seoDescription || post.title} />
      </div>
      <SmartImage src={post.image} alt={post.title} loading="eager" className="mt-8 aspect-[16/9] w-full rounded-md border border-foreground/10 object-cover" />
      {post.contentFormat === 'html'
        ? <div className="prose prose-invert mt-8 max-w-none prose-headings:tracking-tight prose-img:rounded-md prose-a:text-primary prose-blockquote:border-l-primary" dangerouslySetInnerHTML={{ __html: html }} />
        : <Markdown className="prose-invert mt-8 prose-headings:tracking-tight prose-img:rounded-md prose-a:text-primary prose-blockquote:border-l-primary">{post.content}</Markdown>}
      {tags.length > 0 && <div className="mt-10 flex flex-wrap gap-2 border-t border-foreground/[0.08] pt-6">{tags.map((t) => <span key={t} className="border border-foreground/10 px-2.5 py-1 text-[11px] uppercase tracking-[0.14em] text-foreground/50">#{t}</span>)}</div>}
    </article>
  );
}
