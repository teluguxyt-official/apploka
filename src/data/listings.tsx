import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { collection, doc, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { BUILTIN_POSTS } from './builtin-posts';
import { defaultSeo, SeoConfig, toSeo } from '../lib/seo';
import { Blog, defaultSettings, Listing, RatingDoc, Settings, StatDoc, toBlog, toListing, toSettings, withRating } from '../lib/schema';

export type { Listing };
export type BlogCard = Blog;
export type SiteSettings = Settings;

type Ctx = { listings: Listing[]; blogs: Blog[]; settings: Settings; seo: SeoConfig; loading: boolean; error: boolean };
const initial: Ctx = { listings: [], blogs: [], settings: defaultSettings, seo: defaultSeo, loading: true, error: false };
const SiteContext = createContext<Ctx>(initial);

/** Live public content straight from Firestore — admin changes show up instantly. */
export function ListingsProvider({ children }: { children: ReactNode }) {
  const [raw, setRaw] = useState<Listing[] | null>(null);
  const [blogs, setBlogs] = useState<Blog[] | null>(null);
  const [ratings, setRatings] = useState<RatingDoc[]>([]);
  const [stats, setStats] = useState<Record<string, StatDoc>>({});
  const [settings, setSettings] = useState<Settings | null>(null);
  const [error, setError] = useState(false);
  const [seo, setSeo] = useState<SeoConfig>(defaultSeo);

  useEffect(() => {
    const fail = () => setError(true);
    const subs = [
      onSnapshot(query(collection(db, 'listings'), where('published', '==', true)),
        (s) => setRaw(s.docs.map((d) => toListing({ ...d.data(), id: d.id }))), (e) => { fail(); setRaw([]); console.error(e); }),
      onSnapshot(query(collection(db, 'blogs'), where('published', '==', true)),
        (s) => setBlogs(s.docs.map((d) => toBlog({ ...d.data(), id: d.id }))
          .sort((a, b) => (b.publishDate || b.updatedAt).localeCompare(a.publishDate || a.updatedAt))), (e) => { fail(); setBlogs([]); console.error(e); }),
      onSnapshot(doc(db, 'config', 'site'), (s) => setSettings(toSettings(s.exists() ? s.data() : null)), () => setSettings(defaultSettings)),
      onSnapshot(doc(db, 'config', 'seo'), (s) => setSeo(toSeo(s.exists() ? s.data() : null)), () => {}),
      onSnapshot(collection(db, 'stats'), (s) => setStats(Object.fromEntries(s.docs.map((d) => [d.id, d.data() as StatDoc]))), () => {}),
      onSnapshot(collection(db, 'ratings'), (s) => setRatings(s.docs.map((d) => d.data() as RatingDoc)), () => {}),
    ];
    return () => subs.forEach((u) => u());
  }, []);

  const value = useMemo<Ctx>(() => {
    const s = settings ?? defaultSettings;
    const loading = raw === null || blogs === null || settings === null;
    if (s.maintenanceEnabled) return { listings: [], blogs: [], settings: s, seo, loading, error };
    // Built-in articles fill the blog from day one. A post published from the
    // admin panel with the same slug shadows the built-in one.
    const published = blogs ?? [];
    const shadowed = new Set(published.map((b) => b.slug));
    const allBlogs = [...published, ...BUILTIN_POSTS.filter((p) => !shadowed.has(p.slug))];
    return {
      listings: (raw ?? []).map((l) => ({ ...withRating(l, ratings), views: stats[l.id]?.views ?? 0, opens: stats[l.id]?.opens ?? 0, websiteClicks: stats[l.id]?.websiteClicks ?? 0, howtoClicks: stats[l.id]?.howtoClicks ?? 0 })),
      blogs: allBlogs.sort((a, b) => (b.publishDate || b.updatedAt).localeCompare(a.publishDate || a.updatedAt)),
      settings: s, seo, loading, error,
    };
  }, [raw, blogs, ratings, stats, settings, seo, error]);

  useEffect(() => {
    if (!value.settings.faviconUrl) return;
    // The 192px PNG is the one that is swapped; the .ico and apple-touch-icon stay as shipped.
    let link = document.querySelector<HTMLLinkElement>('link[rel="icon"][type="image/png"]');
    if (!link) { link = document.createElement('link'); link.rel = 'icon'; link.type = 'image/png'; document.head.appendChild(link); }
    link.href = value.settings.faviconUrl;
  }, [value.settings.faviconUrl]);

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export const useSite = () => useContext(SiteContext);
export const useListings = useSite;
export const labelOf = (l: Listing) => l.toolType || l.category;
export const typePath: Record<string, string> = { Apps: '/apps', Games: '/games', Products: '/products' };
