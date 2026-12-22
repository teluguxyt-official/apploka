import { useEffect } from 'react';
import { useSite } from '../data/listings';
import { AD_TAGS, recordAdHealth } from '@/lib/ads';

/**
 * Injects the site's ad scripts. They live here rather than as static <script>
 * tags in index.html so the admin switch can turn them off for every visitor
 * and so /weback30 never loads them: this component is mounted inside the
 * public shell only.
 *
 * Nothing is requested until the saved settings have actually arrived — the
 * default settings object has ads on, and injecting from it would fire a tag on
 * every page load even when the switch is off.
 */
export default function AdTags() {
  const { settings, loading } = useSite();
  const enabled = !loading && settings.adsEnabled;

  useEffect(() => {
    document.documentElement.dataset.ads = enabled ? 'on' : 'off';
    if (!enabled) return;

    const added: HTMLScriptElement[] = [];
    for (const tag of AD_TAGS) {
      if (tag.kind !== 'script') continue;
      if (document.querySelector(`script[src="${tag.src}"]`)) continue;
      const el = document.createElement('script');
      el.src = tag.src;
      el.async = true;
      el.dataset.cfasync = 'false';
      el.dataset.adId = tag.id;
      el.addEventListener('load', () => recordAdHealth(tag.id, 'loaded'));
      el.addEventListener('error', () => recordAdHealth(tag.id, 'failed'));
      document.head.appendChild(el);
      added.push(el);
    }

    return () => { added.forEach((el) => el.remove()); };
  }, [enabled]);

  return null;
}
