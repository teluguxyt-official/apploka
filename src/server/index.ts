import { Hono } from 'hono';
import { PUBLIC_PAGES } from '../lib/seo';
import { AD_HOSTS } from '../lib/ads';
import { BUILTIN_POSTS, BUILTIN_SLUGS } from '../data/builtin-posts';

/**
 * Edge Worker for App Loka.
 *
 * It exists for three things only: browser security headers, a tiny health
 * route, and a generated sitemap. It keeps no logs and stores nothing about a
 * request — no IP address, no user agent, no path counters.
 */

type Bindings = { ASSETS: { fetch(request: Request): Promise<Response> } };

const app = new Hono<{ Bindings: Bindings }>();

const FIREBASE_PROJECT = 'teluguxytv2';
const FIREBASE_KEY = 'AIzaSyCyP_0u4dts5etqOWDw8kpiFePMlx59_JM';
const SITE_ORIGIN_FALLBACK = 'https://apploka.vercel.app';

const isDev = import.meta.env?.DEV === true;

/** Content sources the browser itself talks to (Firebase, fonts, media, ad tag). */
const CSP = [
  "default-src 'self'",
  [
    "script-src 'self' 'unsafe-inline'",
    'https://apis.google.com',
    'https://www.googletagmanager.com',
    'https://www.google-analytics.com',
    'https://6opo.com',
    'https://*.monetag.com',
    ...AD_HOSTS,
    'https://*.cloudflareinsights.com',
    isDev ? "'unsafe-eval'" : '',
  ].filter(Boolean).join(' '),
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "img-src 'self' data: blob: https:",
  "media-src 'self' blob: https:",
  [
    "connect-src 'self'",
    'https://*.googleapis.com',
    'https://*.firebaseio.com',
    'wss://*.firebaseio.com',
    'https://*.google-analytics.com',
    'https://*.monetag.com',
    'https://6opo.com',
    ...AD_HOSTS,
    isDev ? 'ws: wss:' : '',
  ].filter(Boolean).join(' '),
  [
    "frame-src 'self'",
    'https://www.youtube-nocookie.com',
    'https://player.vimeo.com',
    'https://*.firebaseapp.com',
    'https://accounts.google.com',
    'https://6opo.com',
    ...AD_HOSTS,
  ].join(' '),
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  isDev ? '' : 'upgrade-insecure-requests',
].filter(Boolean).join('; ');

/** Hardening headers applied to every response. */
const SECURITY_HEADERS: Record<string, string> = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'Content-Security-Policy': CSP,
};

app.use('*', async (c, next) => {
  await next();
  // Asset responses can carry immutable headers, so the headers are copied onto
  // a fresh response rather than mutated in place.
  const headers = new Headers(c.res.headers);
  for (const [key, value] of Object.entries(SECURITY_HEADERS)) headers.set(key, value);
  headers.delete('X-Powered-By');
  // The private admin area should never be indexed or linked from search.
  if (c.req.path.startsWith('/weback30')) headers.set('X-Robots-Tag', 'noindex, nofollow');
  const status = c.res.status;
  const bodyless = status === 101 || status === 204 || status === 205 || status === 304;
  c.res = new Response(bodyless ? null : c.res.body, { status, statusText: c.res.statusText, headers });
});

/** No database, no tracking — just a liveness answer. */
app.get('/api/health', (c) => c.json({ ok: true, service: 'apploka' }, 200, { 'Cache-Control': 'no-store' }));

app.get('/.well-known/security.txt', (c) => {
  const body = [
    '# Security contact for App Loka',
    'Contact: https://github.com/teluguxyt-official/apploka',
    'Preferred-Languages: en',
    'Canonical: https://apploka.vercel.app/.well-known/security.txt',
    'Expires: 2027-12-31T00:00:00.000Z',
    '',
  ].join('\n');
  return c.text(body, 200, { 'Content-Type': 'text/plain; charset=utf-8' });
});

type Entry = { loc: string; lastmod?: string; priority: string; changefreq: string };
let sitemapCache: { at: number; xml: string } | null = null;

const esc = (x: string) => x.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

async function firestoreList(col: string): Promise<{ id: string; slug?: string; updatedAt?: string }[]> {
  const url = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT}/databases/(default)/documents/${col}?pageSize=300&key=${FIREBASE_KEY}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(2500) });
  if (!res.ok) return [];
  const json = (await res.json()) as { documents?: { name: string; fields?: Record<string, { stringValue?: string; booleanValue?: boolean }>; updateTime?: string }[] };
  return (json.documents ?? [])
    .filter((d) => d.fields?.published?.booleanValue !== false)
    .map((d) => ({
      id: d.name.split('/').pop() ?? '',
      slug: d.fields?.slug?.stringValue,
      updatedAt: (d.fields?.updatedAt?.stringValue || d.updateTime || '').slice(0, 10) || undefined,
    }))
    .filter((d) => d.id);
}

/**
 * /sitemap.xml — the static pages plus every published listing and post.
 * Content comes from the public Firestore REST read, cached for ten minutes.
 */
app.get('/sitemap.xml', async (c) => {
  const now = Date.now();
  if (sitemapCache && now - sitemapCache.at < 10 * 60 * 1000) {
    return c.body(sitemapCache.xml, 200, { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=600' });
  }

  const origin = new URL(c.req.url).origin || SITE_ORIGIN_FALLBACK;
  const entries: Entry[] = PUBLIC_PAGES.map((p) => ({
    loc: `${origin}${p.path}`,
    priority: p.path === '/' ? '1.0' : '0.8',
    changefreq: ['/privacy', '/disclaimer', '/terms'].includes(p.path) ? 'yearly' : 'daily',
  }));

  for (const post of BUILTIN_POSTS) {
    entries.push({ loc: `${origin}/blog/${post.slug}`, lastmod: post.updatedAt.slice(0, 10), priority: '0.6', changefreq: 'monthly' });
  }

  try {
    const [items, posts] = await Promise.all([firestoreList('listings'), firestoreList('blogs')]);
    for (const i of items) entries.push({ loc: `${origin}/item/${esc(i.id)}`, lastmod: i.updatedAt, priority: '0.7', changefreq: 'weekly' });
    for (const p of posts) if (p.slug && !BUILTIN_SLUGS.has(p.slug)) entries.push({ loc: `${origin}/blog/${esc(encodeURIComponent(p.slug))}`, lastmod: p.updatedAt, priority: '0.6', changefreq: 'monthly' });
  } catch {
    // A Firestore hiccup still leaves a valid sitemap for the static pages.
  }

  const rows = entries.map((e) =>
    `  <url>\n    <loc>${esc(e.loc)}</loc>${e.lastmod ? `\n    <lastmod>${esc(e.lastmod)}</lastmod>` : ''}\n    <changefreq>${e.changefreq}</changefreq>\n    <priority>${e.priority}</priority>\n  </url>`);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join('\n')}\n</urlset>\n`;
  sitemapCache = { at: now, xml };
  return c.body(xml, 200, { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=600' });
});

/**
 * Everything else: static assets, with an SPA fallback so client-side routes
 * such as /apps or /item/<id> answer index.html on a hard reload.
 */
app.all('*', async (c) => {
  const res = await c.env.ASSETS.fetch(c.req.raw);
  if (res.status !== 404) return res;
  const url = new URL(c.req.url);
  if (url.pathname.startsWith('/api/') || /\.[a-z0-9]{2,8}$/i.test(url.pathname)) return res;
  const index = await c.env.ASSETS.fetch(new Request(new URL('/', url).toString(), { method: 'GET', headers: c.req.raw.headers }));
  return new Response(index.body, { status: index.ok ? 200 : res.status, headers: index.headers });
});

export default app;
