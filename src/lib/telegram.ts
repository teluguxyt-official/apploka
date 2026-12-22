/**
 * Telegram brand logo (icon-icons.com, 512px PNG). The floating button draws a minimal
 * paper-plane glyph in the site's primary colour instead, so this stays available if the
 * raster logo is ever wanted back.
 */
export const TELEGRAM_LOGO = 'https://images.icon-icons.com/3685/PNG/512/telegram_logo_icon_229299.png';

/**
 * Accepts anything an admin is likely to paste — "@channel", "t.me/channel",
 * "telegram.me/channel", "www.t.me/channel/+invite" or a full URL — and returns the
 * channel URL, so the settings field can hold a plain @handle too.
 */
export function normalizeTelegram(input: string): string {
  const t = input.trim();
  if (!t) return '';
  if (/^https?:\/\//i.test(t)) return t.replace(/\/+$/, '');
  const handle = t
    .replace(/^@/, '')
    .replace(/^(?:www\.)?(?:t|telegram)\.me\//i, '')
    .replace(/^\/+/, '')
    .replace(/\s+/g, '')
    .trim();
  return handle ? `https://t.me/${handle}` : '';
}
