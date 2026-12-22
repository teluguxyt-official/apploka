/**
 * Every ad tag the site loads, in one place. The public site injects them from
 * here and the admin panel reads the same list to report which ones are alive —
 * no second copy of the URLs to drift out of sync.
 *
 * Nothing in this file runs on its own: the tags are only injected by
 * `src/components/AdBanner.tsx` / `AdTags.tsx`, which the admin area never mounts.
 */

export type ScriptAd = {
  id: string;
  label: string;
  kind: 'script';
  network: string;
  src: string;
  note: string;
};

export type BannerAd = {
  id: string;
  label: string;
  kind: 'banner';
  network: string;
  src: string;
  key: string;
  width: number;
  height: number;
  note: string;
};

export type AdTag = ScriptAd | BannerAd;

export const AD_TAGS: AdTag[] = [
  {
    id: 'bicea-pop',
    label: 'Pop-under',
    kind: 'script',
    network: 'Bicea',
    src: 'https://bicea.org/14/470d88d27f6cdf9614f0b57ace1f96a8',
    note: 'Opens a new tab once per visitor session.',
  },
  {
    id: 'afders-direct',
    label: 'Direct link',
    kind: 'script',
    network: 'Afdres',
    src: 'https://afders.org/1/8791e4e1cf61d58d5ac1a9a4776639dc',
    note: 'Direct-link offer script.',
  },
  {
    id: 'auctionr-direct',
    label: 'Direct link',
    kind: 'script',
    network: 'Auctionr',
    src: 'https://auctionr.org/4/fb66ccc7586b5e4000fc4a5628a61452',
    note: 'Second direct-link offer script.',
  },
  {
    id: 'bicea-banner',
    label: 'Banner 320×50',
    kind: 'banner',
    network: 'Bicea',
    src: 'https://bicea.org/22/290bfc56fdb102507f5f3fca7d327a41',
    key: '290bfc56fdb102507f5f3fca7d327a41',
    width: 320,
    height: 50,
    note: 'atOptions iframe slot, shown above the footer.',
  },
  {
    id: 'monetag',
    label: 'Monetag in-page push',
    kind: 'script',
    network: 'Monetag',
    src: 'https://quge5.com/88/tag.min.js',
    note: 'Zone 289313. Kept from the previous setup.',
  },
];

/** Hostnames the CSP has to allow for these tags to load at all. */
export const AD_HOSTS = ['https://bicea.org', 'https://afders.org', 'https://auctionr.org', 'https://quge5.com'];

/* ------------------------------------------------------------------ *
 * Health reported by the public page, read by the admin panel.
 * ------------------------------------------------------------------ */

export type AdStatus = 'loaded' | 'failed' | 'pending';
export type AdHealth = { at: number; results: Record<string, AdStatus> };

const HEALTH_KEY = 'apploka:ad-health:v1';

export function readAdHealth(): AdHealth | null {
  try {
    const raw = localStorage.getItem(HEALTH_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AdHealth;
    return parsed && typeof parsed === 'object' && parsed.results ? parsed : null;
  } catch {
    return null;
  }
}

/** Called from the public page when a tag's script finishes (or fails). */
export function recordAdHealth(id: string, status: AdStatus): void {
  try {
    const current = readAdHealth() ?? { at: 0, results: {} };
    localStorage.setItem(HEALTH_KEY, JSON.stringify({ at: Date.now(), results: { ...current.results, [id]: status } } satisfies AdHealth));
  } catch {
    /* storage unavailable — the admin panel just shows "not measured" */
  }
}

export type Probe = { state: 'reachable' | 'timeout' | 'blocked'; ms: number };

/**
 * A manual reachability check for the admin panel. It asks the browser to fetch
 * the script URL without executing it and without CORS (an opaque reply still
 * proves the host answered), so the panel can tell "blocked by the network or an
 * extension" from "the tag's host is down".
 */
export async function probeAd(src: string, timeoutMs = 8000): Promise<Probe> {
  const started = performance.now();
  const ctrl = new AbortController();
  const timer = window.setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    await fetch(src, { mode: 'no-cors', cache: 'no-store', signal: ctrl.signal });
    return { state: 'reachable', ms: Math.round(performance.now() - started) };
  } catch {
    return { state: ctrl.signal.aborted ? 'timeout' : 'blocked', ms: Math.round(performance.now() - started) };
  } finally {
    window.clearTimeout(timer);
  }
}
