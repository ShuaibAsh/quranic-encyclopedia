/** Installed app ("Add to Home Screen"): one manifest per language, so it opens in the reader's language. */
import type { APIRoute } from 'astro';
import { LOCALES, LOCALE_CODES, type Locale } from '../../i18n/config';
import { useT } from '../../i18n/ui';
import { site } from '../../config/site';
import { withBase } from '../../lib/base';
import { url } from '../../lib/data';

export function getStaticPaths() {
  return LOCALE_CODES.map((locale) => ({ params: { locale } }));
}
export const GET: APIRoute = ({ params }) => {
  const locale = params.locale as Locale;
  const { t } = useT(locale);
  const name = locale === 'ur' ? site.nameUr : locale === 'ar' ? site.nameAr : site.name;
  const icon = (file: string, sizes: string, purpose: string) => ({ src: withBase(`/icons/${file}`), sizes, type: 'image/png', purpose });
  return new Response(JSON.stringify({
    id: url.home(locale), name, short_name: name, description: t('home.subtitle'),
    lang: LOCALES[locale].htmlLang, dir: LOCALES[locale].dir,
    start_url: url.home(locale), scope: withBase('/'), display: 'standalone',
    background_color: '#ffffff', theme_color: '#ffffff',
    icons: [icon('icon-192.png', '192x192', 'any'), icon('logo-512.png', '512x512', 'any'), icon('maskable-512.png', '512x512', 'maskable')],
    shortcuts: [
      { name: t('nav.search'), url: url.search(locale) },
      { name: t('nav.words'), url: url.words(locale) },
      { name: t('bookmarks.title'), url: withBase(`/${locale}/bookmarks/`) },
    ],
  }), { headers: { 'Content-Type': 'application/manifest+json; charset=utf-8' } });
};
