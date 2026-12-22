import path from 'node:path';
import { defineConfig } from '@webdiy/starter-vite-preset';
import react from '@vitejs/plugin-react';

/*
 * App Loka — Vite + React frontend with a small Hono Worker in front of it.
 * The frontend is a single-page app (content comes from Firebase); the Worker
 * adds security headers, a health route and a generated sitemap, then hands
 * every other request to the static assets.
 */
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
      // The downloaded app used Zite's hosted uploader in its admin area. On
      // WebDIY there is no Zite runtime, so the hook throws and the admin UI
      // falls back to pasting an image URL (its existing catch path).
      'zitejs/upload': path.resolve(import.meta.dirname, './src/lib/zite-upload-shim.ts'),
    },
  },
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-router-dom',
      '@tanstack/react-query',
      'sonner',
      'firebase/app',
      'firebase/firestore',
      'firebase/auth',
    ],
  },
});
