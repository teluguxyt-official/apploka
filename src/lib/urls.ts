import { normalizeTelegram } from './telegram';

/**
 * Turns a link an admin pasted into an absolute URL, so a bare domain such as
 * "youtube.com/@apploka" still becomes a working link instead of failing validation.
 */
export function normalizeUrl(input: string): string {
  const t = (input ?? '').trim();
  if (!t) return '';
  if (/^(https?:|mailto:|tel:)/i.test(t)) return t.replace(/\/+$/, '');
  if (t.startsWith('//')) return `https:${t}`;
  // A domain-like value (has a dot, no spaces) → assume https.
  if (!/\s/.test(t) && /^[\w-]+(\.[\w-]+)+/.test(t)) return `https://${t.replace(/^\/+/, '')}`;
  return t;
}

const digits = (v: string) => v.replace(/\D/g, '');

export type SocialField = 'youtube' | 'instagram' | 'whatsapp' | 'telegram';

/**
 * Accepts the shortcuts admins actually type — "@handle" for YouTube/Instagram,
 * a raw phone number for WhatsApp, "t.me/channel" for Telegram — and returns the URL.
 */
export function normalizeSocial(field: SocialField, input: string): string {
  const t = (input ?? '').trim();
  if (!t) return '';
  if (field === 'telegram') return normalizeTelegram(t);
  if (field === 'youtube' && t.startsWith('@')) return `https://youtube.com/@${t.slice(1).replace(/\s+/g, '')}`;
  if (field === 'instagram' && t.startsWith('@')) return `https://instagram.com/${t.slice(1).replace(/\s+/g, '')}`;
  if (field === 'whatsapp' && !/wa\.me|whatsapp\.com/i.test(t)) {
    // A plain number (or +number) → a wa.me link. Channel links pass through below.
    const d = digits(t);
    if (d.length >= 7 && !/[\w-]+\.[a-z]{2,}/i.test(t)) return `https://wa.me/${d}`;
  }
  return normalizeUrl(t);
}

export const isEmail = (v: string) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
