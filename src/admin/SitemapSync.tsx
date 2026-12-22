import { useEffect, useRef } from 'react';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { hash, siteOrigin, sitemapEntries, sitemapXml } from '../lib/seo';
import { useAllBlogs, useAllListings, useSeoConfig } from './data';

/**
 * Keeps the published sitemap in sync with Firebase: whenever items/posts are published,
 * edited or removed, this records the new URL/count/hash. The XML itself is generated live
 * from the same data by /sitemap.xml on the production domain, so nothing has to be uploaded.
 */
export default function SitemapSync() {
  const listings = useAllListings(); const blogs = useAllBlogs(); const seo = useSeoConfig();
  const busy = useRef('');
  useEffect(() => {
    if (!listings || !blogs || !seo) return;
    const entries = sitemapEntries(seo, listings, blogs);
    const xml = sitemapXml(entries);
    const h = hash(xml);
    const url = `${siteOrigin(seo)}/sitemap.xml`;
    // Skip only when the content hash AND the URL are already correct (self-heals stale URLs).
    if ((h === seo.sitemapHash && url === seo.sitemapUrl) || busy.current === h) return;
    busy.current = h;
    const t = setTimeout(() => {
      setDoc(doc(db, 'config', 'seo'), {
        sitemapUrl: url, sitemapHash: h, sitemapCount: entries.length, sitemapUpdatedAt: new Date().toISOString(),
      }, { merge: true }).catch((e) => { busy.current = ''; console.error('Sitemap sync failed', e); });
    }, 1500);
    return () => { clearTimeout(t); if (busy.current === h) busy.current = ''; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listings, blogs, seo]);
  return null;
}
