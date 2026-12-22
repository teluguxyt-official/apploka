import type { Blog } from '../lib/schema';

/**
 * Articles that ship with the site. They fill the blog from day one and explain
 * what App Loka is and how to use it. A post published from the admin panel
 * with the same slug replaces the built-in one everywhere.
 */
type Seed = Pick<Blog, 'id' | 'title' | 'slug' | 'excerpt' | 'image' | 'category' | 'tags' | 'publishDate' | 'content'> &
  Partial<Pick<Blog, 'author' | 'featured' | 'seoTitle' | 'seoDescription' | 'seoKeywords' | 'ogImage'>>;

const AUTHOR = 'App Loka';

function definePost(seed: Seed): Blog {
  return {
    author: AUTHOR,
    seoTitle: seed.title,
    seoDescription: seed.excerpt,
    seoKeywords: seed.tags,
    ogImage: seed.image,
    featured: false,
    ...seed,
    contentFormat: 'markdown',
    noindex: false,
    published: true,
    updatedAt: `${seed.publishDate}T00:00:00.000Z`,
    status: 'published',
  };
}

const inside = definePost({
  id: 'about-app-loka',
  title: 'Inside App Loka: how this website works',
  slug: 'inside-app-loka',
  excerpt: 'What App Loka is, how the library is organised, how search works without tracking, and why we never host the files we list.',
  image: '/blog/site-home.webp',
  category: 'About',
  tags: 'App Loka, about, guide, safety, search',
  publishDate: '2026-12-22',
  featured: true,
  seoDescription: 'A tour of App Loka: the library, typo-tolerant in-browser search, the no-tracking approach and the security behind the site.',
  seoKeywords: 'App Loka, about, how it works, app library, safe downloads',
  content: `App Loka is the companion website to our channel. This article explains what the site is, how the library is organised, how search and safety work, and what we deliberately do **not** do.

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

If something is missing from the library, a link has gone stale, or you would like an app reviewed, use the contact button in the header or the social links in the footer. We read them.`,
});

const find = definePost({
  id: 'how-to-find-an-app',
  title: 'How to find anything on App Loka in seconds',
  slug: 'how-to-find-an-app',
  excerpt: 'The quick search panel, the filters on every library page, and the shortcuts that make browsing the catalogue much faster.',
  image: '/blog/site-search.webp',
  category: 'Guide',
  tags: 'search, guide, library, shortcuts, filters',
  publishDate: '2026-12-20',
  featured: true,
  seoDescription: 'Use the quick search panel, library filters and sorting on App Loka to find an app, game or product in a couple of keystrokes.',
  seoKeywords: 'App Loka search, find app, library filters, keyboard shortcut, browsing',
  content: `The library grows every week, so the fastest way around it is the quick search panel. It opens from any page — home, a library, or an article — and it never leaves the page you were reading.

![The quick search panel over the home page](/blog/site-search.webp)

## Open search from anywhere

There are two ways in:

- Press **Ctrl + K** (Windows, Linux) or **⌘ + K** (macOS).
- Tap the magnifying glass in the header, on desktop or on a phone.

Start typing and results appear immediately. Matches are ranked by closeness, so a title that starts with what you typed comes first, and matches inside the description or the tags come after.

## Type it the way you remember it

Search is forgiving on purpose. You do not need the exact spelling:

- **Typos still work.** *goldvalut* finds *GoldVault AI*, *instgram* finds *Instagram*.
- **Spelling variants match.** *colour* and *color* are treated the same, and so are simple singular/plural pairs.
- **Small words are ignored.** Typing *app for youtube download* looks for *youtube* and *download*, not for *for*.
- **Every word must match somewhere.** Adding a word narrows the list instead of widening it.

## Drive it from the keyboard

Once results are on screen you can stay on the keyboard:

| Key | What it does |
| --- | --- |
| **↑ / ↓** | Move between results |
| **Enter** | Open the highlighted result |
| **Shift + Enter** | Show every match on its own page |
| **Esc** | Close the panel |

The same thing is available on the [search page](/search), which shows all results in a full list with their category and a short description. It is the view to use when you are browsing rather than looking for one exact name.

## Narrow the list on a library page

![The Apps library in the light theme](/blog/site-library-light.webp)

Every library page — [Apps](/apps), [Games](/games), [Products](/products) and [Blog](/blog) — has the same set of controls across the top:

- **Search box** — filters the items already on this page as you type.
- **Category chips** — for the blog, a category and a tag row; for the library, the section chip.
- **Sort** — *Latest*, *Oldest* or *A–Z* on the blog; *Featured*, *Newest*, *Top rated* and *A–Z* on the library.
- **Counts** — the header tells you how many items or articles are in the current view.

Filters are kept in the address bar. That means a filtered view can be bookmarked, reloaded, or sent to a friend, and it opens exactly the same for them.

## On a phone

The desktop layout keeps navigation on the left; on a phone the same four destinations — Home, Apps, Games, Products and Blog — sit in a pill-shaped bar at the bottom of the screen, where your thumb already is.

![The Apps library on a phone](/blog/site-library-mobile.webp)

The bottom bar uses real links, so a long press lets you open a section in a new tab, and the search button in the header works exactly as it does on the desktop.

## Three habits that make browsing quicker

1. **Search first, then filter.** If you know the name, the panel is one keystroke away; if you only know the *kind* of thing you want, open the library and sort.
2. **Use Shift + Enter.** Typing *vault* and pressing Shift + Enter shows every match at once instead of the top three.
3. **Open items in a new tab** with Ctrl/⌘-click on a card so you can compare two or three before choosing.`,
});

const safe = definePost({
  id: 'is-app-loka-safe',
  title: 'Is App Loka safe? What we store, what we do not, and how to check a link',
  slug: 'is-app-loka-safe',
  excerpt: 'A plain-language look at privacy on this site: no trackers, no IP logs, no search history — plus the checks worth doing before you install anything.',
  image: '/blog/site-terms.webp',
  category: 'Safety',
  tags: 'safety, privacy, tracking, links, security',
  publishDate: '2026-12-18',
  seoDescription: 'What App Loka does and does not record, what stays in your browser, and how to check a download link before you open it.',
  seoKeywords: 'App Loka safe, privacy, no tracking, download safety, security',
  content: `People often ask whether a site like this is safe. There are two separate questions in that: *what does the website do with my visit*, and *what happens when I press a button*. Both deserve a straight answer.

## What the website does with your visit

Very little, on purpose.

- **No accounts.** There is nothing to sign up for and no password to hand over.
- **No analytics or advertising trackers.** We do not load scripts that profile you across websites.
- **No IP logging, no visit counters.** The site does not write "someone was here" anywhere. We do not keep a record of your IP address, the pages you open, or the buttons you click.
- **No search history.** Search runs entirely in your browser against an index that is already loaded. What you type never leaves your device.
- **Nothing about you in the server logs.** The Worker in front of the site adds security headers and serves the sitemap; it does not write access logs.

What *is* stored in your browser is only what makes the site work the way you left it:

- your theme choice (dark or light),
- whether you have already dismissed the safety notice,
- ratings you have given to items.

Clearing your browser's site data removes all of it, and nothing breaks.

## What happens when you press a button

This is the part that matters more, because the library is a catalogue of **other people's** apps and links.

We do not host files and we do not operate the apps and games listed. Each **Download**, **Play now** or **Website** button is a normal link that opens the source in a new tab. That source could be the developer's own site, a store listing, a cloud drive folder or a file host — we do not control any of them.

![An item page with its Download, Website and How to use buttons](/blog/site-item.webp)

So before you install anything, do the same three checks you would do anywhere else:

1. **Look at the address.** Does the domain match the developer or a store you recognise? A shortened link or a random file host is a reason to pause.
2. **Read the permissions and reviews.** An app that asks for contacts, SMS and accessibility access to set a wallpaper is asking for too much.
3. **Search the name.** If an app is advertised as "working 100% guaranteed", that is a marketing claim, not a fact — check a second opinion.

## Why the site talks about safety at all

Some of the software communities we cover sit close to the edge of what stores allow, and that attracts copy-cat pages: fake download buttons, "updated versions" on unknown domains, and pop-ups that claim your phone is infected. The notice you see on your first visit, and the **Reviewed links** note in the sidebar, exist so that the habit of *checking before clicking* is set before you leave App Loka.

The rules we hold ourselves to:

- Links open in a new tab with \`noopener noreferrer\`, so the page you came from cannot be reached by the destination.
- We never wrap a link in a redirect of our own — what you see on the button is where you go.
- Ads, where they appear at all, are kept away from the action buttons; the buttons on an item page are always the real destination.
- If a link goes stale or starts pointing somewhere suspicious, tell us and it gets removed.

## Privacy in one sentence

If you want the legal wording, it is in the [Privacy Policy](/privacy), the [Terms & Conditions](/terms) and the [Disclaimer](/disclaimer). In short: the site does not track you, does not log your visits, and does not host what you download — so the only decision that matters is the one you make after you see where a link points.`,
});

const sections = definePost({
  id: 'apps-games-products',
  title: 'Apps, games and products: what each section of App Loka covers',
  slug: 'apps-games-products',
  excerpt: 'How the library is divided, what belongs in each of the three categories, and which filters to use when you are in the mood for something specific.',
  image: '/blog/site-library.webp',
  category: 'About',
  tags: 'App Loka, library, apps, games, products',
  publishDate: '2026-12-15',
  seoDescription: 'A guide to the three App Loka library sections — Apps, Games and Products — and how items are filed inside them.',
  seoKeywords: 'App Loka sections, apps, games, products, library guide',
  content: `Every item in the library belongs to exactly one of three sections. Knowing which one to open saves you a lot of scrolling.

## Apps

**Apps** is for tools that help you do something: a video downloader, a file manager, a notes app, an image editor, a utility that lives on your phone or your desktop.

![The Apps library](/blog/site-library.webp)

Each item page carries a small type label — *Mobile App*, *Web App*, *Desktop App* — alongside the platform, so you can tell at a glance whether it runs on Android, iOS, Windows or in the browser.

Open [Apps](/apps) when you are looking for something that solves a task. Sort by **Top rated** if you want the community favourites, or **Newest** to see what was added most recently.

## Games

**Games** covers mobile, PC and browser games. They are filed the same way as apps, with the platform and version on the card, but a few things are worth knowing:

- Some titles are marked **Coming soon** with a release date instead of a Download button. Those pages stay up so you can check back.
- Titles that have been pulled from a store are marked **Unavailable** rather than removed, so a link you saved earlier still tells you what happened.
- Where a game is free to play online, the button says **Play now** and opens it in a new tab.

## Products

**Products** is the shortest section and the most "editorial" one: software, services and gear that come up in our videos — subscription tools, hardware we actually use, services worth the price.

Cards here work the same way. Because many products are bought rather than downloaded, the main button is often **Website**, which takes you to the official page where pricing and availability live.

## What the labels mean

On every card and item page you will see a few short labels:

- **Category** — *Apps*, *Games*, *Products*, or *Prediction* and *Utility* for subtypes.
- **Type** — the form the item takes: mobile app, web app, desktop app.
- **Platform** — Android, iOS, Windows, Web, and so on.
- **Version** — the release the entry describes, so you can tell when it was last checked.
- **Rating** — the average of the ratings people have given the item on this site, with the number of ratings in brackets.
- **Downloads** — the download opening count, or the number the source reports.

## The blog

The [blog](/blog) is the fourth place to browse: guides like this one, reviews, and release updates from the channel. Posts are grouped by category, tagged so related articles can be found together, and each one shows a reading time — most take two to four minutes.

The blog has the same kind of controls as a library page: search, category chips, tag chips, sorting, and a grid or list layout. Every filter is reflected in the address bar, so a filtered view can be bookmarked or shared.

## Where to start

- Looking for one specific thing? **Ctrl/⌘ + K**, type the name.
- Browsing for something new? Open a section and sort by **Newest**.
- Seeing what the channel likes? Sort by **Featured** or **Top rated**.
- New here? Read [how this website works](/blog/inside-app-loka).`,
});

const rating = definePost({
  id: 'how-we-rate-apps',
  title: 'How the ratings, download counts and "Reviewed links" work',
  slug: 'how-we-rate-apps',
  excerpt: 'Where the numbers on a card come from: real ratings from this site, manual overrides for brand-new items, and what the download count actually counts.',
  image: '/blog/site-item.webp',
  category: 'About',
  tags: 'ratings, downloads, App Loka, transparency, numbers',
  publishDate: '2026-12-12',
  seoDescription: 'An explanation of App Loka item numbers — ratings, rating counts, download opens, version and the Reviewed links note.',
  seoKeywords: 'App Loka ratings, download count, item page, transparency',
  content: `A card in App Loka is compact — a picture, a name, a line of description, a star and a number — but each of those numbers means something specific. Here is the key.

## Ratings come from this site

When an item is open for ratings, the star average on a card is the average of the ratings people have given it **on App Loka**, and the number in brackets is how many people rated it. A fresh item starts with no rating rather than a made-up 5.0, which is why some cards show no star at all yet.

For some items the rating is set manually instead, because they were reviewed before the rating feature existed or the channel reviewed them directly. That is marked on the item page, so an editorial score is never passed off as a crowd average.

## Download counts count opens

The download figure on a card is the number of times the Download button has opened the destination link from this site. It is not a count from the developer's servers, and it is not a claim about how popular an app is elsewhere.

If the source reports its own number, that figure can be used instead and is labelled accordingly. Either way it is a rough signal of interest, not a promise that a file has been served that many times — we do not host files, so we could not know that.

## Version and platform

The **version** on an item page is the release the entry describes at the time it was last checked. It exists so you can tell a fresh entry from a stale one — if a version looks months old, the link may have moved on. The **platform** tells you where the item runs: Android, iOS, Windows, Web.

## The three action buttons

An item page has up to three buttons, and each one has one job:

- **Download** (or **Play now**) — opens the file, store listing or page the item comes from.
- **Website** — opens the official page or source, which is often the better place to check pricing or a newer version.
- **How to use** — opens a video, tutorial or the channel post about the item.

![An item page with Download, How to use and Share](/blog/site-item.webp)

All three open in a new tab. The links go straight to the destination — nothing in between, no redirect of our own.

## Reviewed links

The sidebar on every library page carries a short note:

![The Reviewed links note in the sidebar](/blog/site-terms.webp)

*"Links open the original source. We don't host files."*

That is the whole policy. The link you click is the source's link, the file is on their server, and the decision is yours. If you ever see a link here that does something it should not — a redirect, a fake button, a domain that has nothing to do with the item — report it through the contact button and it gets checked and removed.

## When numbers on a page disagree

If a card says 4.5 (2) and the source says something else, both are right within their own scope: one is the rating people gave on this site, the other is the source's own score. Treat them as two different opinions.`,
});

export const BUILTIN_POSTS: Blog[] = [inside, find, safe, sections, rating];

/** Slugs owned by the built-in set, so published posts can shadow them. */
export const BUILTIN_SLUGS = new Set(BUILTIN_POSTS.map((p) => p.slug));
