/**
 * Site search: a small, dependency-free fuzzy matcher.
 *
 * Everything is matched locally against the already-loaded content index, so a
 * query never leaves the browser. Ranking favours exact title hits, then title
 * prefixes, then body matches; common spelling variants ("colour" → "color")
 * and one-letter typos are tolerated.
 */

export type SearchDoc = {
  key: string;
  title: string;
  subtitle?: string;
  body: string;
  image?: string;
  type: string;
  to: string;
};

export type SearchHit = SearchDoc & { score: number; titleParts: TextPart[]; subtitleParts: TextPart[] };
export type TextPart = { text: string; hit: boolean };

const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    // Spelling variants that show up in everyday queries.
    .replace(/colour/g, 'color')
    .replace(/centre/g, 'center')
    .replace(/favourite/g, 'favorite')
    .replace(/programme/g, 'program');

export const tokens = (q: string) => fold(q).split(/[^a-z0-9+]+/).filter(Boolean);

/** Optimal-string-alignment distance, capped at 2 — enough to catch a typo. */
function distance(a: string, b: string, max = 2): number {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let left = i;
    let diag = i - 1;
    for (let j = 1; j <= b.length; j++) {
      const up = prev[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      const v = Math.min(up + 1, left + 1, diag + cost);
      prev[j - 1] = left;
      left = v;
      diag = up;
    }
    prev[b.length] = left;
    if (Math.min(...prev) > max) return max + 1;
  }
  return prev[b.length];
}

/** How well one query token matches a haystack. 0 means no match. */
function tokenScore(token: string, hay: string, title: string): number {
  if (hay.includes(token)) {
    if (title.startsWith(token)) return 10;
    if (new RegExp(`(^|[^a-z0-9])${escapeRe(token)}`).test(title)) return 8;
    if (title.includes(token)) return 6;
    return 3;
  }
  if (token.length < 3) return 0;
  // Typo tolerance against whole words, and loose subsequence for long tokens.
  const allowance = token.length >= 6 ? 2 : 1;
  for (const word of hay.split(/[^a-z0-9+]+/)) {
    if (!word) continue;
    if (Math.abs(word.length - token.length) <= allowance && distance(token, word, allowance) <= allowance) {
      return title.includes(word) ? 4 : 1.5;
    }
    if (token.length >= 5 && word.startsWith(token.slice(0, -1))) return 2;
  }
  if (token.length >= 6 && isSubsequence(token, hay)) return 0.6;
  return 0;
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const isSubsequence = (needle: string, hay: string) => {
  let i = 0;
  for (const ch of hay) {
    if (ch === needle[i]) i++;
    if (i === needle.length) return true;
  }
  return false;
};

/** Split a string into highlighted / plain runs for a set of query tokens. */
export function highlight(text: string, q: string): TextPart[] {
  const terms = tokens(q).filter((t) => t.length > 1);
  if (!text) return [];
  if (!terms.length) return [{ text, hit: false }];
  const lower = fold(text);
  const mask = new Array(text.length).fill(false);
  for (const t of terms) {
    let from = 0;
    while (from <= lower.length) {
      const at = lower.indexOf(t, from);
      if (at === -1) break;
      for (let i = at; i < at + t.length && i < mask.length; i++) mask[i] = true;
      from = at + t.length;
    }
  }
  const parts: TextPart[] = [];
  let start = 0;
  for (let i = 1; i <= text.length; i++) {
    if (i === text.length || mask[i] !== mask[start]) {
      parts.push({ text: text.slice(start, i), hit: mask[start] });
      start = i;
    }
  }
  return parts;
}

export function search(docs: SearchDoc[], query: string, limit = 40): SearchHit[] {
  const terms = tokens(query);
  if (!terms.length) return [];
  const hits: SearchHit[] = [];
  for (const doc of docs) {
    const title = fold(doc.title);
    const sub = fold(doc.subtitle ?? '');
    const hay = `${title} ${sub} ${fold(doc.body)} ${fold(doc.type)}`;
    let total = 0;
    let matched = 0;
    for (const term of terms) {
      const s = tokenScore(term, hay, title);
      if (s <= 0) continue;
      matched++;
      total += s + (sub.includes(term) ? 1.5 : 0);
    }
    if (!matched) continue;
    // Every term must hit somewhere; partial matches rank below full ones.
    const coverage = matched / terms.length;
    if (coverage < 0.5) continue;
    const score = total * coverage + (title.includes(terms[0]) ? 4 : 0);
    hits.push({
      ...doc,
      score,
      titleParts: highlight(doc.title, query),
      subtitleParts: highlight(doc.subtitle ?? '', query),
    });
  }
  return hits.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title)).slice(0, limit);
}
