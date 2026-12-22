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

This is a single-page app deployed as Workers Static Assets (`wrangler.toml` points `[assets]` at `./dist` with an SPA fallback, so client routes like `/apps` or `/item/<id>` survive a hard reload). `vite.config.ts` uses `defineStaticConfig` from `@webdiy/starter-vite-preset/static`, which keeps the WebDIY preview working.

## Notes from the import

- The app originally came from Zite. Its hosted image uploader (`zitejs/upload`, admin-only) is aliased to `src/lib/zite-upload-shim.ts`, which fails with a message the admin UI already handles — paste an image URL instead.
- `sw.js` (a third-party ad service worker, never registered by the app) was not brought over.
- `/sitemap.xml` and `/robots.txt` were Vercel serverless functions in `api/`; they were not brought over because static hosting has no function runtime. They can be served from a Worker route if needed later.
