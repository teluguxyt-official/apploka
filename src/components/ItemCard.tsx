import type { Icon } from '@phosphor-icons/react';
import { ArrowSquareOut, CalendarBlank, DownloadSimple, PlayCircle, Star } from '@/components/icons';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { Listing, labelOf } from '../data/listings';
import { downloadText } from '../lib/schema';
import { track } from '../lib/firebase';
import { cn } from '@/lib/utils';
import SmartImage, { Monogram } from './SmartImage';

/** Category accent colours — text only, used with the `.chip` style. */
export const badgeClass: Record<string, string> = {
  Apps: 'text-primary',
  Games: 'text-amber-500',
  Prediction: 'text-violet-400',
  Utility: 'text-sky-500',
  Products: 'text-sky-500',
  Blog: 'text-emerald-500',
};

const open = (url: string) => window.open(url, '_blank', 'noopener,noreferrer');

export function Action({ href, icon: Icon, label, primary, onClick }: {
  href: string;
  icon: Icon;
  label: string;
  primary?: boolean;
  onClick?: () => void;
}) {
  return (
    <button onClick={() => { onClick?.(); open(href); }} className={cn(primary ? 'btn-red' : 'btn-line', 'min-w-0')}>
      <Icon weight="fill" className="h-3.5 w-3.5 shrink-0" />{label}
    </button>
  );
}

const iconBtn = 'flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-foreground/10 bg-background/60 text-foreground/65 transition-all duration-300 hover:border-primary/60 hover:text-primary';

export default function ItemCard({ item }: { item: Listing }) {
  const label = labelOf(item);
  const upcoming = item.status === 'upcoming';
  const unavailable = item.status === 'unavailable';
  const hasActions = !upcoming && !unavailable && (item.downloadUrl || item.playUrl || item.howToUrl || item.websiteUrl);
  const primaryHref = item.downloadUrl || item.playUrl;

  return (
    <article className="lift card group flex h-full flex-col overflow-hidden rounded-2xl">
      <Link to={`/item/${item.id}`} className="relative block aspect-[16/10] overflow-hidden bg-muted">
        <SmartImage
          src={item.image}
          alt={item.title}
          className="h-full w-full object-cover group-hover:scale-[1.05]"
          fallback={<Monogram text={item.title} className="h-full w-full" />}
        />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/5 to-transparent" />
        {(upcoming || unavailable) && (
          <span className="absolute left-3 top-3 rounded-full bg-background/85 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-foreground/90 backdrop-blur">
            {upcoming ? 'Coming soon' : 'Unavailable'}
          </span>
        )}
        {!upcoming && !unavailable && hasActions && (
          <span className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-background/85 text-foreground opacity-0 shadow-lg backdrop-blur transition-all duration-300 group-hover:opacity-100">
            <ArrowSquareOut className="h-4 w-4" />
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-5">
        <div className="flex items-center gap-2.5 text-[11px] text-muted-foreground">
          {item.icon
            ? <SmartImage src={item.icon} alt="" className="h-5 w-5 rounded-md object-cover ring-1 ring-foreground/10" />
            : null}
          <span className={cn('chip', badgeClass[label] ?? 'text-muted-foreground')}>{label}</span>
          <span className="truncate uppercase tracking-[0.12em]">
            {[item.itemType || item.platform, item.version && `v${item.version}`].filter(Boolean).join(' · ')}
          </span>
        </div>
        <Link to={`/item/${item.id}`} className="line-clamp-2 text-[16px] font-semibold leading-snug tracking-tight transition-colors group-hover:text-primary">{item.title}</Link>
        <p className="line-clamp-2 text-[13px] leading-relaxed text-muted-foreground">{item.description}</p>

        <div className="mt-auto flex items-center justify-between pt-3 text-[11px] text-muted-foreground">
          {item.rating > 0
            ? <span className="flex items-center gap-1"><Star weight="fill" className="h-3.5 w-3.5 text-amber-400" />{item.rating.toFixed(1)}<span className="opacity-60">({item.ratingCount})</span></span>
            : <span />}
          {upcoming && item.releaseDate
            ? <span className="flex items-center gap-1"><CalendarBlank className="h-3.5 w-3.5" />{new Date(item.releaseDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
            : downloadText(item) && <span className="flex items-center gap-1"><DownloadSimple className="h-3.5 w-3.5" />{downloadText(item)}</span>}
        </div>

        {hasActions && (
          <div className="mt-3 flex gap-2">
            {primaryHref && (
              <button
                onClick={() => { track('click', `/item/${item.id}`, item.id); toast.success(`Opening ${item.title} download`); open(primaryHref); }}
                className="btn-red btn-sm min-w-0 flex-1"
              >
                <DownloadSimple weight="fill" className="h-3.5 w-3.5 shrink-0" />Download
              </button>
            )}
            {item.websiteUrl && (
              <a href={item.websiteUrl} target="_blank" rel="noopener noreferrer" aria-label={`${item.title} website`} title="Website"
                onClick={() => track('website', `/item/${item.id}`, item.id)} className={iconBtn}>
                <ArrowSquareOut className="h-4 w-4" />
              </a>
            )}
            {item.howToUrl && (
              <a href={item.howToUrl} target="_blank" rel="noopener noreferrer" aria-label={`How to use ${item.title}`} title="How to use"
                onClick={() => track('howto', `/item/${item.id}`, item.id)} className={iconBtn}>
                <PlayCircle weight="fill" className="h-4 w-4" />
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

export function ItemCardSkeleton() {
  return (
    <div className="card overflow-hidden rounded-2xl">
      <div className="aspect-[16/10] animate-pulse bg-muted" />
      <div className="space-y-3 p-5">
        <div className="h-3 w-1/3 animate-pulse rounded-full bg-muted" />
        <div className="h-4 w-2/3 animate-pulse rounded-full bg-muted" />
        <div className="h-3 w-full animate-pulse rounded-full bg-muted" />
      </div>
    </div>
  );
}
