import type { Blog } from './schema';

/** Rough reading time from the post body, in minutes. */
export function readingTime(post: Pick<Blog, 'content'>): number {
  const text = post.content.replace(/<[^>]+>/g, ' ').replace(/!\[[^\]]*\]\([^)]*\)/g, ' ').replace(/[#*_>`[\]()|-]/g, ' ');
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 210));
}

export const postTags = (post: Pick<Blog, 'tags'>) =>
  post.tags.split(',').map((t) => t.trim()).filter(Boolean);

export type BlogSort = 'latest' | 'oldest' | 'title';

export const SORT_LABEL: Record<BlogSort, string> = {
  latest: 'Latest',
  oldest: 'Oldest',
  title: 'A–Z',
};

/** Every value a filter can take; `all` means "no filter". */
export const ALL = 'All';

/** Categories and tags that actually appear in the current post list. */
export function blogFacets(posts: Blog[]) {
  const categories = Array.from(new Set(posts.map((p) => p.category).filter(Boolean)));
  const tagCount = new Map<string, number>();
  for (const p of posts) for (const t of postTags(p)) tagCount.set(t, (tagCount.get(t) ?? 0) + 1);
  const tags = Array.from(tagCount.entries()).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([t]) => t);
  return { categories, tags };
}

/**
 * Filters and sorts the blog list. The text query is matched against the title,
 * excerpt, category, author and tags — case-insensitive, all words must match.
 */
export function filterPosts(posts: Blog[], opts: { query?: string; category?: string; tag?: string; sort?: BlogSort; featuredFirst?: boolean }) {
  const terms = (opts.query ?? '').trim().toLowerCase().split(/\s+/).filter(Boolean);
  const list = posts.filter((p) => {
    if (opts.category && opts.category !== ALL && p.category !== opts.category) return false;
    if (opts.tag && opts.tag !== ALL && !postTags(p).includes(opts.tag)) return false;
    if (!terms.length) return true;
    const hay = `${p.title} ${p.excerpt} ${p.category} ${p.author} ${p.tags}`.toLowerCase();
    return terms.every((t) => hay.includes(t));
  });
  const sort = opts.sort ?? 'latest';
  return list.sort((a, b) => {
    if (opts.featuredFirst && Number(b.featured) !== Number(a.featured)) return Number(b.featured) - Number(a.featured);
    if (sort === 'title') return a.title.localeCompare(b.title);
    const da = a.publishDate || a.updatedAt;
    const db = b.publishDate || b.updatedAt;
    return sort === 'oldest' ? da.localeCompare(db) : db.localeCompare(da);
  });
}
