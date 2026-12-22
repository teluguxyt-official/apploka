export type Check = { id: string; label: string; pass: boolean; detail: string; severity: 'error' | 'warning' };
export type PageAudit = { path: string; name: string; checks: Check[]; title: string; loadMs: number | null; error?: string };

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Loads a public page in a hidden, mobile-width, same-origin iframe and inspects the real rendered DOM. */
export async function auditPage(path: string, name: string, expectIndex: boolean): Promise<PageAudit> {
  const frame = document.createElement('iframe');
  Object.assign(frame.style, { position: 'fixed', left: '-10000px', top: '0', width: '390px', height: '844px', border: '0', visibility: 'hidden' });
  frame.src = `${path}${path.includes('?') ? '&' : '?'}seo-audit=1`;
  const started = performance.now();
  document.body.appendChild(frame);
  try {
    await new Promise<void>((res, rej) => { frame.onload = () => res(); setTimeout(() => rej(new Error('Timed out loading page')), 20000); });
    const d = frame.contentDocument!; const w = frame.contentWindow!;
    // Wait for the app to render and apply its metadata (Firestore data arrives asynchronously).
    for (let i = 0; i < 40; i++) {
      if (d.querySelector('link[rel="canonical"]') && d.querySelector('h1') && !d.querySelector('.animate-pulse')) break;
      await wait(250);
    }
    await wait(400);
    const loadMs = Math.round(performance.now() - started);
    const nav = w.performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    const meta = (sel: string) => d.querySelector(sel)?.getAttribute('content')?.trim() ?? '';
    const title = d.title.trim(); const desc = meta('meta[name="description"]');
    const canonical = d.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? '';
    const robots = meta('meta[name="robots"]');
    const h1s = d.querySelectorAll('h1').length;
    const levels = Array.from(d.querySelectorAll('main h1, main h2, main h3, main h4, main h5, main h6, h1')).map((h) => Number(h.tagName[1]));
    const skipped = levels.some((l, i) => i > 0 && l - levels[i - 1] > 1);
    const imgs = Array.from(d.querySelectorAll('img')).filter((i) => i.getBoundingClientRect().width > 80 || i.naturalWidth > 80);
    const noAlt = imgs.filter((i) => !i.getAttribute('alt')?.trim()).length;
    const overflow = d.documentElement.scrollWidth - d.documentElement.clientWidth;
    const viewport = meta('meta[name="viewport"]');
    const ld = Array.from(d.querySelectorAll('script[type="application/ld+json"]')).filter((s) => { try { JSON.parse(s.textContent ?? ''); return true; } catch { return false; } }).length;
    const dcl = nav ? Math.round(nav.domContentLoadedEventEnd) : null;
    const resources = w.performance.getEntriesByType('resource').length;
    let canonOk = false; try { canonOk = new URL(canonical).pathname.replace(/\/$/, '') === path.replace(/\/$/, '') || path === '/'; } catch { /* invalid */ }
    const c = (id: string, label: string, pass: boolean, detail: string, severity: Check['severity'] = 'error'): Check => ({ id, label, pass, detail, severity });
    const checks: Check[] = [
      c('title', 'Title tag present', !!title && title !== 'Zite App', title || 'Missing'),
      c('titleLen', 'Title length 15–60 chars', title.length >= 15 && title.length <= 60, `${title.length} characters`, 'warning'),
      c('desc', 'Meta description present', !!desc, desc ? 'Present' : 'Missing'),
      c('descLen', 'Description length 70–160 chars', desc.length >= 70 && desc.length <= 160, `${desc.length} characters`, 'warning'),
      c('canonical', 'Valid canonical URL', canonOk && /^https?:\/\//.test(canonical), canonical || 'Missing'),
      c('robots', expectIndex ? 'Page is indexable' : 'Page is set to noindex', expectIndex ? !robots.includes('noindex') : robots.includes('noindex'), robots || 'No robots meta (defaults to index)'),
      c('og', 'Open Graph title + image', !!meta('meta[property="og:title"]') && !!meta('meta[property="og:image"]'), meta('meta[property="og:image"]') ? 'Present' : 'og:image missing', 'warning'),
      c('h1', 'Exactly one H1 heading', h1s === 1, `${h1s} found`),
      c('headings', 'Heading levels in order', !skipped, skipped ? 'A heading level is skipped' : 'OK', 'warning'),
      c('alt', 'Images have alt text', noAlt === 0, `${imgs.length - noAlt}/${imgs.length} content images`, 'warning'),
      c('ld', 'Structured data (JSON-LD)', ld > 0, `${ld} valid block${ld === 1 ? '' : 's'}`, 'warning'),
      c('viewport', 'Mobile viewport tag', viewport.includes('width=device-width'), viewport || 'Missing'),
      c('overflow', 'No horizontal scroll on mobile (390px)', overflow <= 1, overflow <= 1 ? 'Fits screen' : `${overflow}px overflow`),
      c('perf', 'Page ready under 3s (DOMContentLoaded)', dcl !== null && dcl < 3000, dcl !== null ? `${dcl} ms · ${resources} requests` : 'Not measurable', 'warning'),
    ];
    return { path, name, checks, title, loadMs };
  } catch (e) {
    return { path, name, checks: [], title: '', loadMs: null, error: e instanceof Error ? e.message : 'Failed' };
  } finally { frame.remove(); }
}

/** Site-wide checks that can actually be verified from the browser. */
export async function auditSite(sitemapUrl: string, sitemapFresh: boolean, indexSite: boolean): Promise<Check[]> {
  const out: Check[] = [];
  const c = (id: string, label: string, pass: boolean, detail: string, severity: Check['severity'] = 'error') => out.push({ id, label, pass, detail, severity });
  c('https', 'Served over HTTPS', location.protocol === 'https:', location.protocol);
  c('index', 'Site allowed in search engines', indexSite, indexSite ? 'Indexing on' : 'Global noindex is on');
  if (sitemapUrl) {
    try {
      const r = await fetch(sitemapUrl, { cache: 'no-store' }); const t = await r.text();
      const n = (t.match(/<url>/g) ?? []).length;
      c('sitemap', 'sitemap.xml reachable & valid', r.ok && t.includes('<urlset'), r.ok ? `${n} URLs` : `HTTP ${r.status}`);
    } catch { c('sitemap', 'sitemap.xml reachable & valid', false, 'Could not fetch'); }
  } else c('sitemap', 'sitemap.xml reachable & valid', false, 'Not generated yet');
  c('sitemapFresh', 'Sitemap matches published content', sitemapFresh, sitemapFresh ? 'Up to date' : 'Regenerating…', 'warning');
  try {
    const r = await fetch('/robots.txt', { cache: 'no-store' }); const t = await r.text();
    const real = r.ok && /user-agent/i.test(t) && !/<html/i.test(t);
    c('robots', 'robots.txt served at site root', real, real ? 'Found' : 'Not found (site returns the app page instead)');
  } catch { c('robots', 'robots.txt served at site root', false, 'Could not fetch'); }
  return out;
}

export function score(checks: Check[]) {
  if (!checks.length) return 0;
  const w = (x: Check) => (x.severity === 'error' ? 2 : 1);
  return Math.round((checks.filter((x) => x.pass).reduce((s, x) => s + w(x), 0) / checks.reduce((s, x) => s + w(x), 0)) * 100);
}
