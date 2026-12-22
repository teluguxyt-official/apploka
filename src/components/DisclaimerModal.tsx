import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldWarning } from '@/components/icons';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useSite } from '../data/listings';

const KEY = 'txy-disclaimer-accepted-v1';
export const openDisclaimer = () => window.dispatchEvent(new Event('txy-open-disclaimer'));

const points = [
  'Some content is intended for users aged 18+ where applicable.',
  'Prediction and investment-related information is for informational and entertainment purposes only. It is not financial advice.',
  'No prediction, return or result is guaranteed. Understand the risks before making any financial decision.',
  'You are responsible for your own decisions, including any downloads from third-party sites.',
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
      <DialogContent className="max-w-[calc(100vw-2rem)] rounded-lg border border-foreground/10 bg-card p-6 shadow-2xl sm:max-w-md [&>button]:hidden" onPointerDownOutside={(e) => e.preventDefault()}>
        <DialogHeader className="items-start space-y-2 text-left">
          <div className="mb-1 flex h-11 w-11 items-center justify-center rounded-md border border-primary/30 bg-primary/10"><ShieldWarning className="h-5 w-5 text-primary" /></div>
          <DialogTitle className="text-xl tracking-tight">Before you continue</DialogTitle>
          <DialogDescription>{settings.disclaimerText || `Please read and accept this notice to use ${settings.siteName}.`}</DialogDescription>
        </DialogHeader>
        <ul className="flex flex-col gap-3 border-y border-foreground/[0.08] py-5 text-sm leading-relaxed text-foreground/65">
          {points.map((p) => <li key={p} className="flex gap-3"><span className="mt-2 h-px w-2.5 shrink-0 bg-primary" />{p}</li>)}
        </ul>
        <p className="text-xs text-foreground/45">Read the full <Link to="/disclaimer" onClick={accept} className="text-primary underline-offset-2 hover:underline">disclaimer</Link>.</p>
        <div className="mt-1 flex flex-col-reverse gap-2 sm:flex-row">
          <button onClick={exit} className="btn-line flex-1">Go back</button>
          <button onClick={accept} className="btn-red flex-1">I understand, continue</button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
