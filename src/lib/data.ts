/**
 * Build-time data access for pages. Loaded once per build process.
 */
import { existsSync, readFileSync } from 'node:fs';
import { withBase } from './base';
import { join } from 'node:path';
import type { Category, Chapter, Dataset, Localised, Surah, Topic, Verse, WordEntry, WordIndex, WordLetter } from '../schemas/processed.ts';
import { LOCALES, type Locale } from '../i18n/config.ts';
import { idSlug } from './text.ts';
import { useT } from '../i18n/ui.ts';
import { entriesByVerse, linkWords, type WordRef } from './word-links.ts';

const dir = join(process.cwd(), 'data/processed');
const dataset = JSON.parse(readFileSync(join(dir, 'dataset.json'), 'utf8')) as Dataset;
const verseList = JSON.parse(readFileSync(join(dir, 'verses.json'), 'utf8')) as Verse[];
const wordIndexFile = join(dir, 'word-index.json');
const wordIndex: WordIndex = existsSync(wordIndexFile) ? JSON.parse(readFileSync(wordIndexFile, 'utf8')) : { letters: [] };
/** Letters of the word index that have been transcribed so far. */
export const wordLetters: WordLetter[] = wordIndex.letters;
const PART_SIZE = 60;
/**
 * A letter's entries in consecutive groups of about 60 references, each built as one fragment (see words/[letter]/[part].astro).
 * An entry with more verses than that (الله has 968) is spread over several fragments of its own, shown one after the other.
 */
export function wordParts(letter: WordLetter): WordEntry[][] {
  const parts: WordEntry[][] = [];
  let size = Infinity;
  for (const e of letter.entries) {
    const keys = [...new Set(e.refs.map((r) => r.key))];
    if (keys.length > PART_SIZE) {
      // Repeated references to a verse stay together.
      for (let i = 0; i < keys.length; i += PART_SIZE) {
        const chunk = new Set(keys.slice(i, i + PART_SIZE));
        parts.push([{ ...e, refs: e.refs.filter((r) => chunk.has(r.key)) }]);
      }
      size = Infinity;
      continue;
    }
    if (size + keys.length > PART_SIZE) { parts.push([]); size = 0; }
    parts.at(-1)!.push(e);
    size += keys.length;
  }
  return parts;
}
const byVerse = entriesByVerse(wordLetters);
const linkCache = new Map<string, Map<number, WordRef[]>>();
/** Words of a verse (positions) that have an entry in the word index. */
export function verseWordLinks(key: string): Map<number, WordRef[]> {
  let links = linkCache.get(key);
  if (!links) {
    const arabic = verseByKey.get(key)?.arabic;
    links = arabic ? linkWords(arabic, byVerse.get(key) ?? []) : new Map();
    linkCache.set(key, links);
  }
  return links;
}
/** The 28 letters of the index, in the book's order (al-Fihris al-Jāmiʿ, vols 6–8). */
export const ARABIC_LETTERS = ['ا', 'ب', 'ت', 'ث', 'ج', 'ح', 'خ', 'د', 'ذ', 'ر', 'ز', 'س', 'ش', 'ص', 'ض', 'ط', 'ظ', 'ع', 'غ', 'ف', 'ق', 'ك', 'ل', 'م', 'ن', 'ه', 'و', 'ي'];

export const meta = dataset.meta;
export const chapters: Chapter[] = dataset.chapters;
export const categories: Category[] = dataset.categories;
export const topics: Topic[] = dataset.topics;
export const verses: Verse[] = verseList;

export const chapterById = new Map(chapters.map((c) => [c.id, c]));
export const categoryById = new Map(categories.map((c) => [c.id, c]));
export const topicById = new Map(topics.map((t) => [t.id, t]));
export const verseByKey = new Map(verses.map((v) => [v.key, v]));
export const surahByNumber = new Map<number, Surah>(dataset.surahs.map((s) => [s.number, s]));

/** Title in the locale's language, or null (never a machine translation). */
export function localTitle(title: Localised, locale: Locale): string | null {
  for (const l of LOCALES[locale].titleLangs) if (title[l]) return title[l]!;
  return null;
}

/** Title with explicit fallback info so the UI can show it transparently. */
export function displayTitle(title: Localised, locale: Locale): { text: string; lang: string; fallback: boolean } {
  const own = localTitle(title, locale);
  if (own) return { text: own, lang: LOCALES[locale].htmlLang, fallback: false };
  const any = title.en ?? title.ur ?? title.ar ?? '';
  const lang = title.en ? 'en' : title.ur ? 'ur' : 'ar';
  return { text: any, lang, fallback: true };
}

// ---------- URLs ----------
export const url = {
  home: (l: Locale) => withBase(`/${l}/`),
  about: (l: Locale) => withBase(`/${l}/about/`),
  search: (l: Locale) => withBase(`/${l}/search/`),
  chapters: (l: Locale) => withBase(`/${l}/chapters/`),
  chapter: (l: Locale, c: Chapter) => withBase(`/${l}/chapters/${idSlug(c.id, c.slug)}/`),
  category: (l: Locale, c: Category) => withBase(`/${l}/categories/${idSlug(c.id, c.slug)}/`),
  topic: (l: Locale, t: Topic) => withBase(`/${l}/topics/${idSlug(t.id, t.slug)}/`),
  words: (l: Locale) => withBase(`/${l}/words/`),
  wordLetter: (l: Locale, n: number) => withBase(`/${l}/words/${n}/`),
  verse: (l: Locale, key: string) => withBase(`/${l}/verses/${key.replace(':', '/')}/`),
};

// ---------- Navigation helpers ----------
export function siblings<T>(list: T[], item: T): { prev: T | null; next: T | null } {
  const i = list.indexOf(item);
  return { prev: i > 0 ? list[i - 1]! : null, next: i >= 0 && i < list.length - 1 ? list[i + 1]! : null };
}

/** Preview of a chapter's contents (first category or topic titles) — real data, used while titles are pending. */
export function chapterPreview(c: Chapter, locale: Locale, max = 3): string[] {
  const items = [...c.directTopicIds.map((id) => topicById.get(id)!.title), ...c.categoryIds.map((id) => categoryById.get(id)!.title)];
  return items.slice(0, max).map((t) => displayTitle(t, locale).text);
}

/** Chapter title: verified title from config, otherwise "Chapter N" (never invented). */
export function chapterTitle(c: Chapter, locale: Locale): { text: string; pending: boolean } {
  if (c.titleVerified) {
    // Verified titles exist in en/ar (printed English edition); Urdu falls back to the Arabic title.
    const own = localTitle(c.title, locale) ?? (locale === 'ur' ? c.title.ar : null) ?? c.title.en ?? c.title.ar;
    if (own) return { text: own, pending: false };
  }
  return { text: `${useT(locale).t('chapter.word')} ${c.id}`, pending: true };
}

/** Verified chapter title only (null while pending) — use where a "Chapter N" label adds nothing. */
export function verifiedChapterTitle(c: Chapter, locale: Locale): string | null {
  const t = chapterTitle(c, locale);
  return t.pending ? null : t.text;
}

/**
 * What a chapter contains, as real titled links, in book order: the topics that open the chapter
 * before its first section (if any), then its sections. `num` is the section's position.
 */
export function chapterChildren(c: Chapter, locale: Locale) {
  const topics = c.directTopicIds.map((id) => { const tp = topicById.get(id)!; return { kind: 'topic' as const, num: 0, href: url.topic(locale, tp), title: displayTitle(tp.title, locale), alt: tp.title.ar, count: tp.verses.length }; });
  const sections = c.categoryIds.map((id, i) => { const g = categoryById.get(id)!; return { kind: 'category' as const, num: i + 1, href: url.category(locale, g), title: displayTitle(g.title, locale), alt: g.title.ar, count: g.topicIds.length }; });
  return [...topics, ...sections];
}

/** All locale × item combinations for getStaticPaths. */
export function perLocale<T>(items: T[], locales: Locale[], fn: (item: T, l: Locale) => { params: Record<string, string>; props: Record<string, unknown> }) {
  return locales.flatMap((l) => items.map((it) => fn(it, l)));
}
