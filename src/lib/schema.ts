import { z } from 'zod';
import { normalizeTelegram } from './telegram';

export const listingFields = z.object({
  title: z.string(),
  description: z.string(),
  image: z.string(),
  category: z.string(),
  toolType: z.string(),
  platform: z.string(),
  version: z.string(),
  status: z.enum(['released', 'upcoming', 'unavailable']),
  published: z.boolean(),
  featured: z.boolean(),
  releaseDate: z.string(),
  rating: z.number(),
  ratingMode: z.enum(['auto', 'manual']),
  manualRating: z.number(),
  manualCount: z.number(),
  downloads: z.string(),
  downloadMode: z.enum(['auto', 'custom']),
  itemType: z.string(),
  icon: z.string(),
  banner: z.string(),
  screenshots: z.array(z.string()),
  downloadUrl: z.string(),
  playUrl: z.string(),
  previewUrl: z.string(),
  websiteUrl: z.string(),
  howToUrl: z.string(),
  seoTitle: z.string(),
  seoDescription: z.string(),
  seoKeywords: z.string(),
  ogImage: z.string(),
  noindex: z.boolean(),
});
export const listingSchema = listingFields.extend({ id: z.string(), updatedAt: z.string(), ratingCount: z.number(), views: z.number(), opens: z.number(), websiteClicks: z.number(), howtoClicks: z.number() });
export type Listing = z.infer<typeof listingSchema>;
export const CATEGORIES = ['Apps', 'Games', 'Products'] as const;
export type Category = (typeof CATEGORIES)[number];
export type ListingFields = z.infer<typeof listingFields>;

export const blogFields = z.object({
  title: z.string(),
  slug: z.string(),
  excerpt: z.string(),
  image: z.string(),
  category: z.string(),
  tags: z.string(),
  author: z.string(),
  publishDate: z.string(),
  seoTitle: z.string(),
  seoDescription: z.string(),
  content: z.string(),
  contentFormat: z.enum(['markdown', 'html']),
  seoKeywords: z.string(),
  ogImage: z.string(),
  noindex: z.boolean(),
  published: z.boolean(),
  featured: z.boolean(),
});
export const blogSchema = blogFields.extend({ id: z.string(), updatedAt: z.string(), status: z.enum(['draft', 'published', 'unpublished']) });
export type Blog = z.infer<typeof blogSchema>;

export const LOGO = 'https://images.fillout.com/orgid-875431/flowpublicid-6mktne1hqz/widgetid-default/hmD1dt4bzwCVWuCoVpj2sx/pasted-image-1790790317854-iv62andc.png';
export const DEFAULT_HERO = 'https://images.fillout.com/875431/6mktne1hqz/generated-images/3F4KUcLxWAWc8VgRcsv5bF/img_q0hecIXwHk-R4RuU.jpg';

export const settingsSchema = z.object({
  siteName: z.string(),
  logoUrl: z.string(),
  faviconUrl: z.string(),
  heroTitle: z.string(),
  heroSubtitle: z.string(),
  youtube: z.string(),
  telegram: z.string(),
  instagram: z.string(),
  whatsapp: z.string(),
  contactEmail: z.string(),
  footerText: z.string(),
  disclaimerNotice: z.boolean(),
  disclaimerText: z.string(),
  maintenanceEnabled: z.boolean(),
  maintenanceMessage: z.string(),
  heroImage: z.string(),
  adsEnabled: z.boolean(),
});
export type Settings = z.infer<typeof settingsSchema>;

export const defaultSettings: Settings = {
  siteName: 'App Loka', logoUrl: LOGO, faviconUrl: '/favicon.png',
  heroTitle: 'Apps, games and products.',
  heroSubtitle: 'Find the apps, games and products featured on the channel, with clear details and safe links.',
  youtube: '', telegram: '', instagram: '', whatsapp: '', contactEmail: '',
  footerText: 'Apps, games and products, curated and explained in Telugu.',
  disclaimerNotice: true, disclaimerText: '',
  maintenanceEnabled: false, maintenanceMessage: '',
  heroImage: DEFAULT_HERO,
  adsEnabled: true,
};

const str = (v: unknown) => (typeof v === 'string' ? v : '');
type Raw = Record<string, unknown>;

export const toSettings = (d: Raw | null): Settings => {
  if (!d) return defaultSettings;
  const out = { ...defaultSettings } as Record<string, unknown>;
  for (const k of Object.keys(defaultSettings) as (keyof Settings)[]) {
    const def = defaultSettings[k];
    if (typeof def === 'boolean' ? typeof d[k] === 'boolean' : typeof d[k] === 'string') out[k] = d[k];
  }
  if (!out.siteName || /telugu x yt/i.test(String(out.siteName))) out.siteName = 'App Loka';
  if (!out.logoUrl) out.logoUrl = LOGO;
  // A site that still stores the old third-party default gets the bundled icon instead.
  if (!out.faviconUrl || out.faviconUrl === LOGO) out.faviconUrl = '/favicon.png';
  // Tolerate a bare "@handle" saved in the Telegram field: the floating button needs a real URL.
  out.telegram = normalizeTelegram(String(out.telegram ?? ''));
  return out as Settings;
};

export const toListing = (d: Raw & { id: string }): Listing => ({
  id: d.id, title: str(d.title), description: str(d.description), image: str(d.image),
  category: str(d.category) || 'Apps', toolType: str(d.toolType), platform: str(d.platform), version: str(d.version),
  status: (['released', 'upcoming', 'unavailable'].includes(str(d.status)) ? str(d.status) : 'released') as 'released' | 'upcoming' | 'unavailable',
  published: d.published === true, featured: d.featured === true, releaseDate: str(d.releaseDate),
  rating: typeof d.rating === 'number' ? d.rating : 0, ratingCount: 0,
  ratingMode: (d.ratingMode === 'manual' ? 'manual' : 'auto') as 'auto' | 'manual',
  manualRating: typeof d.manualRating === 'number' ? d.manualRating : 0, manualCount: typeof d.manualCount === 'number' ? d.manualCount : 0,
  downloads: str(d.downloads), downloadMode: (d.downloadMode === 'custom' ? 'custom' : 'auto') as 'auto' | 'custom',
  itemType: str(d.itemType), icon: str(d.icon), banner: str(d.banner),
  screenshots: Array.isArray(d.screenshots) ? d.screenshots.filter((x): x is string => typeof x === 'string' && !!x) : [],
  views: 0, opens: 0, websiteClicks: 0, howtoClicks: 0,
  downloadUrl: str(d.downloadUrl), playUrl: str(d.playUrl), previewUrl: str(d.previewUrl), websiteUrl: str(d.websiteUrl),
  howToUrl: str(d.howToUrl) || str(d.previewUrl),
  seoTitle: str(d.seoTitle), seoDescription: str(d.seoDescription), seoKeywords: str(d.seoKeywords), ogImage: str(d.ogImage), noindex: d.noindex === true,
  updatedAt: iso(d.updatedAt),
});

export const toBlog = (d: Raw & { id: string }): Blog => ({
  id: d.id, title: str(d.title), slug: str(d.slug) || d.id, excerpt: str(d.excerpt), image: str(d.image),
  category: str(d.category), tags: str(d.tags), author: str(d.author), publishDate: str(d.publishDate),
  seoTitle: str(d.seoTitle), seoDescription: str(d.seoDescription), content: str(d.content), contentFormat: (d.contentFormat === 'html' ? 'html' : 'markdown') as 'markdown' | 'html',
  seoKeywords: str(d.seoKeywords), ogImage: str(d.ogImage), noindex: d.noindex === true,
  published: d.published === true, featured: d.featured === true, updatedAt: iso(d.updatedAt),
  status: (d.published === true ? 'published' : str(d.status) === 'unpublished' ? 'unpublished' : 'draft') as 'draft' | 'published' | 'unpublished',
});

export type RatingDoc = { itemId: string; value: number };

/** Applies real user ratings (or the admin's manual override) to a listing. */
export function withRating(l: Listing, ratings: RatingDoc[]): Listing {
  if (l.ratingMode === 'manual') return { ...l, rating: l.manualRating, ratingCount: l.manualCount };
  const mine = ratings.filter((r) => r.itemId === l.id);
  const avg = mine.length ? mine.reduce((s, r) => s + r.value, 0) / mine.length : 0;
  return { ...l, rating: avg, ratingCount: mine.length };
}

/** Firestore timestamps / ISO strings → ISO string. */
export const iso = (v: unknown) => {
  if (typeof v === 'string') return v;
  if (v && typeof v === 'object' && 'toDate' in v) return (v as { toDate: () => Date }).toDate().toISOString();
  return '';
};

export const ITEM_TYPES = ['Mobile App', 'Website', 'PC Software', 'Web Game', 'Mobile Game', 'PC Game', 'Browser Extension', 'Other'];
export const DEFAULT_CATEGORIES: Record<Category, string[]> = {
  Apps: ['Hack', 'Free', 'Paid', 'Productivity', 'AI', 'Education', 'Entertainment', 'Social', 'Tools', 'Gaming', 'Finance', 'Other'],
  Products: ['Software', 'Hosting', 'Course', 'Hardware', 'Gadgets', 'Subscription', 'Other'],
  Games: ['Action', 'Adventure', 'Puzzle', 'Casual', 'Sports', 'Racing', 'Other'],
};
export type StatDoc = { views?: number; opens?: number; websiteClicks?: number; howtoClicks?: number; shares?: number };

/** "1,245" under 10K, then "10K+", "1.2M+". */
export function fmtCount(n: number) {
  if (n < 10_000) return n.toLocaleString();
  if (n < 1_000_000) return `${Math.floor(n / 1000)}K+`;
  return `${(Math.floor(n / 100_000) / 10).toString()}M+`;
}
export const openVerb = (l: Pick<Listing, 'downloadUrl'>) => (l.downloadUrl ? 'download' : 'open');
/** Public-facing download/open text, honoring the admin's Auto/Custom choice. */
export function downloadText(l: Listing) {
  if (l.downloadMode === 'custom') return l.downloads;
  if (!l.opens) return '';
  return `${fmtCount(l.opens)} ${openVerb(l)}${l.opens === 1 ? '' : 's'}`;
}
