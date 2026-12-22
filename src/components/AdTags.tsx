import { useEffect } from 'react';
import { useSite } from '../data/listings';

/**
 * The site's ad tag. It lives here rather than as a static <script> in index.html
 * for two reasons: it must never load on the admin area, and the admin switch has to
 * be able to turn it off for every visitor, not just the browser doing the toggling.
 *
 * Mounted inside the public shell, so /weback30 can never load it.
 */
const TAGS = [{ src: 'https://quge5.com/88/tag.min.js', zone: '289313' }];

export default function AdTags() {
  const { settings } = useSite();

  useEffect(() => {
    // Readable from the console (document.documentElement.dataset.ads) so the
    // admin panel's on/off state can be confirmed against the live page.
    document.documentElement.dataset.ads = settings.adsEnabled ? 'on' : 'off';
    if (!settings.adsEnabled) return;
    for (const tag of TAGS) {
      if (document.querySelector(`script[src="${tag.src}"]`)) continue;
      const el = document.createElement('script');
      el.src = tag.src;
      el.async = true;
      el.dataset.zone = tag.zone;
      el.dataset.cfasync = 'false';
      document.head.appendChild(el);
    }
  }, [settings.adsEnabled]);

  return null;
}