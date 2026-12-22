import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MagnifyingGlass, X } from '@/components/icons';
import { ResultRow } from '@/components/SearchPanel';
import { useSearchIndex } from '@/lib/use-search-index';
import { search } from '@/lib/search';
import { useSeo } from '../lib/useSeo';

/** Every match for a query, grouped by content type. */
export default function SearchPage() {
  const [params, setParams] = useSearchParams();
  const query = (params.get('q') ?? '').trim();
  const [draft, setDraft] = useState(query);
  const docs = useSearchIndex();
  const hits = useMemo(() => search(docs, query, 200), [docs, query]);

  useSeo('/search', query
    ? { title: `Search: ${query}`, description: `Results for ${query} on App Loka.`, noindex: true }
    : { title: 'Search', description: 'Search apps, games, products and guides.', noindex: true });

  const groups = useMemo(() => {
    const map = new Map<string, typeof hits>();
    for (const h of hits) map.set(h.type, [...(map.get(h.type) ?? []), h]);
    return Array.from(map.entries());
  }, [hits]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = draft.trim();
    setParams(q ? { q } : {});
  };

  return (
    <div className="mx-auto max-w-3xl px-5 py-10 md:px-8 md:py-14">
      <p className="eyebrow">Search</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight md:text-5xl">
        {query ? <>Results for “{query}”</> : 'Search the site'}
      </h1>

      <form onSubmit={submit} role="search" className="relative mt-7">
        <MagnifyingGlass className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Name, platform, topic…"
          aria-label="Search"
          type="search"
          className="input h-12 rounded-full pl-11 pr-24 text-[15px] [&::-webkit-search-cancel-button]:hidden"
        />
        {draft && (
          <button type="button" onClick={() => { setDraft(''); setParams({}); }} aria-label="Clear search"
            className="absolute right-[6.5rem] top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-foreground/10 text-foreground/70">
            <X weight="bold" className="h-3.5 w-3.5" />
          </button>
        )}
        <button type="submit" className="btn-red btn-sm absolute right-2 top-1/2 -translate-y-1/2">Search</button>
      </form>

      {query && (
        <p className="mt-6 text-sm text-muted-foreground">
          {hits.length ? `${hits.length} ${hits.length === 1 ? 'match' : 'matches'} across the site.` : 'No matches. Try a shorter word or a different spelling.'}
        </p>
      )}

      <div className="mt-4 flex flex-col gap-8">
        {groups.map(([type, rows]) => (
          <section key={type}>
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">{type} · {rows.length}</h2>
            <div className="mt-2 flex flex-col gap-0.5">
              {rows.map((r) => <ResultRow key={r.key} doc={r} query={query} />)}
            </div>
          </section>
        ))}
      </div>

      {!query && (
        <div className="mt-10 grid gap-2 sm:grid-cols-2">
          {[['Apps', '/apps'], ['Games', '/games'], ['Products', '/products'], ['Blog', '/blog']].map(([label, to]) => (
            <Link key={to} to={to} className="card lift flex items-center justify-between px-5 py-4 text-sm font-medium">
              Browse {label} <span className="text-primary">→</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
