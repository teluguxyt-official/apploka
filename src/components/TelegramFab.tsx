import { PaperPlaneTilt } from '@/components/icons';
import { useLocation } from 'react-router-dom';
import { useSite } from '../data/listings';
import { track } from '../lib/firebase';

const wrap = 'fixed right-4 z-40 md:right-8 bottom-[calc(9.5rem+env(safe-area-inset-bottom))] md:bottom-24';
const face = 'relative flex h-12 w-12 items-center justify-center rounded-full text-primary-foreground transition-all duration-300 ease-[cubic-bezier(0.22,0.9,0.24,1)] bg-[linear-gradient(160deg,hsl(355_84%_56%),hsl(355_84%_42%))] shadow-[0_14px_32px_-12px_hsl(var(--primary)/0.85),inset_0_1px_0_rgb(255_255_255/0.28)]';
const pill = 'pointer-events-none hidden translate-x-1 rounded-full border border-foreground/10 bg-background/95 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-foreground/80 opacity-0 backdrop-blur transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 md:block';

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
        <PaperPlaneTilt weight="fill" className="h-[21px] w-[21px]" aria-hidden />
      </span>
    </a>
  );
}
