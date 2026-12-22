import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { doc, setDoc } from 'firebase/firestore';
import { Copy, Download, Loader2, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { db } from '../lib/firebase';
import { blankPage, buildMeta, PageSeo, pageKey, PRODUCTION_URL, PUBLIC_PAGES, robotsTxt, SeoConfig, siteOrigin, sitemapEntries, sitemapXml } from '../lib/seo';
import { defaultSettings } from '../lib/schema';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Field, ImageField, PageHeader } from './shared';
import { Counter } from './SeoFields';
import { useAllBlogs, useAllListings, useSeoConfig } from './data';
import SeoHealth from './SeoHealth';

const save = (patch: Partial<SeoConfig>) => setDoc(doc(db, 'config', 'seo'), patch, { merge: true });
const download = (name: string, text: string, type: string) => {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); URL.revokeObjectURL(a.href);
};
const copy = (t: string) => navigator.clipboard.writeText(t).then(() => toast.success('Copied'));

function Snippet({ title, url, desc }: { title: string; url: string; desc: string }) {
  return (
    <div className="rounded-xl border bg-background p-4">
      <p className="text-[11px] text-muted-foreground">Search result preview</p>
      <p className="mt-1 truncate text-xs text-emerald-700 dark:text-emerald-400">{url}</p>
      <p className="truncate text-lg text-blue-700 dark:text-blue-400">{title}</p>
      <p className="line-clamp-2 text-sm text-muted-foreground">{desc}</p>
    </div>
  );
}

function GlobalTab({ seo }: { seo: SeoConfig }) {
  const [f, setF] = useState(seo); const [busy, setBusy] = useState(false);
  useEffect(() => setF(seo), [seo]);
  const set = <K extends keyof SeoConfig>(k: K, v: SeoConfig[K]) => setF((p) => ({ ...p, [k]: v }));
  const bad = !!f.siteUrl && !/^https?:\/\/[^/\s]+$/.test(f.siteUrl.replace(/\/$/, ''));
  const submit = async () => {
    setBusy(true);
    try {
      const { pages: _p, sitemapUrl: _u, sitemapHash: _h, sitemapUpdatedAt: _a, sitemapCount: _c, ...rest } = f;
      await save({ ...rest, siteUrl: rest.siteUrl.replace(/\/+$/, '') }); toast.success('SEO settings saved');
    } catch (e) { toast.error(e instanceof Error ? e.message : 'Save failed'); } finally { setBusy(false); }
  };
  return (
    <div className="grid gap-4 rounded-2xl border bg-card p-5 sm:grid-cols-2">
      <Field label="Site URL (domain)" error={bad ? 'Use a full origin like https://example.com' : undefined} className="sm:col-span-2">
        <Input value={f.siteUrl} onChange={(e) => set('siteUrl', e.target.value)} placeholder={PRODUCTION_URL} />
        <p className="text-xs text-muted-foreground">Leave blank to use {PRODUCTION_URL}. Used for canonicals, structured data, robots.txt and the sitemap.</p>
      </Field>
      <Field label="Title template"><Input value={f.titleTemplate} onChange={(e) => set('titleTemplate', e.target.value)} /><p className="text-xs text-muted-foreground">%s = page title, {'{site}'} = site name</p></Field>
      <Field label="Organization name"><Input value={f.organizationName} onChange={(e) => set('organizationName', e.target.value)} placeholder="App Loka" /></Field>
      <Field label="Default meta description" className="sm:col-span-2"><Textarea rows={2} value={f.defaultDescription} onChange={(e) => set('defaultDescription', e.target.value)} />
        <div className="text-right"><Counter n={f.defaultDescription.length} min={70} max={160} /></div></Field>
      <Field label="Default keywords" className="sm:col-span-2"><Input value={f.defaultKeywords} onChange={(e) => set('defaultKeywords', e.target.value)} /></Field>
      <Field label="Default social share image" className="sm:col-span-2"><ImageField value={f.defaultOgImage} onChange={(v) => set('defaultOgImage', v)} /></Field>
      <Field label="X / Twitter handle"><Input value={f.twitterHandle} onChange={(e) => set('twitterHandle', e.target.value)} placeholder="@handle" /></Field>
      <Field label="Google Search Console verification code"><Input value={f.googleVerification} onChange={(e) => set('googleVerification', e.target.value)} placeholder="content=… value only" /></Field>
      <Field label="Bing verification code"><Input value={f.bingVerification} onChange={(e) => set('bingVerification', e.target.value)} /></Field>
      <div className="flex items-center justify-between self-end rounded-xl border p-3"><div><p className="text-sm">Allow search engines</p><p className="text-xs text-muted-foreground">Off = noindex everywhere</p></div>
        <Switch checked={f.indexSite} onCheckedChange={(v) => set('indexSite', v)} /></div>
      <Field label="Extra robots.txt rules" className="sm:col-span-2"><Textarea rows={3} className="font-mono text-xs" value={f.robotsExtra} onChange={(e) => set('robotsExtra', e.target.value)} placeholder="Disallow: /private" /></Field>
      <div className="sm:col-span-2"><Button onClick={submit} disabled={busy || bad}>{busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Save settings</Button></div>
    </div>
  );
}

function PagesTab({ seo }: { seo: SeoConfig }) {
  const [path, setPath] = useState('/'); const key = pageKey(path);
  const page = PUBLIC_PAGES.find((p) => p.path === path)!;
  const [f, setF] = useState<PageSeo>(seo.pages[key] ?? blankPage); const [busy, setBusy] = useState(false);
  useEffect(() => setF(seo.pages[key] ?? blankPage), [key, seo]);
  const set = <K extends keyof PageSeo>(k: K, v: PageSeo[K]) => setF((p) => ({ ...p, [k]: v }));
  const m = buildMeta(path, seo, defaultSettings, { title: page.title, description: page.description }, f);
  const submit = async () => { setBusy(true); try { await save({ pages: { ...seo.pages, [key]: f } }); toast.success(`${page.name} SEO saved`); } catch (e) { toast.error(String(e)); } finally { setBusy(false); } };
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
      <div className="grid gap-4 rounded-2xl border bg-card p-5 sm:grid-cols-2">
        <Field label="Page" className="sm:col-span-2">
          <Select value={path} onValueChange={setPath}><SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{PUBLIC_PAGES.map((p) => <SelectItem key={p.path} value={p.path}>{p.name} <span className="text-muted-foreground">{p.path}</span></SelectItem>)}</SelectContent></Select>
        </Field>
        <Field label="SEO title" className="sm:col-span-2"><Input value={f.title} onChange={(e) => set('title', e.target.value)} placeholder={page.title || 'Home page title'} /></Field>
        <Field label="Meta description" className="sm:col-span-2"><Textarea rows={2} value={f.description} onChange={(e) => set('description', e.target.value)} placeholder={page.description || seo.defaultDescription} />
          <div className="text-right"><Counter n={f.description.length} min={70} max={160} /></div></Field>
        <Field label="Keywords" className="sm:col-span-2"><Input value={f.keywords} onChange={(e) => set('keywords', e.target.value)} placeholder={seo.defaultKeywords} /></Field>
        <Field label="Canonical URL override" className="sm:col-span-2"><Input value={f.canonical} onChange={(e) => set('canonical', e.target.value)} placeholder={`${siteOrigin(seo)}${path}`} /></Field>
        <Field label="Open Graph title"><Input value={f.ogTitle} onChange={(e) => set('ogTitle', e.target.value)} /></Field>
        <Field label="Open Graph description"><Input value={f.ogDescription} onChange={(e) => set('ogDescription', e.target.value)} /></Field>
        <Field label="Open Graph image" className="sm:col-span-2"><ImageField value={f.ogImage} onChange={(v) => set('ogImage', v)} /></Field>
        <div className="flex items-center justify-between rounded-xl border p-3 sm:col-span-2"><div><p className="text-sm">noindex this page</p><p className="text-xs text-muted-foreground">Also removed from the sitemap</p></div>
          <Switch checked={f.noindex} onCheckedChange={(v) => set('noindex', v)} /></div>
        <div className="sm:col-span-2"><Button onClick={submit} disabled={busy}>{busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Save {page.name}</Button></div>
      </div>
      <div className="space-y-3"><Snippet title={m.title} url={m.canonical} desc={m.description} />
        <p className="text-xs text-muted-foreground">Blank fields use the auto-generated value shown as placeholder. Structured data (WebSite + Organization) is added on every page automatically.</p></div>
    </div>
  );
}

function ContentTab() {
  const listings = useAllListings(); const blogs = useAllBlogs();
  if (!listings || !blogs) return <Skeleton className="h-64" />;
  const rows = [
    ...listings.map((l) => ({ id: l.id, title: l.title, kind: l.category, live: l.published, custom: !!(l.seoTitle || l.seoDescription), noindex: l.noindex, to: `/weback30/${l.category.toLowerCase()}`, url: `/item/${l.id}` })),
    ...blogs.map((b) => ({ id: b.id, title: b.title, kind: 'Blog', live: b.published, custom: !!(b.seoTitle || b.seoDescription), noindex: b.noindex, to: `/weback30/blogs/${b.id}`, url: `/blog/${b.slug}` })),
  ];
  return (
    <div className="divide-y rounded-2xl border bg-card">
      <p className="p-4 text-sm text-muted-foreground">Apps, games, products and posts get titles, descriptions, images and structured data generated from their Firebase content. Open one to override its SEO.</p>
      {rows.map((r) => (
        <div key={r.id} className="flex flex-wrap items-center gap-2 p-3 text-sm">
          <Badge variant="outline">{r.kind}</Badge><span className="min-w-0 flex-1 truncate font-medium">{r.title}</span>
          {!r.live && <Badge variant="secondary">Not published</Badge>}{r.noindex && <Badge variant="destructive">noindex</Badge>}
          <Badge variant={r.custom ? 'default' : 'secondary'}>{r.custom ? 'Custom SEO' : 'Auto'}</Badge>
          <Button asChild size="sm" variant="ghost"><Link to={r.to}>Edit</Link></Button>
        </div>
      ))}
      {rows.length === 0 && <p className="p-8 text-center text-sm text-muted-foreground">No content yet.</p>}
    </div>
  );
}

function SitemapTab({ seo }: { seo: SeoConfig }) {
  const listings = useAllListings(); const blogs = useAllBlogs();
  if (!listings || !blogs) return <Skeleton className="h-64" />;
  const entries = sitemapEntries(seo, listings, blogs); const xml = sitemapXml(entries); const robots = robotsTxt(seo);
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="space-y-3 rounded-2xl border bg-card p-5">
        <div className="flex items-center justify-between"><p className="font-medium">sitemap.xml</p><Badge variant="secondary">{entries.length} URLs</Badge></div>
        <p className="text-xs text-muted-foreground">Served by the site itself at /sitemap.xml and regenerated automatically whenever an item or post is published, edited or removed.{seo.sitemapUpdatedAt && ` Last updated ${new Date(seo.sitemapUpdatedAt).toLocaleString()}.`}</p>
        {seo.sitemapUrl ? <div className="flex gap-2"><Input readOnly value={seo.sitemapUrl} className="font-mono text-xs" /><Button size="icon" variant="outline" aria-label="Copy" onClick={() => copy(seo.sitemapUrl)}><Copy className="h-4 w-4" /></Button></div>
          : <p className="flex items-center gap-2 text-xs text-muted-foreground"><RefreshCw className="h-3.5 w-3.5 animate-spin" />Generating…</p>}
        <p className="text-xs text-muted-foreground">Submit this URL in Google Search Console → Sitemaps.</p>
        <pre className="max-h-72 overflow-auto rounded-lg bg-muted p-3 text-[11px]">{xml}</pre>
        <Button size="sm" variant="outline" onClick={() => download('sitemap.xml', xml, 'application/xml')}><Download className="mr-1.5 h-4 w-4" />Download</Button>
      </div>
      <div className="space-y-3 rounded-2xl border bg-card p-5">
        <p className="font-medium">robots.txt</p>
        <p className="text-xs text-muted-foreground">Served by the site itself at /robots.txt, live from these settings — sitemap, custom rules and the search-engine switch included.</p>
        <pre className="rounded-lg bg-muted p-3 text-[11px]">{robots}</pre>
        <div className="flex gap-2"><Button size="sm" variant="outline" onClick={() => copy(robots)}><Copy className="mr-1.5 h-4 w-4" />Copy</Button>
          <Button size="sm" variant="outline" onClick={() => download('robots.txt', robots, 'text/plain')}><Download className="mr-1.5 h-4 w-4" />Download</Button></div>
      </div>
    </div>
  );
}

export default function SeoPage() {
  const seo = useSeoConfig(); const listings = useAllListings(); const blogs = useAllBlogs();
  if (!seo || !listings || !blogs) return <Skeleton className="h-96" />;
  return (
    <div>
      <PageHeader title="SEO" sub={`Domain: ${siteOrigin(seo)}${seo.siteUrl ? '' : ' (auto-detected)'}`} />
      <Tabs defaultValue="health">
        <TabsList className="mb-4 flex h-auto flex-wrap justify-start">
          <TabsTrigger value="health">Health check</TabsTrigger><TabsTrigger value="global">Global</TabsTrigger>
          <TabsTrigger value="pages">Pages</TabsTrigger><TabsTrigger value="content">Apps, Games & Blogs</TabsTrigger><TabsTrigger value="sitemap">Sitemap & robots</TabsTrigger>
        </TabsList>
        <TabsContent value="health"><SeoHealth seo={seo} listings={listings} blogs={blogs} /></TabsContent>
        <TabsContent value="global"><GlobalTab seo={seo} /></TabsContent>
        <TabsContent value="pages"><PagesTab seo={seo} /></TabsContent>
        <TabsContent value="content"><ContentTab /></TabsContent>
        <TabsContent value="sitemap"><SitemapTab seo={seo} /></TabsContent>
      </Tabs>
    </div>
  );
}
