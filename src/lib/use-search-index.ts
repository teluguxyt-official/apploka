import { useMemo } from 'react';
import { useSite } from '../data/listings';
import type { SearchDoc } from './search';

const pages: SearchDoc[] = [
  { key: 'page-apps', title: 'Apps', subtitle: 'Useful apps, hand-picked by the channel.', body: 'apps android ios software downloads library', type: 'Page', to: '/apps' },
  { key: 'page-games', title: 'Games', subtitle: 'Mobile, PC and web games worth your time.', body: 'games play mobile pc web library', type: 'Page', to: '/games' },
  { key: 'page-products', title: 'Products', subtitle: 'Software, services and gear featured on the channel.', body: 'products gear software services library', type: 'Page', to: '/products' },
  { key: 'page-blog', title: 'Blog & guides', subtitle: 'Guides, reviews and updates from the channel.', body: 'blog guides articles tutorials news', type: 'Page', to: '/blog' },
  { key: 'page-faq', title: 'Frequently asked questions', subtitle: 'How App Loka works, how links are handled and how to stay safe.', body: 'faq help questions answers safety', type: 'Page', to: '/#faq' },
  { key: 'page-terms', title: 'Terms & Conditions', subtitle: 'The rules for using this website.', body: 'terms conditions legal agreement rules', type: 'Page', to: '/terms' },
  { key: 'page-privacy', title: 'Privacy Policy', subtitle: 'What this website stores in your browser and what it does not collect.', body: 'privacy data policy cookies storage', type: 'Page', to: '/privacy' },
  { key: 'page-disclaimer', title: 'Disclaimer', subtitle: 'Informational and educational use only.', body: 'disclaimer safety notice liability information', type: 'Page', to: '/disclaimer' },
];

/** Search index built from the live listings and posts plus the static pages. */
export function useSearchIndex(): SearchDoc[] {
  const { listings, blogs } = useSite();
  return useMemo<SearchDoc[]>(() => [
    ...listings.map((l) => ({
      key: `item-${l.id}`,
      title: l.title,
      subtitle: l.description,
      body: [l.description, l.category, l.toolType, l.platform, l.itemType, l.version, l.status].join(' '),
      image: l.icon || l.image,
      type: l.category,
      to: `/item/${l.id}`,
    })),
    ...blogs.map((b) => ({
      key: `blog-${b.id}`,
      title: b.title,
      subtitle: b.excerpt,
      body: [b.excerpt, b.category, b.tags, b.author].join(' '),
      image: b.image,
      type: 'Blog',
      to: `/blog/${b.slug}`,
    })),
    ...pages,
  ], [listings, blogs]);
}
