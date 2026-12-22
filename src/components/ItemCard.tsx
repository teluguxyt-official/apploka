import { Calendar, Download, ExternalLink, PlayCircle, Star } from 'lucide-react';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { Listing, labelOf } from '../data/listings';
import { downloadText } from '../lib/schema';
import { track } from '../lib/firebase';
import { cn } from '@/lib/utils';

export const badgeClass: Record<string, string> = {
  Apps: 'bg-primary/10 text-primary',
  Games: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
  Prediction: 'bg-purple-500/15 text-purple-600 dark:text-purple-400',
  Utility: 'bg-blue-500/15 text-blue-600 dark:text-blue-400',
  Products: 'bg-blue-500/15 text-blue-600 dark:text-blue-400',
  Blog: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
};

const open = (url: string) => window.open(url, '_blank', 'noopener,noreferrer');

export function Action({ href, icon: Icon, label, primary, onClick }: { href: string; icon: typeof Download; label: string; primary?: boolean; onClick?: () => void }) {
  return (
    <button onClick={() => { onClick?.(); open(href); }}
      className={cn('flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-full px-3 text-sm font-medium transition-all active:scale-[0.97]',
        primary ? 'bg-primary text-primary-foreground hover:opacity-90' : 'bg-muted text-foreground hover:bg-muted/70')}>
      <Icon className="h-4 w-4" />{label}
    </button>
  );
}

export default function ItemCard({ item }: { item: Listing }) {
  const label = labelOf(item);
  const upcoming = item.status === 'upcoming';
  const unavailable = item.status === 'unavailable';
  const hasActions = !upcoming && !unavailable && (item.downloadUrl || item.playUrl || item.howToUrl || item.websiteUrl);

  return (
    <div className="lift group flex h-full flex-col overflow-hidden rounded-3xl border bg-card shadow-sm">
      <Link to={`/item/${item.id}`} className="relative block aspect-[16/10] overflow-hidden bg-muted">
        {item.image
          ? <img src={item.image} alt={item.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
          : <div className="flex h-full items-center justify-center text-3xl font-semibold text-muted-foreground">{item.title.charAt(0)}</div>}
        {(upcoming || unavailable) && (
          <span className="absolute right-3 top-3 rounded-full bg-background/90 px-2.5 py-1 text-xs font-medium backdrop-blur">
            {upcoming ? 'Coming soon' : 'Unavailable'}
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <div className="flex items-center gap-2 text-xs">
          {item.icon && <img src={item.icon} alt="" className="h-6 w-6 rounded-md object-cover" />}
          <span className={cn('rounded-full px-2.5 py-0.5 font-medium', badgeClass[label] ?? 'bg-muted text-muted-foreground')}>{label}</span>
          <span className="text-muted-foreground">{[item.itemType || item.platform, item.version && `v${item.version}`].filter(Boolean).join(' · ')}</span>
        </div>
        <Link to={`/item/${item.id}`} className="text-base font-semibold leading-snug hover:text-primary">{item.title}</Link>
        <p className="line-clamp-2 text-sm text-muted-foreground">{item.description}</p>
        <div className="mt-auto flex items-center justify-between pt-2 text-xs text-muted-foreground">
          {item.rating > 0 ? <span className="flex items-center gap-1"><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />{item.rating.toFixed(1)}<span className="opacity-70">({item.ratingCount})</span></span> : <span />}
          {upcoming && item.releaseDate
            ? <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" />{new Date(item.releaseDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
            : downloadText(item) && <span className="flex items-center gap-1"><Download className="h-3.5 w-3.5" />{downloadText(item)}</span>}
        </div>
        {hasActions && (
          <div className="mt-2 flex flex-wrap gap-2">
            {(item.downloadUrl || item.playUrl) && <Action href={item.downloadUrl || item.playUrl} icon={Download} label="Download" primary onClick={() => { track('click', `/item/${item.id}`, item.id); toast.success(`Opening ${item.title} download`); }} />}
            {item.websiteUrl && <Action href={item.websiteUrl} icon={ExternalLink} label="Website" primary={!item.downloadUrl && !item.playUrl} onClick={() => track('website', `/item/${item.id}`, item.id)} />}
            {item.howToUrl && <Action href={item.howToUrl} icon={PlayCircle} label="How to Use" onClick={() => track('howto', `/item/${item.id}`, item.id)} />}
          </div>
        )}
      </div>
    </div>
  );
}

export function ItemCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-3xl border bg-card">
      <div className="aspect-[16/10] animate-pulse bg-muted" />
      <div className="space-y-3 p-5">
        <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
        <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
        <div className="h-3 w-full animate-pulse rounded bg-muted" />
      </div>
    </div>
  );
}
