import { Send } from 'lucide-react';
import { useSite } from '../data/listings';
import { track } from '../lib/firebase';

const wrap = 'fixed right-4 z-40 flex items-center gap-2.5 md:right-6 bottom-[calc(8.5rem+env(safe-area-inset-bottom))] md:bottom-20';
/* Site palette: the primary token, the same fill the site uses for its own pill buttons. */
const face = 'relative flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[0_12px_30px_-10px_hsl(var(--primary)/0.7)] ring-1 ring-black/5 transition-transform duration-200';
const pill = 'pointer-events-none hidden translate-x-1 rounded-full border border-border/70 bg-background/95 px-3 py-1.5 text-xs font-medium opacity-0 shadow-lg backdrop-blur transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 md:block';
const glyph = <Send className="h-6 w-6" strokeWidth={2} aria-hidden />;

/**
 * Floating Telegram channel button. It opens the channel link saved in settings, and
 * stays hidden from visitors until one is set — no admin-only preview is rendered
 * here, so nothing on the public site points at the private area.
 *
 * The icon is the minimal paper-plane glyph drawn in the site's primary colour, so it
 * matches the theme instead of fighting it with a third-party logo.
 */
export default function TelegramFab() {
  const { settings } = useSite();
  const link = settings.telegram;
  if (!link) return null;

  return (
    <a href={link} target="_blank" rel="noreferrer noopener" aria-label="Join our Telegram channel" title="Join our Telegram channel"
      onClick={() => track('click', '/telegram')} className={`group ${wrap}`}>
      <span className={pill}>Join our Telegram</span>
      <span className="relative flex h-14 w-14 shrink-0 items-center justify-center">
        {/* Slow pulse in the site colour, disabled for users who ask for reduced motion. */}
        <span aria-hidden className="absolute inset-0 rounded-full bg-primary opacity-40 motion-safe:animate-ping motion-reduce:hidden [animation-duration:2.6s]" />
        <span className={`${face} group-hover:-translate-y-0.5 group-hover:scale-105 group-active:scale-95`}>{glyph}</span>
      </span>
    </a>
  );
}