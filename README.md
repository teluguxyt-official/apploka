# App Loka

Companion website for the App Loka YouTube channel — a curated library of apps, games, products and guides.

Built with Vite, React 18 and TypeScript, styled with Tailwind CSS and shadcn/ui, and backed by Firebase (Firestore + Auth) for content and analytics. All content lives in the channel's Firebase project (the public web config is in `src/lib/firebase.ts`); the public site subscribes to Firestore and updates live. The control panel is at `/weback30` behind Google sign-in and the Firestore allowlist.

## Commands

```bash
pnpm install     # install dependencies
pnpm dev         # local development server
pnpm build       # type-check and build to dist/
pnpm check       # type-check only (tsc -b)
pnpm preview     # serve the production build
```

## Deploying on WebDIY

The app is a Vite + React single-page app with a small Hono Worker in front of it (`src/server/index.ts`), built and deployed as one unit via `@cloudflare/vite-plugin`. `vite.config.ts` uses `defineConfig` from `@webdiy/starter-vite-preset`, and `wrangler.toml` points `main` at the Worker and `[assets]` at `./dist/client` with an SPA fallback, so client routes like `/apps` or `/item/<id>` survive a hard reload.

The Worker adds the security headers (CSP, HSTS, nosniff, referrer and permissions policies), serves `/api/health` and a generated `/sitemap.xml`, marks `/weback30` as `noindex`, and keeps no logs, IP addresses or request records.

## Admin panel

`/weback30` — sign in with an approved Google account (the `admins` collection in Firestore).

## Notes from the import

- The app originally came from Zite. Its hosted image uploader (`zitejs/upload`, admin-only) is aliased to `src/lib/zite-upload-shim.ts`, which fails with a message the admin UI already handles — paste an image URL instead.
- `sw.js` (a third-party ad service worker, never registered by the app) was not brought over.
- Visitor tracking (the Firestore `events` collection and per-item click counters) was removed: the site stores nothing about who visits or what they search.
- `/sitemap.xml` is now served by the Worker (static pages plus published listings and posts). `robots.txt` is answered by the WebDIY platform on `website.diy` addresses.
