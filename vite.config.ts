import path from 'node:path';
import { defineStaticConfig } from '@webdiy/starter-vite-preset/static';
import react from '@vitejs/plugin-react';

/*
 * App Loka — a single-page Vite app backed by Firebase (Firestore + Auth).
 * No Worker code: it deploys as static assets, so it uses the static layer of
 * the WebDIY preset, which applies the preview-proxy invariants (any Host,
 * fixed port, hot updates over the page origin).
 */
export default defineStaticConfig({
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
      'lucide-react',
      'sonner',
      'firebase/app',
      'firebase/firestore',
      'firebase/auth',
    ],
  },
});
