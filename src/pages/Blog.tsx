import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowCounterClockwise, ListBullets, MagnifyingGlass, Newspaper, SquaresFour, X } from '@/components/icons';
import PostCard from '@/components/PostCard';
import { useSite } from '../data/listings';
import { ALL, blogFacets, filterPosts, SORT_LABEL, type BlogSort } from '@/lib/blog';
import { useSeo } from '../lib/useSeo';
import { cn } from '@/lib/utils';

const SORTS: BlogSort[] = ['latest', 'oldest', 'title'];

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'h-9 shrink-0 rounded-full px-4 text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors',
        active ? 'bg-primary text-primary-foreground' : 'border border-foreground/10 text-muted-foreground hover:border-foreground/25 hover:text-foreground',
      )}
    >
      {children}
    </button>
  );
}

export default function Blog() {
  const { blogs, loading } = useSite();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(params.get('q') ?? '');
  const [cat, setCat] = useState(params.get('category') ?? ALL);
  const [tag, setTag] = useState(params.get('tag') ?? ALL);
  const [sort, setSort] = useState<BlogSort>((params.get('sort') as BlogSort) ?? 'latest');
  const [layout, setLayout] = useState<'grid' | 'list'>('grid');

  useSeo('/blog', { title: 'Blog', description: 'Guides, reviews and updates from the channel.' });

  const facets = useMemo(() => blogFacets(blogs), [blogs]);
  const filtered = useMemo(
    () => filterPosts(blogs, { query, category: cat, tag, sort }),
    [blogs, query, cat, tag, sort],
  );
  const pristine = !query.trim() && cat === ALL && tag === ALL && sort === 'latest';
  const [lead, ...rest] = pristine ? [...filtered].sort((a, b) => Number(b.featured) - Number(a.featured)) : filtered;

  // Keep the filters in the URL so a filtered view can be shared or reloaded.
  useEffect(() => {
    const next = new URLSearchParams();
    if (query.trim()) next.set('q', query.trim());
    if (cat !== ALL) next.set('category', cat);
    if (tag !== ALL) next.set('tag', tag);
    if (sort !== 'latest') next.set('sort', sort);
    setParams(next, { replace: true });
  }, [query, cat, tag, sort, setParams]);

  const clear = () => { setQuery(''); setCat(ALL); setTag(ALL); setSort('latest'); };

  return (
    <div className="px-5 py-10 md:px-8 md:py-14">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow">Journal</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight md:text-6xl">Blog</h1>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
            Guides, reviews and updates from the channel — plus a tour of how this website works.
          </p>
        </div>
        {!loading && blogs.length > 0 && (
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
            {blogs.length} {blogs.length === 1 ? 'article' : 'articles'}
          </p>
        )}
      </div>

      {/* ---- Controls: search, category, tag, sort, layout ---- */}
      <div className="mt-9 flex flex-col gap-4 rounded-2xl border border-foreground/[0.08] bg-card p-4 md:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative min-w-0 flex-1">
            <MagnifyingGlass className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search articles…"
              aria-label="Search articles"
              type="search"
              className="input h-11 rounded-full pl-11 pr-10 text-[15px] [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button type="button" onClick={() => setQuery('')} aria-label="Clear search"
                className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-foreground/10 text-foreground/70">
                <X weight="bold" className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <div role="group" aria-label="Sort articles" className="flex h-11 items-center rounded-full border border-foreground/10 p-1">
              {SORTS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSort(s)}
                  aria-pressed={sort === s}
                  className={cn('h-9 rounded-full px-3.5 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors',
                    sort === s ? 'bg-foreground/[0.08] text-foreground' : 'text-muted-foreground hover:text-foreground')}
                >
                  {SORT_LABEL[s]}
                </button>
              ))}
            </div>
            <div role="group" aria-label="Layout" className="hidden h-11 items-center rounded-full border border-foreground/10 p-1 sm:flex">
              {([['grid', SquaresFour], ['list', ListBullets]] as const).map(([mode, Icon]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setLayout(mode)}
                  aria-label={mode === 'grid' ? 'Grid view' : 'List view'}
                  aria-pressed={layout === mode}
                  className={cn('flex h-9 w-9 items-center justify-center rounded-full transition-colors',
                    layout === mode ? 'bg-foreground/[0.08] text-foreground' : 'text-muted-foreground hover:text-foreground')}
                >
                  <Icon weight="bold" className="h-4 w-4" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {(facets.categories.length > 0 || facets.tags.length > 0) && (
          <div className="flex flex-col gap-3 border-t border-foreground/[0.07] pt-4">
            {facets.categories.length > 1 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="mr-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-foreground/40">Category</span>
                <Chip active={cat === ALL} onClick={() => setCat(ALL)}>All</Chip>
                {facets.categories.map((c) => <Chip key={c} active={cat === c} onClick={() => setCat(c)}>{c}</Chip>)}
              </div>
            )}
            {facets.tags.length > 1 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="mr-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-foreground/40">Tag</span>
                <Chip active={tag === ALL} onClick={() => setTag(ALL)}>All</Chip>
                {facets.tags.slice(0, 8).map((t) => <Chip key={t} active={tag === t} onClick={() => setTag(t)}>#{t}</Chip>)}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ---- Results ---- */}
      {!pristine && !loading && (
        <div className="mt-6 flex items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            {filtered.length ? `${filtered.length} ${filtered.length === 1 ? 'article' : 'articles'}` : 'No articles match these filters'}
          </p>
          <button type="button" onClick={clear} className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-primary hover:underline">
            <ArrowCounterClockwise weight="bold" className="h-3.5 w-3.5" />Reset filters
          </button>
        </div>
      )}

      <div className="mt-8">
        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => <div key={i} className="h-72 animate-pulse rounded-2xl bg-muted" />)}
          </div>
        ) : !lead ? (
          <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-foreground/10 px-6 py-16 text-center">
            <Newspaper className="h-6 w-6 text-foreground/35" />
            <p className="mt-2 font-medium">{blogs.length ? 'No articles match these filters' : 'No posts yet'}</p>
            <p className="max-w-sm text-sm text-muted-foreground">
              {blogs.length ? 'Try a shorter search term or reset the filters.' : "New articles will show up here once they're published."}
            </p>
            {blogs.length > 0 && <button type="button" onClick={clear} className="btn-line btn-sm mt-3">Reset filters</button>}
          </div>
        ) : layout === 'list' || !pristine ? (
          <div className={cn(layout === 'grid' ? 'grid gap-5 sm:grid-cols-2 lg:grid-cols-3' : 'flex flex-col gap-4')}>
            {filtered.map((p) => <PostCard key={p.id} post={p} variant={layout === 'grid' ? 'grid' : 'row'} />)}
          </div>
        ) : (
          <div className="flex flex-col gap-5">
            <PostCard post={lead} variant="lead" />
            {rest.length > 0 && (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {rest.map((p) => <PostCard key={p.id} post={p} />)}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
