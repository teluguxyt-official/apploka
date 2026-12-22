import { useEffect, useRef } from 'react';
import { useSite } from '../data/listings';
import { AD_TAGS, recordAdHealth, type BannerAd } from '@/lib/ads';

const BANNERS = AD_TAGS.filter((t): t is BannerAd => t.kind === 'banner');

/**
 * The 320×50 iframe slots. Each network slot needs its `atOptions` global set
 * before its invoke script runs, and the script then writes the iframe into the
 * element it was appended to — so the script goes inside this container rather
 * than in <head>. Mounted in the public shell, above the footer.
 */
export default function AdBanner() {
  const { settings, loading } = useSite();
  // Wait for the saved settings: the default object has ads on, and reserving a
  // slot from it would flash an empty box for every visitor with ads switched off.
  const enabled = !loading && settings.adsEnabled;
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = host.current;
    if (!box || !enabled || BANNERS.length === 0) return;
    box.replaceChildren();

    const added: HTMLScriptElement[] = [];
    for (const ad of BANNERS) {
      const options = document.createElement('script');
      options.textContent = `atOptions = ${JSON.stringify({ key: ad.key, format: 'iframe', height: ad.height, width: ad.width, params: {} })};`;
      box.appendChild(options);
      added.push(options);

      const invoke = document.createElement('script');
      invoke.src = ad.src;
      invoke.async = true;
      invoke.dataset.cfasync = 'false';
      invoke.dataset.adId = ad.id;
      invoke.addEventListener('load', () => recordAdHealth(ad.id, 'loaded'));
      invoke.addEventListener('error', () => recordAdHealth(ad.id, 'failed'));
      box.appendChild(invoke);
      added.push(invoke);
    }

    return () => {
      added.forEach((el) => el.remove());
      box.replaceChildren();
      // The networks hand the slot back through a global; leaving a stale one
      // behind would point the next page at a slot that no longer exists.
      delete (window as unknown as { atOptions?: unknown }).atOptions;
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={host}
      data-ad-slot="banner"
      aria-label="Advertisement"
      className="mx-auto flex min-h-[50px] w-full max-w-[320px] items-center justify-center px-4 py-3 empty:hidden"
    />
  );
}
