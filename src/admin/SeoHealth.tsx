import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Loader2, Play, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { cn } from '@/lib/utils';
import { Blog, Listing } from '../lib/schema';
import { hash, pageKey, PUBLIC_PAGES, SeoConfig, sitemapEntries, sitemapXml } from '../lib/seo';
import { auditPage, auditSite, Check, PageAudit, score } from './seoAudit';

function Row({ c }: { c: Check }) {
  const Icon = c.pass ? CheckCircle2 : c.severity === 'error' ? XCircle : AlertTriangle;
  return (
    <div className="flex items-start gap-2 py-1.5 text-sm">
      <Icon className={cn('mt-0.5 h-4 w-4 shrink-0', c.pass ? 'text-emerald-500' : c.severity === 'error' ? 'text-destructive' : 'text-amber-500')} />
      <span className="flex-1">{c.label}</span><span className="max-w-[50%] truncate text-right text-xs text-muted-foreground" title={c.detail}>{c.detail}</span>
    </div>
  );
}

export default function SeoHealth({ seo, listings, blogs }: { seo: SeoConfig; listings: Listing[]; blogs: Blog[] }) {
  const [running, setRunning] = useState(false); const [progress, setProgress] = useState(0);
  const [site, setSite] = useState<Check[] | null>(null); const [pages, setPages] = useState<PageAudit[]>([]);
  const [ranAt, setRanAt] = useState<Date | null>(null);

  const targets = useMemo(() => [
    ...PUBLIC_PAGES.map((p) => ({ path: p.path, name: p.name, index: seo.indexSite && !seo.pages[pageKey(p.path)]?.noindex })),
    ...listings.filter((l) => l.published).slice(0, 6).map((l) => ({ path: `/item/${l.id}`, name: l.title, index: seo.indexSite && !l.noindex })),
    ...blogs.filter((b) => b.published).slice(0, 4).map((b) => ({ path: `/blog/${b.slug}`, name: b.title, index: seo.indexSite && !b.noindex })),
  ], [seo, listings, blogs]);

  const run = async () => {
    setRunning(true); setProgress(0); setPages([]);
    const fresh = hash(sitemapXml(sitemapEntries(seo, listings, blogs))) === seo.sitemapHash;
    setSite(await auditSite(seo.sitemapUrl, fresh, seo.indexSite));
    const out: PageAudit[] = [];
    for (let i = 0; i < targets.length; i++) {
      out.push(await auditPage(targets[i].path, targets[i].name, targets[i].index)); setPages([...out]); setProgress(((i + 1) / targets.length) * 100);
    }
    const titles = out.filter((p) => p.title).map((p) => p.title);
    const dupes = titles.filter((t, i) => titles.indexOf(t) !== i);
    setSite((s) => [...(s ?? []), { id: 'dupes', label: 'Unique page titles', pass: dupes.length === 0, detail: dupes.length ? `${new Set(dupes).size} duplicated` : `${titles.length} unique`, severity: 'warning' }]);
    setRanAt(new Date()); setRunning(false);
  };

  const all = [...(site ?? []), ...pages.flatMap((p) => p.checks)];
  const s = score(all); const failed = all.filter((c) => !c.pass);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border bg-card p-5">
        <div className="flex flex-wrap items-center gap-6">
          <div className="relative flex h-28 w-28 items-center justify-center rounded-full" style={{ background: `conic-gradient(hsl(var(--primary)) ${ranAt ? s * 3.6 : 0}deg, hsl(var(--muted)) 0)` }}>
            <div className="flex h-[5.5rem] w-[5.5rem] flex-col items-center justify-center rounded-full bg-card">
              <span className="text-2xl font-semibold tabular-nums">{ranAt ? s : '—'}</span><span className="text-[10px] text-muted-foreground">/ 100</span>
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-semibold">Technical SEO health</p>
            <p className="mt-1 max-w-xl text-sm text-muted-foreground">Scored only from checks this panel can verify by loading your live pages — metadata, canonicals, sitemap, robots, headings, alt text, mobile layout and load speed.
              <strong className="font-medium text-foreground"> This is not a Google ranking.</strong> Real search positions and impressions come from Google Search Console.</p>
            {ranAt && <p className="mt-2 text-xs text-muted-foreground">{all.length - failed.length}/{all.length} checks passed · {pages.length} pages scanned · {ranAt.toLocaleTimeString()}</p>}
          </div>
          <Button onClick={run} disabled={running}>{running ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Play className="mr-2 h-4 w-4" />}{ranAt ? 'Re-scan' : 'Run SEO scan'}</Button>
        </div>
        {running && <Progress value={progress} className="mt-4 h-1.5" />}
      </div>

      {site && (
        <div className="rounded-2xl border bg-card p-4"><p className="mb-1 font-medium">Site-wide</p>{site.map((c) => <Row key={c.id} c={c} />)}
          {site.some((c) => c.id === 'robots' && !c.pass) && <p className="mt-2 rounded-lg bg-muted p-3 text-xs text-muted-foreground">robots.txt is included with the app and is served once you publish. Until then, submit the sitemap URL from the Sitemap tab directly in Google Search Console.</p>}
        </div>
      )}
      {pages.length > 0 && (
        <Accordion type="multiple" className="rounded-2xl border bg-card px-4">
          {pages.map((p) => {
            const sc = score(p.checks); const bad = p.checks.filter((c) => !c.pass).length;
            const edit = p.path.startsWith('/item/') ? null : p.path.startsWith('/blog/') ? `/weback30/blogs/${blogs.find((b) => `/blog/${b.slug}` === p.path)?.id}` : null;
            return (
              <AccordionItem key={p.path} value={p.path}>
                <AccordionTrigger className="gap-3 text-sm hover:no-underline">
                  <span className="min-w-0 flex-1 truncate text-left"><span className="font-medium">{p.name}</span> <span className="text-xs text-muted-foreground">{p.path}</span></span>
                  <span className={cn('rounded-full px-2 py-0.5 text-xs tabular-nums', p.error ? 'bg-destructive/10 text-destructive' : sc >= 90 ? 'bg-emerald-500/10 text-emerald-600' : sc >= 70 ? 'bg-amber-500/10 text-amber-600' : 'bg-destructive/10 text-destructive')}>{p.error ? 'Error' : `${sc} · ${bad} issue${bad === 1 ? '' : 's'}`}</span>
                </AccordionTrigger>
                <AccordionContent>
                  {p.error ? <p className="text-sm text-destructive">{p.error}</p> : p.checks.map((c) => <Row key={c.id} c={c} />)}
                  {edit && <Link to={edit} className="mt-2 inline-block text-xs text-primary">Edit this post's SEO →</Link>}
                </AccordionContent>
              </AccordionItem>
            );
          })}
        </Accordion>
      )}
    </div>
  );
}
