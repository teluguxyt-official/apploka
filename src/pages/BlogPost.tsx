import { useEffect, useMemo } from 'react';
import { useSeo } from '../lib/useSeo';
import ShareButton from '../components/ShareButton';
import { blogAuto, sanitizeHtml, siteOrigin } from '../lib/seo';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Markdown } from '@/components/markdown';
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
      <div className="h-8 w-2/3 animate-pulse rounded bg-muted" /><div className="aspect-[16/9] animate-pulse rounded-3xl bg-muted" />
    </div>
  );
  if (!post) return (
    <div className="mx-auto max-w-md px-5 py-24 text-center">
      <p className="text-lg font-semibold">Post not found</p>
      <Link to="/blog" className="mt-6 inline-flex h-11 items-center rounded-full bg-foreground px-6 text-sm font-medium text-background">All posts</Link>
    </div>
  );

  const tags = post.tags.split(',').map((t) => t.trim()).filter(Boolean);
  return (
    <article className="mx-auto max-w-3xl px-5 py-8 md:px-8 md:py-12">
      <Link to="/blog" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />All posts</Link>
      <p className="mt-6 text-sm text-muted-foreground">{[post.category, fmtDate(post.publishDate)].filter(Boolean).join(' · ')}</p>
      <h1 className="mt-2 text-3xl font-semibold leading-tight tracking-tight md:text-5xl">{post.title}</h1>
      {post.excerpt && <p className="mt-4 text-lg text-muted-foreground">{post.excerpt}</p>}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        {post.author ? <p className="text-sm">By <span className="font-medium">{post.author}</span></p> : <span />}
        <ShareButton itemId={post.id} path={`/blog/${post.slug}`} url={`${siteOrigin(seo)}/blog/${encodeURIComponent(post.slug)}`} image={post.image}
          title={`${post.title} — ${settings.siteName}`} meta={[post.category, 'Blog'].filter(Boolean).join(' · ')} text={post.excerpt || post.seoDescription || post.title} />
      </div>
      {post.image && <img src={post.image} alt={post.title} className="mt-8 aspect-[16/9] w-full rounded-3xl border object-cover" />}
      {post.contentFormat === 'html'
        ? <div className="prose prose-neutral mt-8 max-w-none dark:prose-invert prose-img:rounded-2xl prose-a:text-primary" dangerouslySetInnerHTML={{ __html: html }} />
        : <Markdown className="prose-neutral mt-8 dark:prose-invert prose-img:rounded-2xl prose-a:text-primary">{post.content}</Markdown>}
      {tags.length > 0 && <div className="mt-10 flex flex-wrap gap-2">{tags.map((t) => <span key={t} className="rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">#{t}</span>)}</div>}
    </article>
  );
}
