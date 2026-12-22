import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { useSite } from '../data/listings';

const KEY = 'txy-disclaimer-accepted-v1';
export const openDisclaimer = () => window.dispatchEvent(new Event('txy-open-disclaimer'));

const points = [
  ['Information, not advice', 'Listings and articles are published for information only. Nothing here is a recommendation to install, buy or invest, and prediction-related content is not financial advice.'],
  ['We do not host files', 'Download and open buttons lead to third-party sources. We do not publish or operate the apps and games listed — check the source and use your own judgement.'],
  ['You decide', 'Any install, download, purchase or decision you make is your own, and you take it at your own discretion.'],
];

export default function DisclaimerModal() {
  const { settings, loading } = useSite();
  const [open, setOpen] = useState(false);

  useEffect(() => { if (!loading && settings.disclaimerNotice && !localStorage.getItem(KEY)) setOpen(true); }, [loading, settings.disclaimerNotice]);
  useEffect(() => {
    const on = () => setOpen(true);
    window.addEventListener('txy-open-disclaimer', on);
    return () => window.removeEventListener('txy-open-disclaimer', on);
  }, []);

  const accept = () => { localStorage.setItem(KEY, new Date().toISOString()); setOpen(false); };
  const exit = () => {
    if (localStorage.getItem(KEY)) return setOpen(false);
    if (window.history.length > 1) window.history.back();
    else window.location.href = settings.youtube || 'https://www.youtube.com';
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) exit(); }}>
      <DialogContent
        className="max-w-[calc(100vw-1.5rem)] gap-0 overflow-hidden rounded-2xl border border-foreground/10 bg-card p-0 shadow-[0_40px_90px_-30px_rgb(0_0_0/0.7)] sm:max-w-lg [&>button]:hidden"
        onPointerDownOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
      >
        <div aria-hidden className="h-1 w-full bg-gradient-to-r from-primary via-primary/70 to-transparent" />
        <div className="p-6 sm:p-7">
          <DialogTitle className="text-[11px] font-semibold uppercase tracking-[0.24em] text-primary">Safety notice</DialogTitle>
          <DialogDescription asChild>
            <p className="mt-2 text-[22px] font-semibold leading-tight tracking-tight text-foreground">
              Please read this before you continue
            </p>
          </DialogDescription>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            {settings.disclaimerText || `${settings.siteName} shares information about apps, games and products so you can decide for yourself. A few things to know first:`}
          </p>

          <ol className="mt-5 flex flex-col">
            {points.map(([title, body], i) => (
              <li key={title} className="flex gap-4 border-t border-foreground/[0.08] py-3.5 first:border-t-0 first:pt-0">
                <span className="mt-0.5 font-mono text-[11px] leading-5 text-primary">{String(i + 1).padStart(2, '0')}</span>
                <span className="min-w-0">
                  <span className="block text-sm font-medium tracking-tight text-foreground">{title}</span>
                  <span className="mt-0.5 block text-[13px] leading-relaxed text-muted-foreground">{body}</span>
                </span>
              </li>
            ))}
          </ol>

          <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row">
            <button onClick={exit} className="btn-line flex-1">Go back</button>
            <button onClick={accept} className="btn-red flex-1">I understand</button>
          </div>
          <p className="mt-4 text-center text-xs text-muted-foreground sm:text-left">
            By continuing you accept our <Link to="/terms" onClick={accept} className="font-medium text-primary hover:underline">Terms</Link>,{' '}
            <Link to="/disclaimer" onClick={accept} className="font-medium text-primary hover:underline">Disclaimer</Link> and{' '}
            <Link to="/privacy" onClick={accept} className="font-medium text-primary hover:underline">Privacy Policy</Link>.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
