/**
 * Admin-only read cache.
 *
 * Every admin screen is a live Firestore subscription, so the first paint used
 * to be a skeleton until the network answered. The last snapshot of each
 * collection is kept in localStorage and shown immediately, then replaced by
 * the live snapshot a moment later. Nothing here is ever read by the public
 * site, and the cache is wiped when an admin signs out.
 */

const PREFIX = 'apploka:admin-cache:v1:';
const MAX_AGE = 24 * 60 * 60 * 1000;

type Entry<T> = { at: number; rows: T[] };

export function readCache<T>(name: string): T[] | null {
  try {
    const raw = localStorage.getItem(PREFIX + name);
    if (!raw) return null;
    const entry = JSON.parse(raw) as Entry<T>;
    if (!entry || !Array.isArray(entry.rows) || Date.now() - entry.at > MAX_AGE) return null;
    return entry.rows;
  } catch {
    return null;
  }
}

export function writeCache<T>(name: string, rows: T[]): void {
  try {
    localStorage.setItem(PREFIX + name, JSON.stringify({ at: Date.now(), rows } satisfies Entry<T>));
  } catch {
    // A full or unavailable storage is not an error — the screen just waits for Firestore.
  }
}

export function clearCache(): void {
  try {
    for (const key of Object.keys(localStorage)) if (key.startsWith(PREFIX)) localStorage.removeItem(key);
  } catch {
    /* storage unavailable */
  }
}
