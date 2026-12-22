/**
 * Link safety: only http(s) URLs (or site-relative paths) are ever rendered as
 * clickable links. Anything else — `javascript:`, `data:`, `vbscript:`, a
 * malformed string — is rejected before it reaches the DOM.
 */
export function safeHref(raw: string | null | undefined): string | null {
  const value = (raw ?? '').trim();
  if (!value) return null;
  if (value.startsWith('/') && !value.startsWith('//')) return value;
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    return url.toString();
  } catch {
    return null;
  }
}

/** Hostname shown to the reader so they can see where a link actually goes. */
export function hostOf(raw: string | null | undefined): string {
  const href = safeHref(raw);
  if (!href) return '';
  try {
    return new URL(href, 'https://apploka.vercel.app').hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}
