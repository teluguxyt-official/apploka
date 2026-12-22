import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Download, Globe, PlayCircle, Star } from 'lucide-react';
import { useSeo } from '../lib/useSeo';
import ShareButton from '../components/ShareButton';
import { itemAuto, siteOrigin } from '../lib/seo';
import { toast } from 'sonner';
import { useSite, labelOf, typePath, Listing } from '../data/listings';
import ItemCard, { Action, badgeClass } from '../components/ItemCard';
import StarRating from '../components/StarRating';
import SmartImage, { Monogram } from '../components/SmartImage';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { downloadText, fmtCount } from '../lib/schema';
import { track } from '../lib/firebase';
import { cn } from '@/lib/utils';

function Gallery({ shots, title }: { shots: string[]; title: string }) {
  const [open, setOpen] = useState<number | null>(null);
  if (!shots.length) return null;
  return (
    <section className="mt-10">
      <h2 className="text-[11px] font-semibold uppercase tracking-[0.24em] text-foreground/40">Screenshots</h2>
      <div className="-mx-5 mt-4 flex snap-x gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:mx-0 md:px-0">
        {shots.map((s, i) => (
          <button key={s + i} onClick={() => setOpen(i)} className="shrink-0 snap-start overflow-hidden rounded-md border border-foreground/10 bg-muted">
            <SmartImage src={s} alt={`${title} screenshot ${i + 1}`} className="h-64 w-auto max-w-none object-cover transition-transform duration-500 hover:scale-[1.03] md:h-80" fallback={<Monogram text={title} className="h-64 w-40 md:h-80 md:w-60" />} />
          </button>
        ))}
      </div>
      <Dialog open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-w-4xl border-0 bg-transparent p-0 shadow-none">
          <DialogTitle className="sr-only">Screenshot</DialogTitle>
          {open !== null && <img src={shots[open]} alt="" className="max-h-[85vh] w-full rounded-md object-contain" />}
          {shots.length > 1 && <div className="flex justify-center gap-1.5">{shots.map((_, i) => <button key={i} aria-label={`Screenshot ${i + 1}`} onClick={() => setOpen(i)} className={cn('h-1.5 w-5', i === open ? 'bg-primary' : 'bg-foreground/25')} />)}</div>}
        </DialogContent>
      </Dialog>
    </section>
  );
}

function Recommended({ item, all }: { item: Listing; all: Listing[] }) {
  const score = (l: Listing) => (l.category === item.category ? 4 : 0) + (item.toolType && l.toolType === item.toolType ? 3 : 0) + (l.itemType === item.itemType ? 1 : 0) + (l.featured ? 1 : 0) + l.rating / 5;
  const recs = all.filter((l) => l.id !== item.id && l.status !== 'unavailable').sort((a, b) => score(b) - score(a)).slice(0, 6);
  if (!recs.length) return null;
  return (
    <section className="mt-16 border-t border-foreground/[0.08] pt-10">
      <p className="eyebrow">More like this</p>
      <h2 className="section-title">You might also like</h2>
      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">{recs.map((l) => <ItemCard key={l.id} item={l} />)}</div>
    </section>
  );
}

export default function ItemDetail() {
  const { id } = useParams();
  const { listings, loading, seo, settings } = useSite();
  const item = listings.find((l) => l.id === id);
  useSeo(`/item/${id}`, item ? itemAuto(item, siteOrigin(seo)) : loading ? null : { title: 'Not found', noindex: true });
  useEffect(() => { if (id) track('view', `/item/${id}`, id); }, [id]);

  if (loading) return <div className="mx-auto max-w-3xl px-5 py-14"><div className="aspect-[16/9] animate-pulse rounded-md bg-muted" /></div>;
  if (!item) return (
    <div className="mx-auto max-w-md px-5 py-24 text-center">
      <p className="text-xl font-semibold tracking-tight">This item isn't available</p>
      <p className="mt-2 text-sm text-muted-foreground">It may have been removed or unpublished.</p>
      <Link to="/" className="btn-red mt-8">Go home</Link>
    </div>
  );

  const label = labelOf(item);
  const live = item.status === 'released';
  const dl = downloadText(item);
  const dlUrl = item.downloadUrl || item.playUrl;
  const rows = [['Type', item.itemType], ['Category', item.toolType || item.category], ['Platform', item.platform], ['Version', item.version], ['Downloads', dl],
    ['Release date', item.releaseDate && new Date(item.releaseDate).toLocaleDateString(undefined, { dateStyle: 'medium' })]].filter(([, v]) => v);
  const hero = item.banner || item.image;

  return (
    <div className="mx-auto max-w-4xl px-5 py-8 md:px-8 md:py-12">
      <Link to={typePath[item.category] ?? '/'} className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-foreground/50 transition-colors hover:text-foreground">
        <ArrowLeft className="h-3.5 w-3.5" />Back to {item.category}
      </Link>
      {hero
        ? <SmartImage src={hero} alt={item.title} loading="eager" className="mt-6 aspect-[21/9] w-full rounded-md border border-foreground/10 object-cover" fallback={<Monogram text={item.title} className="mt-6 aspect-[21/9] w-full rounded-md border border-foreground/10" />} />
        : null}
      <div className={cn('flex flex-col gap-5 sm:flex-row sm:items-end', hero ? '-mt-10 px-4 sm:px-6' : 'mt-6')}>
        {item.icon ? <SmartImage src={item.icon} alt="" className="h-24 w-24 shrink-0 rounded-md border-2 border-background object-cover shadow-xl" />
          : hero ? <div className="h-4" /> : null}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] uppercase tracking-[0.16em]">
            <span className={cn('chip', badgeClass[label] ?? 'text-muted-foreground')}>{label}</span>
            {item.itemType && <span className="text-foreground/45">{item.itemType}</span>}
            {!live && <span className="text-foreground/45">{item.status === 'upcoming' ? 'Coming soon' : 'Unavailable'}</span>}
          </div>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight md:text-[44px] md:leading-[1.05]">{item.title}</h1>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-3 divide-x divide-foreground/[0.08] border-y border-foreground/[0.08] py-5">
        <div><p className="flex items-center justify-center gap-1.5 text-xl font-semibold md:text-2xl"><Star className="h-4 w-4 fill-amber-400 text-amber-400" />{item.ratingCount ? item.rating.toFixed(1) : '—'}</p><p className="mt-1 text-center text-[10px] uppercase tracking-[0.18em] text-foreground/40">{fmtCount(item.ratingCount)} {item.ratingCount === 1 ? 'rating' : 'ratings'}</p></div>
        <div><p className="text-center text-xl font-semibold md:text-2xl">{dl ? dl.split(' ')[0] : '—'}</p><p className="mt-1 text-center text-[10px] uppercase tracking-[0.18em] text-foreground/40">{dl ? dl.split(' ').slice(1).join(' ') || 'downloads' : 'downloads'}</p></div>
        <div><p className="text-center text-xl font-semibold md:text-2xl">{item.version ? `v${item.version}` : item.platform || '—'}</p><p className="mt-1 text-center text-[10px] uppercase tracking-[0.18em] text-foreground/40">{item.version ? 'version' : 'platform'}</p></div>
      </div>

      {live && (dlUrl || item.websiteUrl || item.howToUrl) && (
        <div className="mt-6 grid gap-2 sm:grid-cols-3">
          {dlUrl && <Action href={dlUrl} icon={Download} label="Download" primary onClick={() => { track('click', `/item/${item.id}`, item.id); toast.success(`Opening ${item.title} download`); }} />}
          {item.websiteUrl && <Action href={item.websiteUrl} icon={Globe} label="Website" primary={!dlUrl} onClick={() => track('website', `/item/${item.id}`, item.id)} />}
          {item.howToUrl && <Action href={item.howToUrl} icon={PlayCircle} label="How to Use" onClick={() => track('howto', `/item/${item.id}`, item.id)} />}
        </div>
      )}
      <div className="mt-4 flex justify-center sm:justify-start">
        <ShareButton itemId={item.id} path={`/item/${item.id}`} url={`${siteOrigin(seo)}/item/${item.id}`} image={item.icon || item.image}
          title={`${item.title} — ${settings.siteName}`} meta={[label, item.ratingCount ? `★ ${item.rating.toFixed(1)} (${item.ratingCount})` : '', item.platform, dl].filter(Boolean).join(' · ')}
          text={[`${item.title} (${label}${item.ratingCount ? ` · ★ ${item.rating.toFixed(1)}/5` : ''})`, item.description.slice(0, 160),
            [dlUrl && 'Download', item.websiteUrl && 'Website', item.howToUrl && 'How to Use'].filter(Boolean).join(' · ')].filter(Boolean).join('\n')} />
      </div>
      {live && dlUrl && <p className="mt-3 text-center text-xs text-foreground/40 sm:text-left">Opens the original source in a new tab. We don't host files.</p>}

      <p className="mt-8 whitespace-pre-line text-[15px] leading-relaxed text-foreground/70">{item.description}</p>
      <Gallery shots={item.screenshots} title={item.title} />
      {rows.length > 0 && (
        <dl className="mt-10 border-t border-foreground/[0.08]">
          {rows.map(([k, v]) => <div key={k} className="flex justify-between gap-6 border-b border-foreground/[0.08] px-1 py-3.5 text-sm"><dt className="text-foreground/45">{k}</dt><dd className="text-right font-medium">{v}</dd></div>)}
        </dl>
      )}
      <StarRating itemId={item.id} rating={item.rating} count={item.ratingCount} />
      {item.toolType === 'Prediction' && (
        <p className="mt-8 rounded-md border border-foreground/[0.08] border-l-2 border-l-primary bg-card p-4 text-xs leading-relaxed text-foreground/60">
          Prediction content is for information and entertainment only. It is not financial advice and results are not guaranteed. <Link to="/disclaimer" className="text-primary hover:underline">Read disclaimer</Link>
        </p>
      )}
      <Recommended item={item} all={listings} />
    </div>
  );
}
