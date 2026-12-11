/**
 * Per-locale lightweight search index (titles only + indexed verse keys).
 * Entry: [type, href, title, subtitle, normalisedKeys, verseCount]
 */
import type { APIRoute } from 'astro';
import { LOCALE_CODES, type Locale } from '../../i18n/config';
import { useT } from '../../i18n/ui';
import { categories, categoryById, chapterById, chapterTitle, verifiedChapterTitle, chapters, displayTitle, topics, url, verses } from '../../lib/data';
import { normalizeForSearch } from '../../lib/normalize';
import type { Localised } from '../../schemas/processed';

export function getStaticPaths() {
  return LOCALE_CODES.map((locale) => ({ params: { locale } }));
}

const keysOf = (title: Localised, extra = '') => normalizeForSearch([title.en, title.ur, title.ar, extra].filter(Boolean).join(' '));

export const GET: APIRoute = ({ params }) => {
  const l = params.locale as Locale;
  const entries: [string, string, string, string, string, number][] = [];
  for (const c of chapters) {
    const ct = chapterTitle(c, l).text;
    entries.push(['c', url.chapter(l, c), ct, '', keysOf(c.title, ct), c.topicCount]);
  }
  for (const g of categories) {
    entries.push(['g', url.category(l, g), displayTitle(g.title, l).text, (verifiedChapterTitle(chapterById.get(g.chapterId)!, l) ?? useT(l).n('count.topics', g.topicIds.length)), keysOf(g.title), g.topicIds.length]);
  }
  for (const t of topics) {
    const parent = t.categoryId ? displayTitle(categoryById.get(t.categoryId)!.title, l).text : chapterTitle(chapterById.get(t.chapterId)!, l).text;
    entries.push(['t', url.topic(l, t), displayTitle(t.title, l).text, parent, keysOf(t.title), t.verses.length]);
  }
  return new Response(JSON.stringify({ entries, verses: verses.map((v) => v.key) }), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
