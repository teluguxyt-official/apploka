import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { Icon } from '@phosphor-icons/react';
import { ArrowLeft, ArrowSquareOut, DownloadSimple, GlobeHemisphereWest, PlayCircle, Star } from '@/components/icons';
import { useSeo } from '../lib/useSeo';
import ShareButton from '../components/ShareButton';
import { itemAuto, siteOrigin } from '../lib/seo';
import { toast } from 'sonner';
import { useSite, labelOf, typePath, Listing } from '../data/listings';
import ItemCard, { Action, badgeClass } from '../components/ItemCard';
import StarRating from '../components/StarRating';
import SmartImage, { Monogram } from '../components/SmartImage';
import MediaCarousel, { toMedia } from '../components/MediaCarousel';
import Reveal from '../components/Reveal';
import { downloadText, fmtCount } from '../lib/schema';
import { track } from '../lib/firebase';
import { cn } from '@/lib/utils';

function Recommended({ item, all }: { item: Listing; all: Listing[] }) {
  const score = (l: Listing) => (l.category === item.category ? 4 : 0) + (item.toolType && l.toolType === item.toolType ? 3 : 0) + (l.itemType === item.itemType ? 1 : 0) + (l.featured ? 1 : 0) + l.rating / 5;
  const recs = all.filter((l) => l.id !== item.id && l.status !== 'unavailable').sort((a, b) => score(b) - score(a)).slice(0, 6);
  if (!recs.length) return null;
  return (
    <section className="mt-16 border-t border-foreground/[0.08] pt-12">
      <p className="eyebrow">More like this</p>
      <h2 className="section-title">You might also like</h2>
      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">{recs.map((l) => <ItemCard key={l.id} item={l} />)}</div>
    </section>
  );
}

function Stat({ value, label, icon: Icon }: { value: string; label: string; icon: Icon }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-foreground/[0.08] bg-card px-4 py-3.5">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Icon weight="fill" className="h-4 w-4" />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-lg font-semibold leading-tight tracking-tight">{value}</span>
        <span className="block truncate text-[10px] uppercase tracking-[0.18em] text-muted-foreground">{label}</span>
      </span>
    </div>
  );
}

export default function ItemDetail() {
  const { id } = useParams();
  const { listings, loading, seo, settings } = useSite();
  const item = listings.find((l) => l.id === id);
  useSeo(`/item/${id}`, item ? itemAuto(item, siteOrigin(seo)) : loading ? null : { title: 'Not found', noindex: true });
  useEffect(() => { if (id) track('view', `/item/${id}`, id); }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-5 py-14">
        <div className="aspect-[21/9] animate-pulse rounded-3xl bg-muted" />
        <div className="mt-6 h-8 w-2/3 animate-pulse rounded-lg bg-muted" />
        <div className="mt-3 h-4 w-1/2 animate-pulse rounded-lg bg-muted" />
      </div>
    );
  }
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
  const hero = item.banner || item.image;
  const media = toMedia(item.screenshots, { url: item.howToUrl, label: 'How to use' });
  const rows = [
    ['Type', item.itemType],
    ['Category', item.toolType || item.category],
    ['Platform', item.platform],
    ['Version', item.version],
    ['Downloads', dl],
    ['Release date', item.releaseDate && new Date(item.releaseDate).toLocaleDateString(undefined, { dateStyle: 'medium' })],
  ].filter(([, v]) => v) as [string, string][];

  return (
    <div className="mx-auto max-w-4xl px-5 pb-4 pt-8 md:px-8 md:pt-12">
      <Link
        to={typePath[item.category] ?? '/'}
        className="inline-flex items-center gap-2 rounded-full border border-foreground/10 bg-background/60 py-2 pl-2.5 pr-4 text-[11px] font-medium uppercase tracking-[0.18em] text-foreground/60 backdrop-blur transition-colors hover:border-primary/50 hover:text-foreground"
      >
        <ArrowLeft weight="bold" className="h-3.5 w-3.5" />Back to {item.category}
      </Link>

      {/* Banner */}
      <div className="relative mt-6 aspect-[16/9] overflow-hidden rounded-3xl border border-foreground/10 bg-muted sm:aspect-[21/9]">
        {hero
          ? <SmartImage src={hero} alt={item.title} loading="eager" className="h-full w-full object-cover" fallback={<Monogram text={item.title} className="h-full w-full" />} />
          : <Monogram text={item.title} className="h-full w-full" />}
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/85 via-background/10 to-transparent" />
        <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3 sm:bottom-6 sm:left-6 sm:right-6">
          <span className={cn('chip rounded-full bg-background/80 px-3 py-1.5 backdrop-blur', badgeClass[label] ?? 'text-muted-foreground')}>{label}</span>
          {!live && (
            <span className="rounded-full bg-background/80 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-foreground/80 backdrop-blur">
              {item.status === 'upcoming' ? 'Coming soon' : 'Unavailable'}
            </span>
          )}
        </div>
      </div>

      {/* Identity + actions */}
      <div className="mt-6 flex flex-col gap-6 md:flex-row md:items-start md:gap-7">
        <div className="flex min-w-0 flex-1 items-start gap-4">
          {item.icon
            ? <SmartImage src={item.icon} alt="" loading="eager" className="h-16 w-16 shrink-0 rounded-2xl border border-foreground/10 bg-card object-cover shadow-lg md:h-20 md:w-20" fallback={<Monogram text={item.title} className="h-16 w-16 shrink-0 rounded-2xl md:h-20 md:w-20" />} />
            : <Monogram text={item.title} className="h-16 w-16 shrink-0 rounded-2xl md:h-20 md:w-20" />}
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold tracking-tight md:text-[34px] md:leading-[1.1]">{item.title}</h1>
            <p className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] text-muted-foreground">
              {item.itemType && <span>{item.itemType}</span>}
              {item.platform && <><span className="opacity-40">·</span><span>{item.platform}</span></>}
              {item.version && <><span className="opacity-40">·</span><span>v{item.version}</span></>}
              {item.ratingCount > 0 && (
                <><span className="opacity-40">·</span>
                  <span className="flex items-center gap-1 text-foreground/80"><Star weight="fill" className="h-3.5 w-3.5 text-amber-400" />{item.rating.toFixed(1)}</span>
                </>
              )}
            </p>
          </div>
        </div>

        {live && (dlUrl || item.websiteUrl || item.howToUrl) && (
          <div className="flex w-full flex-col gap-2 md:w-auto md:items-end">
            <div className="flex flex-col gap-2 sm:flex-row md:justify-end">
              {dlUrl && (
                <Action href={dlUrl} icon={DownloadSimple} label="Download" primary
                  onClick={() => { track('click', `/item/${item.id}`, item.id); toast.success(`Opening ${item.title} download`); }} />
              )}
              {item.websiteUrl && (
                <Action href={item.websiteUrl} icon={GlobeHemisphereWest} label="Website" primary={!dlUrl}
                  onClick={() => track('website', `/item/${item.id}`, item.id)} />
              )}
              {item.howToUrl && (
                <Action href={item.howToUrl} icon={PlayCircle} label="How to use"
                  onClick={() => track('howto', `/item/${item.id}`, item.id)} />
              )}
            </div>
            <div className="flex items-center gap-3 md:justify-end">
              <ShareButton itemId={item.id} path={`/item/${item.id}`} url={`${siteOrigin(seo)}/item/${item.id}`} image={item.icon || item.image}
                title={`${item.title} — ${settings.siteName}`} meta={[label, item.ratingCount ? `★ ${item.rating.toFixed(1)} (${item.ratingCount})` : '', item.platform, dl].filter(Boolean).join(' · ')}
                text={[`${item.title} (${label}${item.ratingCount ? ` · ★ ${item.rating.toFixed(1)}/5` : ''})`, item.description.slice(0, 160),
                  [dlUrl && 'Download', item.websiteUrl && 'Website', item.howToUrl && 'How to Use'].filter(Boolean).join(' · ')].filter(Boolean).join('\n')} />
              {live && dlUrl && <span className="text-xs text-muted-foreground">Opens the original source.</span>}
            </div>
          </div>
        )}
      </div>

      {/* Key numbers */}
      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        <Stat icon={Star} value={item.ratingCount ? item.rating.toFixed(1) : '—'} label={`${fmtCount(item.ratingCount)} ${item.ratingCount === 1 ? 'rating' : 'ratings'}`} />
        <Stat icon={DownloadSimple} value={dl ? dl.split(' ')[0] : '—'} label={dl ? dl.split(' ').slice(1).join(' ') || 'downloads' : 'downloads'} />
        <Stat icon={ArrowSquareOut} value={item.version ? `v${item.version}` : item.platform || '—'} label={item.version ? 'version' : 'platform'} />
      </div>

      <Reveal>
        <p className="mt-10 whitespace-pre-line text-[15px] leading-[1.75] text-foreground/75">{item.description}</p>
      </Reveal>

      <MediaCarousel items={media} title={item.title} />

      {rows.length > 0 && (
        <Reveal>
          <dl className="mt-12 grid gap-x-10 rounded-3xl border border-foreground/[0.08] bg-card p-5 sm:grid-cols-2 sm:p-7">
            {rows.map(([k, v]) => (
              <div key={k} className="flex items-center justify-between gap-6 border-b border-foreground/[0.07] py-3 text-sm last:border-0 sm:[&:nth-last-child(2)]:border-0">
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="text-right font-medium">{v}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      )}

      <StarRating itemId={item.id} rating={item.rating} count={item.ratingCount} />

      {item.toolType === 'Prediction' && (
        <p className="mt-8 rounded-2xl border border-foreground/[0.08] border-l-2 border-l-primary bg-card p-4 text-xs leading-relaxed text-foreground/60">
          Prediction content is for information and entertainment only. It is not financial advice and results are not guaranteed. <Link to="/disclaimer" className="text-primary hover:underline">Read disclaimer</Link>
        </p>
      )}
      <Recommended item={item} all={listings} />
    </div>
  );
}
