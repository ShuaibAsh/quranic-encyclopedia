# Deployment (not done — requires approval)

1. Choose the production domain; build with `SITE_URL=https://… npm run build`.
2. Set `site.productionUrl` and `site.publicRelease = true` in `src/config/site.ts` (removes `noindex`, enables robots/sitemap).
3. Upload `dist/` to a static host.

Host limits to check: the build contains **~41,800 files** (25,000 pages + Pagefind fragments).
- Cloudflare Pages: 20,000 files per deployment on the free plan → not sufficient as-is.
- Cloudflare Workers static assets: 20,000 (free) / 100,000 (paid) files.
- Netlify, Vercel, GitHub Pages, or any server/CDN serving a folder: no comparable file-count limit at this size (verify current terms).

Recommended headers: `Content-Security-Policy` (self only), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`,
long cache for `/_astro/*` and `/pagefind/*`. Keep staging deployments `noindex`.
