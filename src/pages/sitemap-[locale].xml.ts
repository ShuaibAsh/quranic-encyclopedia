/** Per-locale sitemap with reciprocal hreflang alternates (all pages exist in every locale). */
import type { APIRoute } from 'astro';
import { DEFAULT_LOCALE, LOCALES, LOCALE_CODES, type Locale } from '../i18n/config';
import { categories, chapters, topics, url, verses } from '../lib/data';

export function getStaticPaths() {
  return LOCALE_CODES.map((locale) => ({ params: { locale } }));
}

export const GET: APIRoute = ({ params, site }) => {
  const l = params.locale as Locale;
  const paths: ((x: Locale) => string)[] = [
    (x) => url.home(x),
    (x) => url.chapters(x),
    (x) => url.about(x),
    ...chapters.map((c) => (x: Locale) => url.chapter(x, c)),
    ...categories.map((g) => (x: Locale) => url.category(x, g)),
    ...topics.map((t) => (x: Locale) => url.topic(x, t)),
    ...verses.map((v) => (x: Locale) => url.verse(x, v.key)),
  ];
  const abs = (p: string) => new URL(p, site).href;
  const entries = paths.map((p) => {
    const alts = LOCALE_CODES.map((x) => `<xhtml:link rel="alternate" hreflang="${LOCALES[x].htmlLang}" href="${abs(p(x))}"/>`).join('');
    return `<url><loc>${abs(p(l))}</loc>${alts}<xhtml:link rel="alternate" hreflang="x-default" href="${abs(p(DEFAULT_LOCALE))}"/></url>`;
  });
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join('\n')}
</urlset>`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
