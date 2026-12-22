import type { Blog, Listing, Settings } from './schema';

export type PageSeo = {
  title: string; description: string; keywords: string; canonical: string;
  ogTitle: string; ogDescription: string; ogImage: string; noindex: boolean;
};
export type SeoConfig = {
  siteUrl: string; titleTemplate: string; defaultDescription: string; defaultKeywords: string; defaultOgImage: string;
  twitterHandle: string; organizationName: string; indexSite: boolean; robotsExtra: string;
  googleVerification: string; bingVerification: string;
  pages: Record<string, PageSeo>;
  sitemapUrl: string; sitemapUpdatedAt: string; sitemapHash: string; sitemapCount: number;
};

/** Static public pages that get their own SEO entry. */
export const PUBLIC_PAGES: { path: string; name: string; title: string; description: string }[] = [
  { path: '/', name: 'Home', title: '', description: '' },
  { path: '/apps', name: 'Apps', title: 'Apps', description: 'Useful apps, hand-picked and explained by the channel.' },
  { path: '/games', name: 'Games', title: 'Games', description: 'Mobile, PC and web games worth your time.' },
  { path: '/products', name: 'Products', title: 'Products', description: 'Software, services and gear featured on the channel.' },
  { path: '/blog', name: 'Blog', title: 'Blog', description: 'Guides, reviews and updates from the channel.' },
  { path: '/privacy', name: 'Privacy Policy', title: 'Privacy Policy', description: 'How this website handles your data.' },
  { path: '/disclaimer', name: 'Disclaimer', title: 'Disclaimer', description: 'Informational and educational use only.' },
  { path: '/terms', name: 'Terms & Conditions', title: 'Terms & Conditions', description: 'The rules for using this website, and how third-party links work.' },
];

export const blankPage: PageSeo = { title: '', description: '', keywords: '', canonical: '', ogTitle: '', ogDescription: '', ogImage: '', noindex: false };
export const defaultSeo: SeoConfig = {
  siteUrl: '', titleTemplate: '%s — {site}', defaultDescription: '', defaultKeywords: 'telugu, apps, games, products, tech',
  defaultOgImage: '', twitterHandle: '', organizationName: '', indexSite: true, robotsExtra: '',
  googleVerification: '', bingVerification: '', pages: {},
  sitemapUrl: '', sitemapUpdatedAt: '', sitemapHash: '', sitemapCount: 0,
};

const s = (v: unknown) => (typeof v === 'string' ? v : '');
export function toSeo(d: Record<string, unknown> | null): SeoConfig {
  if (!d) return defaultSeo;
  const pagesRaw = (d.pages && typeof d.pages === 'object' ? d.pages : {}) as Record<string, Record<string, unknown>>;
  const pages: Record<string, PageSeo> = {};
  for (const [k, p] of Object.entries(pagesRaw)) {
    pages[k] = { title: s(p.title), description: s(p.description), keywords: s(p.keywords), canonical: s(p.canonical),
      ogTitle: s(p.ogTitle), ogDescription: s(p.ogDescription), ogImage: s(p.ogImage), noindex: p.noindex === true };
  }
  return {
    ...defaultSeo, siteUrl: s(d.siteUrl), titleTemplate: s(d.titleTemplate) || defaultSeo.titleTemplate,
    defaultDescription: s(d.defaultDescription), defaultKeywords: typeof d.defaultKeywords === 'string' ? d.defaultKeywords : defaultSeo.defaultKeywords,
    defaultOgImage: s(d.defaultOgImage), twitterHandle: s(d.twitterHandle), organizationName: s(d.organizationName),
    indexSite: d.indexSite !== false, robotsExtra: s(d.robotsExtra), googleVerification: s(d.googleVerification), bingVerification: s(d.bingVerification),
    pages, sitemapUrl: s(d.sitemapUrl), sitemapUpdatedAt: s(d.sitemapUpdatedAt), sitemapHash: s(d.sitemapHash),
    sitemapCount: typeof d.sitemapCount === 'number' ? d.sitemapCount : 0,
  };
}

/** Canonical production origin. Used for canonicals, structured data, robots.txt and the sitemap
 *  whenever the admin leaves the site URL blank, so preview/localhost builds never leak into search. */
export const PRODUCTION_URL = 'https://apploka.vercel.app';

/** Domain: admin override, otherwise the canonical production origin. */
export const siteOrigin = (seo: SeoConfig) => (seo.siteUrl || PRODUCTION_URL).replace(/\/+$/, '');
export const pageKey = (path: string) => (path === '/' ? 'home' : path.replace(/^\//, '').replace(/\//g, '_'));
export const clip = (t: string, n: number) => { const x = t.replace(/[#*_>`\[\]()!-]/g, '').replace(/\s+/g, ' ').trim(); return x.length > n ? `${x.slice(0, n - 1).replace(/\s+\S*$/, '')}…` : x; };

export type Meta = {
  title: string; description: string; keywords: string; canonical: string; ogTitle: string; ogDescription: string;
  ogImage: string; ogType: string; robots: string; jsonLd: object[];
};

export function formatTitle(seo: SeoConfig, settings: Settings, t: string) {
  if (!t) return `${settings.siteName} — Apps, Games & Products`;
  return seo.titleTemplate.includes('%s') ? seo.titleTemplate.replace('%s', t).replace('{site}', settings.siteName) : `${t} — ${settings.siteName}`;
}

/** Builds final meta for a path, auto-generated from content with admin overrides on top. */
export function buildMeta(path: string, seo: SeoConfig, settings: Settings, auto: Partial<PageSeo> & { ogType?: string; jsonLd?: object[]; rawTitle?: boolean }, override?: Partial<PageSeo>): Meta {
  const o = { ...auto, ...Object.fromEntries(Object.entries(override ?? {}).filter(([, v]) => v !== '' && v !== false)) } as Partial<PageSeo>;
  const origin = siteOrigin(seo);
  const title = auto.rawTitle && !override?.title ? o.title || '' : formatTitle(seo, settings, o.title || '');
  const description = o.description || seo.defaultDescription || settings.heroSubtitle;
  const noindex = !seo.indexSite || !!o.noindex;
  return {
    title, description, keywords: o.keywords || seo.defaultKeywords,
    canonical: o.canonical || `${origin}${path === '/' ? '/' : path}`,
    ogTitle: o.ogTitle || title, ogDescription: o.ogDescription || description,
    ogImage: o.ogImage || seo.defaultOgImage || settings.heroImage, ogType: auto.ogType || 'website',
    robots: noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large', jsonLd: auto.jsonLd ?? [],
  };
}

function tag(sel: string, create: () => HTMLElement) {
  let el = document.head.querySelector<HTMLElement>(sel);
  if (!el) { el = create(); el.setAttribute('data-seo', ''); document.head.appendChild(el); }
  return el;
}
const setMeta = (attr: 'name' | 'property', key: string, content: string) => {
  const el = tag(`meta[${attr}="${key}"]`, () => { const m = document.createElement('meta'); m.setAttribute(attr, key); return m; });
  if (content) el.setAttribute('content', content); else el.remove();
};

export function applyMeta(m: Meta, seo: SeoConfig, settings: Settings) {
  document.title = m.title;
  setMeta('name', 'description', m.description);
  setMeta('name', 'keywords', m.keywords);
  setMeta('name', 'robots', m.robots);
  setMeta('property', 'og:title', m.ogTitle);
  setMeta('property', 'og:description', m.ogDescription);
  setMeta('property', 'og:image', m.ogImage);
  setMeta('property', 'og:type', m.ogType);
  setMeta('property', 'og:url', m.canonical);
  setMeta('property', 'og:site_name', settings.siteName);
  setMeta('name', 'twitter:card', m.ogImage ? 'summary_large_image' : 'summary');
  setMeta('name', 'twitter:site', seo.twitterHandle);
  setMeta('name', 'twitter:title', m.ogTitle);
  setMeta('name', 'twitter:description', m.ogDescription);
  setMeta('name', 'twitter:image', m.ogImage);
  setMeta('name', 'google-site-verification', seo.googleVerification);
  setMeta('name', 'msvalidate.01', seo.bingVerification);
  const link = tag('link[rel="canonical"]', () => { const l = document.createElement('link'); l.rel = 'canonical'; return l; });
  link.setAttribute('href', m.canonical);
  document.head.querySelectorAll('script[data-seo-ld]').forEach((n) => n.remove());
  const origin = siteOrigin(seo);
  const base = [{ '@context': 'https://schema.org', '@type': 'WebSite', name: settings.siteName, url: `${origin}/` },
    { '@context': 'https://schema.org', '@type': 'Organization', name: seo.organizationName || settings.siteName, url: `${origin}/`, ...(settings.logoUrl ? { logo: settings.logoUrl } : {}),
      sameAs: [settings.youtube, settings.telegram, settings.instagram].filter(Boolean) }];
  for (const ld of [...base, ...m.jsonLd]) {
    const sc = document.createElement('script'); sc.type = 'application/ld+json'; sc.setAttribute('data-seo-ld', '');
    sc.textContent = JSON.stringify(ld); document.head.appendChild(sc);
  }
  const lang = document.documentElement; if (!lang.lang) lang.lang = 'en';
}

export const itemAuto = (l: Listing, origin: string) => ({
  title: l.seoTitle || l.title, description: l.seoDescription || clip(l.description, 158),
  keywords: l.seoKeywords || [l.title, l.category, l.toolType, l.platform, l.itemType].filter(Boolean).join(', '),
  ogImage: l.ogImage || l.banner || l.image || l.icon, noindex: l.noindex, ogType: 'website',
  jsonLd: [{
    '@context': 'https://schema.org', '@type': l.category === 'Games' ? 'VideoGame' : l.category === 'Products' ? 'Product' : 'SoftwareApplication',
    name: l.title, description: clip(l.description, 300), url: `${origin}/item/${l.id}`, image: l.image || l.banner || undefined,
    ...(l.category !== 'Products' ? { applicationCategory: l.toolType || l.category, operatingSystem: l.platform || undefined, softwareVersion: l.version || undefined } : {}),
    ...(l.ratingCount > 0 ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: Number(l.rating.toFixed(1)), ratingCount: l.ratingCount } } : {}),
  }],
});

export const blogAuto = (b: Blog, origin: string, siteName: string) => ({
  title: b.seoTitle || b.title, description: b.seoDescription || b.excerpt || clip(b.content.replace(/<[^>]+>/g, ' '), 158),
  keywords: b.seoKeywords || [b.tags, b.category].filter(Boolean).join(', '),
  ogImage: b.ogImage || b.image, noindex: b.noindex, ogType: 'article',
  jsonLd: [{
    '@context': 'https://schema.org', '@type': 'BlogPosting', headline: b.title, description: b.excerpt || undefined,
    image: b.image || undefined, datePublished: b.publishDate || undefined, dateModified: b.updatedAt || undefined,
    author: { '@type': 'Person', name: b.author || siteName }, publisher: { '@type': 'Organization', name: siteName },
    mainEntityOfPage: `${origin}/blog/${b.slug}`, keywords: b.tags || undefined,
  }],
});

const esc = (x: string) => x.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export type SitemapEntry = { loc: string; lastmod?: string; priority: string; changefreq: string };

/** Every indexable URL: static pages + published, non-noindex items and posts. */
export function sitemapEntries(seo: SeoConfig, listings: Listing[], blogs: Blog[]): SitemapEntry[] {
  if (!seo.indexSite) return [];
  const o = siteOrigin(seo);
  const pages = PUBLIC_PAGES.filter((p) => !seo.pages[pageKey(p.path)]?.noindex)
    .map((p) => ({ loc: `${o}${p.path}`, priority: p.path === '/' ? '1.0' : '0.8', changefreq: ['/privacy', '/disclaimer', '/terms'].includes(p.path) ? 'yearly' : 'daily' }));
  const items = listings.filter((l) => l.published && !l.noindex)
    .map((l) => ({ loc: `${o}/item/${l.id}`, lastmod: l.updatedAt?.slice(0, 10), priority: '0.7', changefreq: 'weekly' }));
  const posts = blogs.filter((b) => b.published && !b.noindex)
    .map((b) => ({ loc: `${o}/blog/${encodeURIComponent(b.slug)}`, lastmod: (b.updatedAt || b.publishDate)?.slice(0, 10), priority: '0.6', changefreq: 'monthly' }));
  return [...pages, ...items, ...posts];
}

export function sitemapXml(entries: SitemapEntry[]) {
  const rows = entries.map((e) => `  <url>\n    <loc>${esc(e.loc)}</loc>${e.lastmod ? `\n    <lastmod>${e.lastmod}</lastmod>` : ''}\n    <changefreq>${e.changefreq}</changefreq>\n    <priority>${e.priority}</priority>\n  </url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join('\n')}\n</urlset>\n`;
}

export function robotsTxt(seo: SeoConfig) {
  const o = siteOrigin(seo);
  // The admin area is never meant to be crawled or linked; keep it out of search results.
  const lines = ['User-agent: *', seo.indexSite ? 'Allow: /' : 'Disallow: /', 'Disallow: /weback30', ...(seo.robotsExtra ? seo.robotsExtra.split('\n') : []), ''];
  // Only trust a sitemap URL that lives on this site; anything else (a stale third-party upload) is ignored.
  const sitemap = seo.sitemapUrl?.startsWith(o) ? seo.sitemapUrl : `${o}/sitemap.xml`;
  lines.push(`Sitemap: ${sitemap}`);
  return `${lines.join('\n')}\n`;
}

/** Cheap stable hash to detect sitemap changes. */
export function hash(t: string) { let h = 5381; for (let i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }

/** Minimal HTML sanitizer for admin-authored HTML blog posts. */
export function sanitizeHtml(html: string) {
  const d = new DOMParser().parseFromString(html, 'text/html');
  d.querySelectorAll('script,style,object,embed,form,link,meta,base').forEach((n) => n.remove());
  d.querySelectorAll('iframe').forEach((f) => { if (!/^https:\/\/(www\.)?(youtube(-nocookie)?\.com|player\.vimeo\.com)\//.test(f.getAttribute('src') ?? '')) f.remove(); });
  d.body.querySelectorAll('*').forEach((el) => {
    for (const a of Array.from(el.attributes)) {
      if (/^on/i.test(a.name) || (/^(href|src|xlink:href)$/i.test(a.name) && /^\s*(javascript|data):/i.test(a.value) && !/^data:image\//i.test(a.value))) el.removeAttribute(a.name);
    }
    if (el.tagName === 'A') { el.setAttribute('rel', 'noopener noreferrer'); el.setAttribute('target', '_blank'); }
    if (el.tagName === 'IMG' && !el.hasAttribute('loading')) el.setAttribute('loading', 'lazy');
  });
  return d.body.innerHTML;
}
