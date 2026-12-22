import { useEffect, useMemo, useState } from 'react';
import { SeoConfig, toSeo } from '../lib/seo';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { RatingDoc, StatDoc, toBlog, toListing, withRating, iso } from '../lib/schema';
import { useCol } from './useAdmin';
import { CATEGORIES, Category, DEFAULT_CATEGORIES } from '../lib/schema';

export type RatingRow = RatingDoc & { id: string; visitorId: string; createdAt: string };

export function useRatings() {
  return useCol<RatingRow>('ratings', (d) => ({
    id: d.id, itemId: String(d.itemId ?? ''), value: Number(d.value ?? 0), visitorId: String(d.visitorId ?? ''), createdAt: iso(d.createdAt),
  }));
}

/** Every listing (including disabled) with its effective rating applied. */
export function useAllListings() {
  const raw = useCol('listings', toListing);
  const ratings = useRatings();
  const stats = useCol('stats', (d) => d as StatDoc & { id: string });
  return useMemo(() => {
    if (!raw || !ratings || !stats) return null;
    const m = new Map(stats.map((s) => [s.id, s]));
    return raw.map((l) => ({ ...withRating(l, ratings), views: m.get(l.id)?.views ?? 0, opens: m.get(l.id)?.opens ?? 0, websiteClicks: m.get(l.id)?.websiteClicks ?? 0, howtoClicks: m.get(l.id)?.howtoClicks ?? 0 }));
  }, [raw, ratings, stats]);
}

export const useAllBlogs = () => useCol('blogs', toBlog);

/** Admin-configurable category lists per section (config/categories), falling back to defaults. */
export function useCategories() {
  const [c, setC] = useState<Record<string, unknown> | null | undefined>(undefined);
  useEffect(() => onSnapshot(doc(db, 'config', 'categories'), (s) => setC(s.exists() ? s.data() : null), () => setC(null)), []);
  if (c === undefined) return null;
  return Object.fromEntries(CATEGORIES.map((k) => [k, Array.isArray(c?.[k]) ? (c![k] as string[]) : DEFAULT_CATEGORIES[k]])) as Record<Category, string[]>;
}

/** Live SEO config (config/seo). */
export function useSeoConfig() {
  const [c, setC] = useState<SeoConfig | null>(null);
  useEffect(() => onSnapshot(doc(db, 'config', 'seo'), (s) => setC(toSeo(s.exists() ? s.data() : null)), () => setC(toSeo(null))), []);
  return c;
}
