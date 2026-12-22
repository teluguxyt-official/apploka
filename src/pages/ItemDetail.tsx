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
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { downloadText, fmtCount } from '../lib/schema';
import { track } from '../lib/firebase';
import { cn } from '@/lib/utils';

function Gallery({ shots, title }: { shots: string[]; title: string }) {
  const [open, setOpen] = useState<number | null>(null);
  if (!shots.length) return null;
  return (
    <section className="mt-8">
      <h2 className="mb-3 text-lg font-semibold">Screenshots</h2>
      <div className="-mx-5 flex snap-x gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:mx-0 md:px-0">
        {shots.map((s, i) => (
          <button key={s + i} onClick={() => setOpen(i)} className="shrink-0 snap-start overflow-hidden rounded-2xl border bg-muted">
            <img src={s} alt={`${title} screenshot ${i + 1}`} loading="lazy" className="h-64 w-auto max-w-none object-cover transition-transform hover:scale-[1.02] md:h-80" />
          </button>
        ))}
      </div>
      <Dialog open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-w-4xl border-0 bg-transparent p-0 shadow-none">
          <DialogTitle className="sr-only">Screenshot</DialogTitle>
          {open !== null && <img src={shots[open]} alt="" className="max-h-[85vh] w-full rounded-2xl object-contain" />}
          {shots.length > 1 && <div className="flex justify-center gap-1.5">{shots.map((_, i) => <button key={i} aria-label={`Screenshot ${i + 1}`} onClick={() => setOpen(i)} className={cn('h-2 w-2 rounded-full', i === open ? 'bg-white' : 'bg-white/40')} />)}</div>}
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
    <section className="mt-14">
      <h2 className="mb-4 text-xl font-semibold tracking-tight">You might also like</h2>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">{recs.map((l) => <ItemCard key={l.id} item={l} />)}</div>
    </section>
  );
}

export default function ItemDetail() {
  const { id } = useParams();
  const { listings, loading, seo, settings } = useSite();
  const item = listings.find((l) => l.id === id);
  useSeo(`/item/${id}`, item ? itemAuto(item, siteOrigin(seo)) : loading ? null : { title: 'Not found', noindex: true });
  useEffect(() => { if (id) track('view', `/item/${id}`, id); }, [id]);

  if (loading) return <div className="mx-auto max-w-3xl px-5 py-14"><div className="aspect-[16/9] animate-pulse rounded-3xl bg-muted" /></div>;
  if (!item) return (
    <div className="mx-auto max-w-md px-5 py-24 text-center">
      <p className="text-lg font-semibold">This item isn't available</p>
      <p className="mt-2 text-sm text-muted-foreground">It may have been removed or unpublished.</p>
      <Link to="/" className="mt-6 inline-flex h-11 items-center rounded-full bg-foreground px-6 text-sm font-medium text-background">Go home</Link>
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
    <div className="mx-auto max-w-4xl px-5 py-8 md:px-8 md:py-10">
      <Link to={typePath[item.category] ?? '/'} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />Back to {item.category}</Link>
      {hero && <img src={hero} alt={item.title} className="mt-5 aspect-[21/9] w-full rounded-3xl border object-cover" />}
      <div className={cn('flex flex-col gap-5 sm:flex-row sm:items-end', hero ? '-mt-10 px-4 sm:px-6' : 'mt-6')}>
        {item.icon ? <img src={item.icon} alt="" className="h-24 w-24 shrink-0 rounded-[1.6rem] border-4 border-background object-cover shadow-lg" />
          : hero ? <div className="h-4" /> : null}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className={cn('rounded-full px-2.5 py-0.5 text-xs font-medium', badgeClass[label] ?? 'bg-muted')}>{label}</span>
            {item.itemType && <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs">{item.itemType}</span>}
            {!live && <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs">{item.status === 'upcoming' ? 'Coming soon' : 'Unavailable'}</span>}
          </div>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl">{item.title}</h1>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-3 divide-x rounded-3xl border bg-card py-4 text-center">
        <div><p className="flex items-center justify-center gap-1 text-lg font-semibold"><Star className="h-4 w-4 fill-amber-400 text-amber-400" />{item.ratingCount ? item.rating.toFixed(1) : '—'}</p><p className="text-xs text-muted-foreground">{fmtCount(item.ratingCount)} ratings</p></div>
        <div><p className="text-lg font-semibold">{dl ? dl.split(' ')[0] : '—'}</p><p className="text-xs text-muted-foreground">{dl ? dl.split(' ').slice(1).join(' ') || 'downloads' : 'downloads'}</p></div>
        <div><p className="text-lg font-semibold">{item.version ? `v${item.version}` : item.platform || '—'}</p><p className="text-xs text-muted-foreground">{item.version ? 'version' : 'platform'}</p></div>
      </div>

      {live && (dlUrl || item.websiteUrl || item.howToUrl) && (
        <div className="mt-5 grid gap-2 sm:grid-cols-3">
          {dlUrl && <Action href={dlUrl} icon={Download} label="Download" primary onClick={() => { track('click', `/item/${item.id}`, item.id); toast.success(`Opening ${item.title} download`); }} />}
          {item.websiteUrl && <Action href={item.websiteUrl} icon={Globe} label="Website" primary={!dlUrl} onClick={() => track('website', `/item/${item.id}`, item.id)} />}
          {item.howToUrl && <Action href={item.howToUrl} icon={PlayCircle} label="How to Use" onClick={() => track('howto', `/item/${item.id}`, item.id)} />}
        </div>
      )}
      <div className="mt-3 flex justify-center sm:justify-start">
        <ShareButton itemId={item.id} path={`/item/${item.id}`} url={`${siteOrigin(seo)}/item/${item.id}`} image={item.icon || item.image}
          title={`${item.title} — ${settings.siteName}`} meta={[label, item.ratingCount ? `★ ${item.rating.toFixed(1)} (${item.ratingCount})` : '', item.platform, dl].filter(Boolean).join(' · ')}
          text={[`${item.title} (${label}${item.ratingCount ? ` · ★ ${item.rating.toFixed(1)}/5` : ''})`, item.description.slice(0, 160),
            [dlUrl && 'Download', item.websiteUrl && 'Website', item.howToUrl && 'How to Use'].filter(Boolean).join(' · ')].filter(Boolean).join('\n')} />
      </div>
      {live && dlUrl && <p className="mt-2 text-center text-xs text-muted-foreground sm:text-left">Opens the original source in a new tab. We don't host files.</p>}

      <p className="mt-8 whitespace-pre-line leading-relaxed text-muted-foreground">{item.description}</p>
      <Gallery shots={item.screenshots} title={item.title} />
      {rows.length > 0 && (
        <dl className="mt-8 divide-y rounded-3xl border bg-card">
          {rows.map(([k, v]) => <div key={k} className="flex justify-between gap-4 px-5 py-3.5 text-sm"><dt className="text-muted-foreground">{k}</dt><dd className="text-right font-medium">{v}</dd></div>)}
        </dl>
      )}
      <StarRating itemId={item.id} rating={item.rating} count={item.ratingCount} />
      {item.toolType === 'Prediction' && (
        <p className="mt-6 rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4 text-xs text-muted-foreground">
          Prediction content is for information and entertainment only. It is not financial advice and results are not guaranteed. <Link to="/disclaimer" className="text-primary">Read disclaimer</Link>
        </p>
      )}
      <Recommended item={item} all={listings} />
    </div>
  );
}
