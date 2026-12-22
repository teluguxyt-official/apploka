import { Send } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useSite } from '../data/listings';
import { track } from '../lib/firebase';

const wrap = 'fixed right-4 z-40 md:right-6 bottom-[calc(5rem+env(safe-area-inset-bottom))] md:bottom-8';
const face = 'cut relative flex h-12 w-12 items-center justify-center text-primary-foreground transition-transform duration-200 bg-[linear-gradient(180deg,hsl(355_84%_54%),hsl(355_84%_42%))] shadow-[0_12px_30px_-12px_hsl(var(--primary)/0.8),inset_0_1px_0_hsl(0_0%_100%/0.22)]';
const pill = 'pointer-events-none hidden translate-x-1 border border-foreground/10 bg-background px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-foreground/80 opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 md:block';

/**
 * Floating Telegram channel button. It opens the channel link saved in settings and
 * stays hidden from visitors until one is set.
 */
export default function TelegramFab() {
  const { settings } = useSite();
  const { pathname } = useLocation();
  const link = settings.telegram;
  // The home hero already shows the channel links, so the button stays off there.
  if (!link || pathname === '/') return null;

  return (
    <a href={link} target="_blank" rel="noreferrer noopener" aria-label="Join our Telegram channel" title="Join our Telegram channel"
      onClick={() => track('click', '/telegram')} className={`group flex items-center gap-2.5 ${wrap}`}>
      <span className={pill}>Join our Telegram</span>
      <span className={`${face} group-hover:-translate-y-0.5 group-active:translate-y-0`}>
        <Send className="h-5 w-5" strokeWidth={2} aria-hidden />
      </span>
    </a>
  );
}
