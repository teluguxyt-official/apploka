import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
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
      <DialogContent className="max-w-[calc(100vw-2rem)] rounded-3xl p-6 sm:max-w-md [&>button]:hidden" onPointerDownOutside={(e) => e.preventDefault()}>
        <DialogHeader className="items-center text-center sm:items-start sm:text-left">
          <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/15"><ShieldAlert className="h-6 w-6 text-amber-600 dark:text-amber-400" /></div>
          <DialogTitle className="text-xl">Before you continue</DialogTitle>
          <DialogDescription>{settings.disclaimerText || `Please read and accept this notice to use ${settings.siteName}.`}</DialogDescription>
        </DialogHeader>
        <ul className="flex flex-col gap-3 text-sm text-muted-foreground">
          {points.map((p) => <li key={p} className="flex gap-2.5"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />{p}</li>)}
        </ul>
        <p className="text-xs text-muted-foreground">Read the full <Link to="/disclaimer" onClick={accept} className="text-primary underline-offset-2 hover:underline">disclaimer</Link>.</p>
        <div className="mt-2 flex flex-col-reverse gap-2 sm:flex-row">
          <button onClick={exit} className="h-11 flex-1 rounded-full border font-medium hover:bg-muted">Go back</button>
          <button onClick={accept} className="btn-red h-11 flex-1 rounded-full font-medium">I understand, continue</button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
