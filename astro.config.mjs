// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// Production URL is not confirmed yet (see src/config/site.ts). Sitemaps will be
// generated once SITE_URL is set at build time.
const SITE_URL = process.env.SITE_URL;

export default defineConfig({
  site: SITE_URL || 'http://localhost:4321',
  // '/quranenc' on GitHub Pages (BASE_PATH), '/' locally.
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'always',
  // Load the next page while the pointer hovers / the finger touches a link: navigation feels instant.
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  build: { format: 'directory', concurrency: 4 },
  // Scripts stay in shared files instead of being repeated in each of the ~26,000 pages.
  vite: { plugins: [tailwindcss()], build: { assetsInlineLimit: 0 } },
});
