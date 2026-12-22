import type { Blog } from '../lib/schema';

/**
 * The built-in article that ships with the site: a full tour of what App Loka
 * is, how to use it, and what it deliberately does not do. Publishing a post
 * from the admin panel with the same slug replaces it everywhere.
 */
export const BUILTIN_SLUG = 'inside-app-loka';

const content = `App Loka is the companion website to our channel. This article is the complete tour: what the site is, how the library is organised, how to find anything in a couple of keystrokes, how the numbers on a card are worked out, and what we deliberately do **not** do.

![The App Loka home page, dark theme](/blog/site-home.webp)

## What App Loka is

App Loka is a catalogue of the apps, games and products we talk about in our videos. Every item has one page with the details that matter before you install or open anything: what it is, which platform it runs on, its version, its rating, and the links the developer provides.

We do not host files, and we do not operate the apps and games listed. Each button points to the source that publishes the item — the official site, the store listing or the original file. What you do next is your decision.

## Three sections, one library

Everything is filed under exactly one of three categories. Knowing which one to open saves a lot of scrolling:

- **Apps** — tools that help you do something: a downloader, a file manager, a notes app, an image editor. Sort by **Top rated** for community favourites, or **Newest** to see what was added last.
- **Games** — mobile, PC and browser games. A title marked **Coming soon** carries a release date instead of a Download button; one marked **Unavailable** has been pulled from its store but stays up so a link you saved still tells you what happened. Free-to-play titles say **Play now**.
- **Products** — software, services and gear featured on the channel. Because many products are bought rather than downloaded, the main button is often **Website**, which goes to the official page where pricing lives.

![The Apps library with filters and sorting](/blog/site-library.webp)

Each library page has the same controls across the top: a search box that understands typos, category chips, and sorting by featured, newest, top rated or A–Z. The desktop sidebar and the mobile tab bar link to the same four places — Home, Apps, Games, Products, Blog — so the site behaves the same on a phone and on a laptop.

## Labels on a card, explained

A card is compact, but each label means something specific:

- **Category** — Apps, Games or Products, with subtypes like Prediction and Utility.
- **Type** — the form the item takes: Mobile App, Web App, Desktop App.
- **Platform** — Android, iOS, Windows, Web, and so on.
- **Version** — the release the entry describes when it was last checked, so you can tell a fresh entry from a stale one.
- **Rating** — the average of the ratings people have given the item on this site, with the number of ratings in brackets.
- **Downloads** — the number of times the Download button has opened the destination from this site.

## Search that stays on your device

Press **Ctrl / ⌘ + K** anywhere on the site, or tap the magnifying glass, and the search panel opens over the page you were reading.

![The quick search panel over the home page](/blog/site-search.webp)

Start typing and results appear immediately, ranked by closeness — a title that starts with what you typed comes first, matches in the description or tags come after. Search is forgiving on purpose:

- **Typos still work.** *goldvalut* finds *GoldVault AI*, *instgram* finds *Instagram*.
- **Spelling variants match.** *colour* and *color* are treated the same, and so are simple singular/plural pairs.
- **Small words are ignored.** *app for youtube download* looks for *youtube* and *download*, not for *for*.
- **Every word must match somewhere.** Adding a word narrows the list instead of widening it.

Once results are on screen you can stay on the keyboard:

| Key | What it does |
| --- | --- |
| **↑ / ↓** | Move between results |
| **Enter** | Open the highlighted result |
| **Shift + Enter** | Show every match on its own page |
| **Esc** | Close the panel |

The same thing is on the [search page](/search), a full list with each result's category and a short description — the view to use when you are browsing rather than looking for one exact name. And because the index is already in your browser, nothing you type is sent to a server: there is no search history to store.

## Narrowing a library or the blog

Filters are kept in the address bar, so a filtered view can be bookmarked, reloaded or sent to a friend and opens the same for them.

On the [blog](/blog) the controls are search, category chips, tag chips, a **Latest / Oldest / A–Z** sort, and a grid or list layout toggle. On a library page it is the search box, the section chip and the sort. The header always shows how many items are in the current view.

## A theme for every screen

Dark is the default — the ink-navy palette is easier on the eyes at night. The sun and moon button in the header switches to a paper-light theme, and the change sweeps out from the button itself.

![App Loka in the light theme](/blog/site-light.webp)

![The Apps library in the light theme](/blog/site-library-light.webp)

On a phone the layout condenses: the hero artwork uses a smaller image, the library becomes a single column, and navigation moves to a floating pill bar at the bottom of the screen, where your thumb already is. That bar uses real links, so a long press lets you open a section in a new tab.

![App Loka on a phone](/blog/site-mobile.webp)

![The Apps library on a phone](/blog/site-library-mobile.webp)

## The three buttons on an item

An item page has up to three actions, each with one job:

- **Download** (or **Play now**) — opens the file, store listing or page the item comes from.
- **Website** — opens the official page or source, often the better place to check pricing or a newer version.
- **How to use** — opens a video, tutorial or the channel post about the item.

![An item page with Download, How to use and Share](/blog/site-item.webp)

All three open in a new tab with \`noopener noreferrer\`, so no redirect of ours sits in between and the page you came from cannot be reached by the destination.

## How the numbers are worked out

When an item is open for ratings, the star average is the average of the ratings people have given it **on App Loka**, and the number in brackets is how many people rated it. A fresh item starts with no rating rather than a made-up 5.0, which is why some cards show no star yet. For items the channel reviewed directly, the rating is set manually and marked as such, so an editorial score is never passed off as a crowd average.

The download figure is how many times the Download button has opened the destination link from this site — not a count from the developer's servers, and not a claim about how popular an app is elsewhere. If the source reports its own number, that figure is used instead and labelled accordingly. Either way it is a rough signal of interest.

## Safe by design

The site is built so that a normal visit leaves nothing behind:

- **No accounts.** There is nothing to sign up for and no password to hand over.
- **No analytics or advertising trackers.** We do not load scripts that profile you across websites.
- **No IP logging, no visit counters.** The site does not write "someone was here" anywhere. We do not keep a record of your IP address, the pages you open, or the buttons you click.
- **No search history.** Search runs entirely in your browser.
- **No server access logs.** The Worker in front of the site adds security headers and serves the sitemap; it does not write logs.
- **Plain links.** Every action is a normal link that opens in a new tab.
- **A hardened site.** Strict browser security headers, HTTPS everywhere, and an admin area restricted to approved accounts.

The only things stored in your browser are the preferences that make the site behave the way you left it: your theme choice, whether you have already dismissed the safety notice, and ratings you have given to items. Clearing your browser's site data removes all of it, and nothing breaks.

### The "Reviewed links" note

The sidebar on every library page carries a short note:

![The Reviewed links note in the sidebar](/blog/site-terms.webp)

*"Links open the original source. We don't host files."*

That is the whole policy: the link you click is the source's link, the file is on their server, and the decision is yours. If you ever see a link here that does something it should not — a redirect, a fake button, a domain that has nothing to do with the item — report it through the contact button and it gets checked and removed.

## What we do not do

It is worth saying plainly, because it is the part people ask about most:

- We **do not publish or distribute** the apps, games or files listed here.
- We **do not guarantee** that a third-party link stays alive, safe or free.
- We **do not give financial advice.** Prediction and investment-related content is information only, for adults, and never a promise of a result.

Some of the software communities we cover sit close to the edge of what stores allow, and that attracts copy-cat pages: fake download buttons, "updated versions" on unknown domains, pop-ups that claim your phone is infected. The notice on your first visit exists so that the habit of *checking before clicking* is set before you leave App Loka. The three checks worth doing anywhere:

1. **Look at the address.** Does the domain match the developer or a store you recognise? A shortened link or a random file host is a reason to pause.
2. **Read the permissions and reviews.** An app that asks for contacts, SMS and accessibility access to set a wallpaper is asking for too much.
3. **Search the name.** If an app is advertised as "working 100% guaranteed", that is a marketing claim, not a fact — check a second opinion.

The full wording lives in our [Terms & Conditions](/terms), [Disclaimer](/disclaimer) and [Privacy Policy](/privacy) — each written in plain language rather than legal padding.

## How it is built

Under the hood App Loka is a fast single-page app: React with Vite for the interface, Firebase for the live library content so an item added in the admin panel appears immediately, and a small edge Worker that adds security headers and serves the sitemap. Pages load their details as you open them and images fade in as they decode, so moving between the library and an item page stays quick on a mobile connection.

## Three habits that make browsing quicker

1. **Search first, then filter.** If you know the name, the panel is one keystroke away; if you only know the kind of thing you want, open the library and sort.
2. **Use Shift + Enter.** Typing *vault* and pressing Shift + Enter shows every match at once instead of the top three.
3. **Open items in a new tab** with Ctrl/⌘-click on a card so you can compare two or three before choosing.

## Getting in touch

If something is missing from the library, a link has gone stale, or you would like an app reviewed, use the contact button in the header or the social links in the footer. We read them.`;


const comparison = `Not all download sites are built the same way, and the differences matter more than the look of the page. This is a plain side-by-side of App Loka and the kinds of sites people usually end up on when they search for an app or a game — the official stores, classic APK download sites, "modded" download sites, and file-host pages.

The other columns describe **typical** traits, not every site in that group: a clean APK site exists, and so does a sloppy official listing. Treat it as a checklist of things to look at, not as a verdict on a particular address.

![The App Loka library](/blog/site-library.webp)

## The comparison table

|  | **App Loka** | Official stores | APK download sites | "Modded" app sites |
| --- | --- | --- | --- | --- |
| **Who serves the file** | The original source — we host nothing | The store itself | Their own server, often a re-upload | Their own server, patched files |
| **Account needed** | No | Yes (Google / Apple account) | Usually no | Usually no |
| **Trackers and analytics** | None | Store-level profiling and ad IDs | Usually several ad and analytics scripts | Often many, plus aggressive ad networks |
| **IP and visit logs** | Not kept | Kept by the store | Often kept | Often kept |
| **Ads** | One site-wide tag; nothing inside articles or on the action buttons | Promoted placements only | Banner stacks and interstitials | Redirects that fire on every tap |
| **Search** | In-browser, typo-tolerant, Ctrl/⌘ + K, no history stored | Store search, personalised to the account | Basic title search | Basic title search |
| **Ratings** | From this site's own raters; an editorial score is labelled | Store-wide average | Often copied from the store | Inflated, or hidden |
| **The download button** | A plain link to the source, opens in a new tab | In-app install | Several look-alike buttons | Several look-alike buttons |
| **Who checks the link** | A person, before an item goes up | Automated checks plus a policy team | Varies | Rarely |

## Reading the table

### Official stores

The official store is the safest place to get an app, and for a mainstream title it is the right answer. The trade-offs are the ones nobody advertises: an account is required, the store profile follows the device, and anything the store's policy forbids simply is not there — which is exactly why so many people search elsewhere for a tool, a region-locked game or an older version.

### Classic APK download sites

These host the files themselves. That means the file is on their server, they can re-upload it as they like, and the page carrying it has to pay for itself: banner stacks, interstitials, and a download counter padded by bots. Some of them are careful and long-running; most are not.

### "Modded" app sites

The promise is a premium feature for free. The page dresses itself up as a download page but is usually an ad funnel — several buttons, only one of which does anything, and a redirect that fires on every tap. Because the file is patched by someone other than the developer, there is no way for you to check what was changed.

### File-host pages

A link to a file host is not a download page, it is a locker. You get a countdown, a captcha, an offer to "speed up" the transfer, and occasionally the wrong file. Nothing tells you who uploaded it.

### App Loka

App Loka is a **catalogue**, not a host. Each entry is one page with the details we could verify: what the item is, its platform and version, its type, where the link goes, and what other people here rated it. The **Download**, **Website** and **How to use** buttons are plain links that open the original source in a new tab.

Because we do not host files, we cannot scan what you download — and we say so instead of implying otherwise. What we can do is refuse to bury a link under a fake button, and remove an entry when its link stops pointing where it should.

## Where App Loka is weaker

A fair comparison has to include this part too:

- **We cannot promise a link is permanent.** If the source moves the file, the button points at nothing until the entry is updated.
- **The catalogue is small.** It is the list from the channel, not a scraped mirror of a store.
- **The ratings are few.** With no accounts and no sign-up, only a handful of people rate each item, so a 5.0 out of two ratings is not a store-wide score.
- **There is no auto-update.** Nothing here installs or updates an app for you.
- **We do not verify the binary.** We verify the destination, not the file.

## A 30-second test for any download page

Run this on App Loka too — it should pass:

1. **Count the buttons.** One action, one button. Several big "DOWNLOAD" buttons on a page is the classic sign of an ad farm.
2. **Read the destination.** Long-press or hover a button and look at the address. It should be the store or the developer, not a redirect.
3. **Check what it asks you to install first.** A "downloader app" or a browser extension before the file is a red flag.
4. **Look for an account or a card.** A free download that wants either is not free.
5. **Check for tracking scripts.** A page that loads more ad networks than content is using your visit as the product.

## The short version

Use the official store when the app is there and the price is fair. When it is not — a tool the channel covered, a game that left the store, a region-locked release — use a site that tells you plainly where the link goes, and check that destination yourself. That is the only promise App Loka makes.

For the full tour of this site, read [Inside App Loka](/blog/inside-app-loka), and for the wording we hold ourselves to, see the [Terms & Conditions](/terms) and [Privacy Policy](/privacy).`;
export const BUILTIN_POSTS: Blog[] = [
  {
    id: 'app-loka-vs-download-sites',
    title: 'App Loka vs other download sites: an honest comparison',
    slug: 'app-loka-vs-download-sites',
    excerpt: 'A side-by-side table of App Loka and the kinds of sites people end up on instead — official stores, APK sites, modded download pages and file hosts — plus where this site is weaker.',
    image: '/blog/site-library.webp',
    category: 'Comparison',
    tags: 'comparison, App Loka, download sites, safety, table',
    author: 'App Loka',
    publishDate: '2026-12-21',
    seoTitle: 'App Loka vs other download sites: an honest comparison',
    seoDescription: 'App Loka compared with official stores, APK download sites, modded app pages and file hosts: hosting, accounts, tracking, ads, search, ratings and who checks the link.',
    content: comparison,
    contentFormat: 'markdown',
    seoKeywords: 'App Loka comparison, APK sites, download sites, safe download, app library',
    ogImage: '/blog/site-library.webp',
    noindex: false,
    published: true,
    featured: true,
    updatedAt: '2026-12-21T00:00:00.000Z',
    status: 'published',
  },
  {
    id: 'about-app-loka',
    title: 'Inside App Loka: everything this website does',
    slug: BUILTIN_SLUG,
    excerpt: 'The full tour: the three library sections, search that works from your keyboard, how ratings and download counts are worked out, and why we never host the files we list.',
    image: '/blog/site-home.webp',
    category: 'About',
    tags: 'App Loka, about, guide, safety, search, library',
    author: 'App Loka',
    publishDate: '2026-12-22',
    seoTitle: 'Inside App Loka: everything this website does',
    seoDescription: 'A complete tour of App Loka — the library, typo-tolerant in-browser search, ratings and download counts, the no-tracking approach and the security behind the site.',
    content,
    contentFormat: 'markdown',
    seoKeywords: 'App Loka, about, how it works, app library, safe downloads, search',
    ogImage: '/blog/site-home.webp',
    noindex: false,
    published: true,
    featured: true,
    updatedAt: '2026-12-22T00:00:00.000Z',
    status: 'published',
  },
];

/** Slugs owned by the built-in set, so published posts can shadow them. */
export const BUILTIN_SLUGS = new Set(BUILTIN_POSTS.map((p) => p.slug));
