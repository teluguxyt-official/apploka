import { useState } from 'react';
import { Check, Copy, Send, Share2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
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
      <Button variant="outline" onClick={share} className="h-11 rounded-full"><Share2 className="mr-2 h-4 w-4" />Share</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Share</DialogTitle><DialogDescription>Send this page to friends.</DialogDescription></DialogHeader>
          <div className="flex gap-3 overflow-hidden rounded-2xl border bg-muted/40 p-3">
            {image && <img src={image} alt="" className="h-16 w-16 shrink-0 rounded-xl object-cover" />}
            <div className="min-w-0"><p className="truncate font-medium">{title}</p>{meta && <p className="truncate text-xs text-muted-foreground">{meta}</p>}
              <p className="line-clamp-2 text-xs text-muted-foreground">{text}</p></div>
          </div>
          <div className="flex gap-2"><Input readOnly value={url} onFocus={(e) => e.target.select()} className="text-xs" />
            <Button onClick={copy} aria-label="Copy link">{copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}</Button></div>
          <div className="grid grid-cols-2 gap-2">
            {targets(url, text).map((t) => <Button key={t.name} asChild variant="outline"><a href={t.href} target="_blank" rel="noopener noreferrer"><Send className="mr-2 h-4 w-4" />{t.name}</a></Button>)}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
