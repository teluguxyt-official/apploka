import { useState } from 'react';
import { Check, Copy, PaperPlaneTilt, ShareNetwork } from '@/components/icons';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { track } from '../lib/firebase';

type Props = { url: string; title: string; text: string; image?: string; meta?: string; itemId: string; path: string };

const targets = (url: string, text: string) => [
  { name: 'Telegram', href: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}` },
  { name: 'WhatsApp', href: `https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}` },
  { name: 'X', href: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text.slice(0, 200))}` },
  { name: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}` },
];

/** Native share sheet on supported devices, with a copy-link / social fallback dialog. */
export default function ShareButton({ url, title, text, image, meta, itemId, path }: Props) {
  const [open, setOpen] = useState(false); const [copied, setCopied] = useState(false);
  const share = async () => {
    track('share', path, itemId);
    const mobile = window.matchMedia('(pointer: coarse)').matches;
    if (navigator.share && mobile) {
      try { await navigator.share({ title, text, url }); return; } catch (e) { if ((e as Error).name === 'AbortError') return; }
    }
    setOpen(true);
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); setCopied(true); toast.success('Link copied'); setTimeout(() => setCopied(false), 2000); }
    catch { toast.error('Copy failed — select the link and copy it manually'); }
  };
  return (
    <>
      <button onClick={share} className="btn-line btn-sm"><ShareNetwork className="h-3.5 w-3.5" />Share</button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md rounded-lg border border-foreground/10 bg-card">
          <DialogHeader><DialogTitle className="tracking-tight">Share</DialogTitle><DialogDescription>Send this page to friends.</DialogDescription></DialogHeader>
          <div className="flex gap-3 overflow-hidden rounded-md border border-foreground/[0.08] bg-background p-3">
            {image && <img src={image} alt="" className="h-16 w-16 shrink-0 rounded-sm object-cover" />}
            <div className="min-w-0"><p className="truncate font-medium">{title}</p>{meta && <p className="truncate text-xs text-foreground/45">{meta}</p>}
              <p className="line-clamp-2 text-xs text-foreground/45">{text}</p></div>
          </div>
          <div className="flex gap-2"><input readOnly value={url} onFocus={(e) => e.target.select()} className="input min-w-0 flex-1 text-xs" />
            <button onClick={copy} aria-label="Copy link" className="btn-line btn-sm shrink-0 !px-3">{copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}</button></div>
          <div className="grid grid-cols-2 gap-2">
            {targets(url, text).map((t) => (
              <a key={t.name} href={t.href} target="_blank" rel="noopener noreferrer" className="btn-line btn-sm"><PaperPlaneTilt className="h-3.5 w-3.5" />{t.name}</a>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
