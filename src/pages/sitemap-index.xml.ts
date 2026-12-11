/** Sitemap index — one sitemap per locale. Absolute URLs use SITE_URL (astro.config.mjs). */
import type { APIRoute } from 'astro';
import { LOCALE_CODES } from '../i18n/config';
import { withBase } from '../lib/base';

export const GET: APIRoute = ({ site }) => {
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${LOCALE_CODES.map((l) => `  <sitemap><loc>${new URL(withBase(`/sitemap-${l}.xml`), site).href}</loc></sitemap>`).join('\n')}
</sitemapindex>`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
