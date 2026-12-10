import type { APIRoute } from 'astro';
import { site } from '../config/site';

export const GET: APIRoute = () => {
  const body = site.publicRelease && site.productionUrl
    ? `User-agent: *\nAllow: /\nSitemap: ${new URL('/sitemap-index.xml', site.productionUrl).href}\n`
    : 'User-agent: *\nDisallow: /\n';
  return new Response(body, { headers: { 'Content-Type': 'text/plain' } });
};
