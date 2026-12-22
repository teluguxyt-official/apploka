import { useEffect } from 'react';
import { useSite } from '../data/listings';
import { applyMeta, buildMeta, PageSeo, pageKey } from './seo';

/** Applies SEO meta for the current page: auto metadata from content, admin overrides on top. */
export function useSeo(path: string, auto: Partial<PageSeo> & { ogType?: string; jsonLd?: object[] } | null, override?: Partial<PageSeo>) {
  const { seo, settings } = useSite();
  const json = JSON.stringify([auto, override]);
  useEffect(() => {
    if (!auto) return;
    const pageOverride = override ?? seo.pages[pageKey(path)];
    applyMeta(buildMeta(path, seo, settings, auto, pageOverride), seo, settings);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, json, seo, settings]);
}
