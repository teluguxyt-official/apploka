import type { Blog } from '../lib/schema';

/**
 * The built-in "about this website" article. It ships with the app so the blog
 * always has a real post to read; if an admin publishes a post with the same
 * slug, the published one takes over.
 */
export const ABOUT_POST_SLUG = 'inside-app-loka';

const content = `App Loka is the companion website to our channel. This article explains what the site is, how the library is organised, how search and safety work, and what we deliberately do **not** do.

![The App Loka home page, dark theme](/blog/site-home.webp)

## What App Loka is

App Loka is a catalogue of the apps, games and products we talk about in our videos. Every item has one page with the details that matter before you install or open anything: what it is, which platform it runs on, its version, its rating, and the links the developer provides.

We do not host files, and we do not operate the apps and games listed. Each button points to the source that publishes the item — the official site, the store listing or the original file. What you do next is your decision.

## Three sections, one library

Everything is filed under one of three categories:

- **Apps** — everyday tools for Android, iOS, Windows and the web.
- **Games** — mobile, PC and browser games worth a try.
- **Products** — software, services and gear featured on the channel.

![The Apps library with filters and sorting](/blog/site-library.webp)

Each library page has the same controls: a search box that understands typos, category chips, and sorting by featured, newest, top rated or A–Z. The desktop sidebar and the mobile tab bar link to the same four places, so the site behaves the same on a phone and on a laptop.

## Search that stays on your device

Press **Ctrl / ⌘ + K** anywhere on the site, or tap the magnifying glass, and the search panel opens over the page. You can type a name, a platform, a topic or a spelling you are not sure about — *goldvalut* still finds *GoldVault AI*, and *colour* matches *color*.

Results appear as you type with the matching words highlighted. Arrow keys move between results, **Enter** opens one, and **Shift + Enter** shows every match on its own page. And because the index is already in your browser, nothing you type is sent to a server — there is no search history to store.

## Safe by design

The site is built so that a normal visit leaves nothing behind:

- **No accounts** to create and no sign-up form.
- **No analytics trackers** and no advertising profiles. We do not log your IP address, the pages you open, or the buttons you click.
- **No tracking search.** Search runs entirely in your browser.
- **Links are plain.** Every action is a normal link that opens in a new tab, with \`noopener noreferrer\`.
- **The site itself is hardened.** Strict browser security headers, HTTPS everywhere, and an admin area that is restricted to approved Google accounts.

The only things stored in your browser are the preferences that make the site behave the way you left it: your theme choice, whether you have already seen the safety notice, and which items you have rated.

## A theme for every screen

Dark is the default — the ink-navy palette is easier on the eyes at night. The sun and moon button in the header switches to a paper-light theme, and the change sweeps out from the button itself.

![App Loka in the light theme](/blog/site-light.webp)

On a phone the layout condenses: the hero artwork uses a smaller image, the library becomes a single column, and navigation moves to a floating pill bar at the bottom that keeps your thumb close to where you are.

![App Loka on a phone](/blog/site-mobile.webp)

## What we do not do

It is worth saying plainly, because it is the part people ask about most:

- We **do not publish or distribute** the apps, games or files listed here.
- We **do not guarantee** that a third-party link stays alive, safe or free. Check the source, the permissions and the reviews before you install anything.
- We **do not give financial advice.** Prediction and investment-related content is information only, for adults, and never a promise of a result.

The full wording lives in our [Terms & Conditions](/terms), [Disclaimer](/disclaimer) and [Privacy Policy](/privacy) — each written in plain language rather than legal padding.

## How it is built

Under the hood App Loka is a fast single-page app: React with Vite for the interface, Firebase for the live library content so an item added in the admin panel appears immediately, and a small edge Worker that adds security headers and serves the sitemap. Pages load their details as you open them and images fade in as they decode, so moving between the library and an item page stays quick on a mobile connection.

## Getting in touch

If something is missing from the library, a link has gone stale, or you would like an app reviewed, use the contact button in the header or the social links in the footer. We read them.
`;

export const ABOUT_POST: Blog = {
  id: 'about-app-loka',
  title: 'Inside App Loka: how this website works',
  slug: ABOUT_POST_SLUG,
  excerpt: 'What App Loka is, how the library is organised, how search works without tracking, and why we never host the files we list.',
  image: '/blog/site-home.webp',
  category: 'About',
  tags: 'App Loka, about, guide, safety, search',
  author: 'App Loka',
  publishDate: '2026-12-22',
  seoTitle: 'Inside App Loka: how this website works',
  seoDescription: 'A tour of App Loka: the library, typo-tolerant in-browser search, the no-tracking approach and the security behind the site.',
  content,
  contentFormat: 'markdown',
  seoKeywords: 'App Loka, about, how it works, app library, safe downloads',
  ogImage: '/blog/site-home.webp',
  noindex: false,
  published: true,
  featured: true,
  updatedAt: '2026-12-22T00:00:00.000Z',
  status: 'published',
};
