/**
 * Deterministic import: data/raw/quranic_encyclopedia_offline.zip → data/processed/*.json
 *
 *  - Safe extraction (entry names are checked against a strict pattern before extracting).
 *  - Every source file is validated with Zod.
 *  - Order of chapters, categories, topics and verse associations is preserved.
 *  - Quranic Arabic text is copied byte-for-byte; translations only get entity decoding and <br> → newline.
 *  - Anomalies are recorded in data/processed/issues.json, never silently corrected.
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { SOURCE_FILE_PATTERN, SourceCategoryFileSchema, type SourceCategoryFile } from '../src/schemas/source.ts';
import type { Category, Chapter, Dataset, Surah, Topic, Verse, WordEntry, WordIndex, WordLetter } from '../src/schemas/processed.ts';
import { headwordHits, matchHeadword, normalizeForSearch } from '../src/lib/normalize.ts';
import { AYAH_COUNTS, isValidVerse, verseKey } from '../src/lib/quran.ts';
import { cleanTitle, cleanTranslation, slugify } from '../src/lib/text.ts';

const ROOT = resolve(import.meta.dirname, '..');
const ZIP = join(ROOT, 'data/raw/quranic_encyclopedia_offline.zip');
const EXTRACT_DIR = join(ROOT, 'data/raw/extracted');
const OUT_DIR = join(ROOT, 'data/processed');
const CHAPTER_TITLES = join(ROOT, 'src/config/chapter-titles.json');
const SUPPLEMENT = join(ROOT, 'data/raw/supplement/topics.json');
const VERSE_NOTES = join(ROOT, 'data/raw/supplement/verse-notes.json');
const VERSE_ADDITIONS = join(ROOT, 'data/raw/supplement/verse-additions.json');

type Issue = { type: string; detail: string; where?: string };
const issues: Issue[] = [];
const issue = (type: string, detail: string, where?: string) => issues.push({ type, detail, where });

// ---------- 1. Safe extraction ----------
if (!existsSync(ZIP)) {
  console.error(`Source archive not found: ${ZIP}`);
  process.exit(1);
}
const sourceSha256 = createHash('sha256').update(readFileSync(ZIP)).digest('hex');
const entries = execFileSync('unzip', ['-Z1', ZIP], { encoding: 'utf8' }).split('\n').filter(Boolean);
for (const name of entries) {
  if (!SOURCE_FILE_PATTERN.test(name)) {
    console.error(`Refusing to extract unexpected archive entry: ${JSON.stringify(name)}`);
    process.exit(1);
  }
}
rmSync(EXTRACT_DIR, { recursive: true, force: true });
mkdirSync(EXTRACT_DIR, { recursive: true });
execFileSync('unzip', ['-q', '-o', ZIP, '-d', EXTRACT_DIR]);

// ---------- 2. Read & validate ----------
type FileEntry = { chapterNo: number; catNo: number; file: string; data: SourceCategoryFile };
const files: FileEntry[] = readdirSync(EXTRACT_DIR)
  .filter((f) => SOURCE_FILE_PATTERN.test(f))
  .map((file) => {
    const m = file.match(SOURCE_FILE_PATTERN)!;
    const raw = JSON.parse(readFileSync(join(EXTRACT_DIR, file), 'utf8'));
    const parsed = SourceCategoryFileSchema.safeParse(raw);
    if (!parsed.success) {
      console.error(`Schema error in ${file}:`, parsed.error.issues.slice(0, 5));
      process.exit(1);
    }
    return { chapterNo: Number(m[1]), catNo: Number(m[2]), file, data: parsed.data };
  })
  // Source order: chapter number, then category number from the file name.
  .sort((a, b) => a.chapterNo - b.chapterNo || a.catNo - b.catNo);

// ---------- 3. Normalise ----------
const chapterTitles: Record<string, { ar?: string; en?: string; ur?: string; verified?: boolean }> = existsSync(CHAPTER_TITLES)
  ? JSON.parse(readFileSync(CHAPTER_TITLES, 'utf8'))
  : {};

const chapters = new Map<number, Chapter>();
const categories: Category[] = [];
const topics: Topic[] = [];
const verses = new Map<string, Verse>();
const surahs = new Map<number, Surah>();
const seenTopicIds = new Set<number>();
let associations = 0;

for (const { chapterNo, catNo, file, data } of files) {
  let chapter = chapters.get(chapterNo);
  if (!chapter) {
    const t = chapterTitles[String(chapterNo)] ?? {};
    chapter = {
      id: chapterNo,
      order: chapters.size + 1,
      title: { ...(t.ar && { ar: t.ar }), ...(t.en && { en: t.en }), ...(t.ur && { ur: t.ur }) },
      titleVerified: Boolean(t.verified && (t.en || t.ur || t.ar)),
      categoryIds: [],
      directTopicIds: [],
      topicCount: 0,
      slug: slugify(t.verified ? t.en : ''),
    };
    chapters.set(chapterNo, chapter);
  }

  const isFullChapter = data.cat_id === 0;
  if (!isFullChapter && data.cat_id !== catNo) issue('category-id-mismatch', `cat_id ${data.cat_id} ≠ file number ${catNo}`, file);

  let category: Category | null = null;
  if (!isFullChapter) {
    const title = {
      ...(cleanTitle(data.cat_name_arabic) && { ar: cleanTitle(data.cat_name_arabic)! }),
      ...(cleanTitle(data.cat_name_english) && { en: cleanTitle(data.cat_name_english)! }),
      ...(cleanTitle(data.cat_name_urdu) && { ur: cleanTitle(data.cat_name_urdu)! }),
    };
    for (const l of ['ar', 'en', 'ur'] as const) if (!title[l]) issue('missing-category-title', `language ${l}`, file);
    category = { id: data.cat_id, chapterId: chapterNo, order: categories.length + 1, title, topicIds: [], slug: slugify(title.en) };
    categories.push(category);
    chapter.categoryIds.push(category.id);
  }

  if (data.topics.length === 0) issue('empty-category', 'category has no topics', file);

  for (const st of data.topics) {
    if (seenTopicIds.has(st.topic_id)) issue('duplicate-topic-id', `topic ${st.topic_id}`, file);
    seenTopicIds.add(st.topic_id);

    const title = {
      ...(cleanTitle(st.topic_name_arabic) && { ar: cleanTitle(st.topic_name_arabic)! }),
      ...(cleanTitle(st.topic_name_english) && { en: cleanTitle(st.topic_name_english)! }),
      ...(cleanTitle(st.topic_name_urdu) && { ur: cleanTitle(st.topic_name_urdu)! }),
    };
    for (const l of ['ar', 'en', 'ur'] as const) if (!title[l]) issue('missing-topic-title', `topic ${st.topic_id}, language ${l}`, file);
    if (st.references.length === 0) issue('topic-without-verses', `topic ${st.topic_id}`, file);

    const topic: Topic = {
      id: st.topic_id,
      chapterId: chapterNo,
      categoryId: category?.id ?? null,
      order: topics.length + 1,
      title,
      verses: [],
      slug: slugify(title.en),
    };

    const inTopic = new Set<string>();
    for (const r of st.references) {
      associations++;
      if (!isValidVerse(r.sura_no, r.ayat_no)) {
        issue('invalid-verse-reference', `${r.sura_no}:${r.ayat_no} in topic ${st.topic_id}`, file);
        continue;
      }
      const key = verseKey(r.sura_no, r.ayat_no);
      if (inTopic.has(key)) issue('duplicate-verse-in-topic', `${key} appears more than once in topic ${st.topic_id} (preserved)`, file);
      inTopic.add(key);
      topic.verses.push(key);

      const arabic = r.ar_text_erab.trim() ? r.ar_text_erab : null;
      const en = cleanTranslation(r.en_text);
      const ur = cleanTranslation(r.ur_text);
      const existing = verses.get(key);
      if (!existing) {
        if (!arabic) issue('missing-arabic-text', `verse ${key} (topic ${st.topic_id})`, file);
        if (!en) issue('missing-translation', `verse ${key} en`, file);
        if (!ur) issue('missing-translation', `verse ${key} ur`, file);
        verses.set(key, { key, surah: r.sura_no, ayah: r.ayat_no, arabic, translations: { en, ur }, topicIds: [topic.id] });
      } else {
        if (existing.arabic !== arabic && arabic) {
          if (existing.arabic === null) existing.arabic = arabic;
          else issue('verse-text-variant', `different Arabic text for ${key}`, file);
        }
        if (existing.translations.en !== en && en) issue('verse-text-variant', `different English text for ${key}`, file);
        if (existing.translations.ur !== ur && ur) issue('verse-text-variant', `different Urdu text for ${key}`, file);
        if (!existing.topicIds.includes(topic.id)) existing.topicIds.push(topic.id);
      }

      const sName = { number: r.sura_no, nameAr: r.sura_arname.trim(), nameEn: r.sura_enname.trim(), ayahCount: AYAH_COUNTS[r.sura_no - 1]! };
      const s = surahs.get(r.sura_no);
      if (!s) surahs.set(r.sura_no, sName);
      else if (s.nameAr !== sName.nameAr || s.nameEn !== sName.nameEn) issue('surah-name-variant', `surah ${r.sura_no}`, file);
    }

    topics.push(topic);
    chapter.topicCount++;
    if (category) category.topicIds.push(topic.id);
    else chapter.directTopicIds.push(topic.id);
  }
}

// ---------- 3b. Supplement: topics missing from the source, transcribed from the printed edition ----------
// Topic IDs are the book's continuous topic numbers, so each supplement topic is placed right after topic id − 1.
// Verses absent from the source get an entry with null text (shown as missing, never fetched elsewhere).
type SupplementVerse = { surah: number; from: number; to: number; status: string; printed?: string };
type SupplementTopic = {
  id: number;
  chapterId: number;
  categoryId: number | null;
  title: { en: string; ar: string; ur?: string };
  // edition: 'en' (default) = English edition vols II–V; 'ur' = Urdu edition, continuous page numbers.
  source: { volume: number; page: number; edition?: 'en' | 'ur' };
  verses: SupplementVerse[];
};
// Standard surah names for surahs the source never cites (recorded as an issue).
const SURAH_NAMES: Record<number, { nameAr: string; nameEn: string }> = { 106: { nameAr: 'قريش', nameEn: 'Quraysh' } };
let supplementCount = 0;
if (existsSync(SUPPLEMENT)) {
  const sup: SupplementTopic[] = JSON.parse(readFileSync(SUPPLEMENT, 'utf8')).topics;
  const where = 'supplement/topics.json';
  for (const st of [...sup].sort((a, b) => a.id - b.id)) {
    if (seenTopicIds.has(st.id)) {
      issue('duplicate-topic-id', `supplement topic ${st.id} already in source (skipped)`, where);
      continue;
    }
    const chapter = chapters.get(st.chapterId);
    const category = st.categoryId === null ? null : categories.find((c) => c.id === st.categoryId);
    if (!chapter || (st.categoryId !== null && (!category || category.chapterId !== st.chapterId))) {
      console.error(`Supplement topic ${st.id}: unknown chapter/section ${st.chapterId}/${st.categoryId}`);
      process.exit(1);
    }
    const title: Topic['title'] = { ar: st.title.ar, en: st.title.en, ...(st.title.ur ? { ur: st.title.ur } : {}) };
    const topic: Topic = {
      id: st.id,
      chapterId: st.chapterId,
      categoryId: st.categoryId,
      order: 0,
      title,
      verses: [],
      slug: slugify(title.en),
      printed: { volume: st.source.volume, page: st.source.page, ...(st.source.edition === 'ur' ? { edition: 'ur' as const } : {}) },
    };
    issue('supplement-topic', `topic ${st.id} transcribed from the printed ${st.source.edition === 'ur' ? 'Urdu' : 'English'} edition, vol. ${st.source.volume} p. ${st.source.page}`, where);
    if (!st.title.ur) issue('missing-topic-title', `topic ${st.id}, language ur`, where);
    for (const v of st.verses) {
      if (!isValidVerse(v.surah, v.from) || !isValidVerse(v.surah, v.to) || v.to < v.from) {
        console.error(`Supplement topic ${st.id}: invalid reference ${v.surah}:${v.from}-${v.to}`);
        process.exit(1);
      }
      const ref = `${v.surah}:${v.from}${v.to !== v.from ? `-${v.to}` : ''}`;
      if (v.status === 'corrected') issue('supplement-reference-corrected', `topic ${st.id}: printed [${v.printed}] read as [${ref}]`, where);
      if (v.status === 'printed') issue('supplement-reference-unconfirmed', `topic ${st.id}: [${ref}] kept as printed, weak match with the source translation`, where);
      for (let a = v.from; a <= v.to; a++) {
        const key = verseKey(v.surah, a);
        associations++;
        topic.verses.push(key);
        const existing = verses.get(key);
        if (existing) {
          if (!existing.topicIds.includes(topic.id)) existing.topicIds.push(topic.id);
        } else {
          issue('verse-not-in-source', `verse ${key} (supplement topic ${st.id}): no text in source`, where);
          verses.set(key, { key, surah: v.surah, ayah: a, arabic: null, translations: { en: null, ur: null }, topicIds: [topic.id] });
        }
        if (!surahs.has(v.surah)) {
          const n = SURAH_NAMES[v.surah];
          if (!n) {
            console.error(`Supplement topic ${st.id}: no name for surah ${v.surah}`);
            process.exit(1);
          }
          issue('surah-name-supplied', `surah ${v.surah} is not in the source; standard name used`, where);
          surahs.set(v.surah, { number: v.surah, ...n, ayahCount: AYAH_COUNTS[v.surah - 1]! });
        }
      }
    }
    // Placed after the nearest lower topic number present (a few book numbers have no topic at all).
    const prevId = Math.max(...[...seenTopicIds].filter((id) => id < st.id));
    const at = topics.findIndex((t) => t.id === prevId);
    topics.splice(at + 1, 0, topic);
    chapter.topicCount++;
    const list = category ? category.topicIds : chapter.directTopicIds;
    // After the nearest lower number in the same list; at the start when there is none.
    const lower = list.filter((id) => id < st.id);
    list.splice(lower.length ? list.indexOf(Math.max(...lower)) + 1 : 0, 0, topic.id);
    seenTopicIds.add(st.id);
    supplementCount++;
  }
}

// Verses printed under an existing topic but missing from it in the source. They exist in the
// verse data already; they are inserted in canonical order, like the topic's other verses.
let addedCount = 0;
if (existsSync(VERSE_ADDITIONS)) {
  type Addition = { topicId: number; verses: string[]; printed: string; source: { volume: number; page: number } };
  const adds: Addition[] = JSON.parse(readFileSync(VERSE_ADDITIONS, 'utf8')).additions;
  const cmp = (a: string, b: string) => { const [sa, aa] = a.split(':').map(Number); const [sb, ab] = b.split(':').map(Number); return sa! - sb! || aa! - ab!; };
  for (const ad of adds) {
    const topic = topics.find((t) => t.id === ad.topicId);
    if (!topic) {
      console.error(`Verse addition: unknown topic ${ad.topicId}`);
      process.exit(1);
    }
    for (const key of ad.verses) {
      let v = verses.get(key);
      if (!v) {
        // Cited by the book but absent from the source: entry with null text, shown as missing.
        const [surah, ayah] = key.split(':').map(Number) as [number, number];
        if (!isValidVerse(surah, ayah)) {
          console.error(`Verse addition: invalid verse ${key}`);
          process.exit(1);
        }
        issue('verse-not-in-source', `verse ${key} (added to topic ${ad.topicId}): no text in source`, 'supplement/verse-additions.json');
        v = { key, surah, ayah, arabic: null, translations: { en: null, ur: null }, topicIds: [] };
        verses.set(key, v);
      }
      if (topic.verses.includes(key)) {
        issue('verse-addition-redundant', `${key} already in topic ${topic.id}`, 'supplement/verse-additions.json');
        continue;
      }
      const at = topic.verses.findIndex((k) => cmp(k, key) > 0);
      topic.verses.splice(at < 0 ? topic.verses.length : at, 0, key);
      if (!v.topicIds.includes(topic.id)) v.topicIds.push(topic.id);
      associations++;
      addedCount++;
    }
    topic.added = { verses: ad.verses, volume: ad.source.volume, page: ad.source.page };
    issue('supplement-verse-added', `topic ${topic.id}: ${ad.verses.join(', ')} added from the printed edition ${ad.printed}, vol. ${ad.source.volume} p. ${ad.source.page}`, 'supplement/verse-additions.json');
  }
}

if (supplementCount || addedCount) {
  // Global order and the verse reverse index follow encyclopedia order.
  topics.forEach((t, i) => (t.order = i + 1));
  const orderOf = new Map(topics.map((t) => [t.id, t.order]));
  for (const v of verses.values()) v.topicIds.sort((a, b) => orderOf.get(a)! - orderOf.get(b)!);
}

// ---------- Footnotes printed under verses (absent from the source archive, which only keeps their marks) ----------
let noteCount = 0;
if (existsSync(VERSE_NOTES)) {
  const raw: { notes: ({ verse: string } & NonNullable<Verse['notes']>)[] } = JSON.parse(readFileSync(VERSE_NOTES, 'utf8'));
  for (const { verse: key, ...notes } of raw.notes) {
    const v = verses.get(key);
    if (!v) { issue('verse-note-unknown-verse', `note for ${key}: verse not in the data`, 'supplement/verse-notes.json'); continue; }
    v.notes = notes;
    for (const l of ['en', 'ur'] as const) for (const n of notes[l] ?? []) {
      noteCount++;
      if (n.mark && !v.translations[l]?.includes(n.mark)) issue('verse-note-mark', `${key} (${l}): mark ${n.mark} not in the translation`, 'supplement/verse-notes.json');
    }
  }
}

// Chapters without verified titles are a documented, known limitation.
for (const c of chapters.values()) if (!c.titleVerified) issue('missing-chapter-title', `chapter ${c.id}: title not present in source archive`);

// ---------- 3c. Word index (git-ignored data/raw/index/*.json) ----------
const INDEX_DIR = join(ROOT, 'data/raw/index');
const wordIndex: WordIndex = { letters: [] };
if (existsSync(INDEX_DIR)) {
  type RawLetter = { letter: { number: number; char: string; title: string }; source?: WordLetter['source']; sourceEn?: WordLetter['sourceEn']; sourceEnMore?: WordLetter['sourceEnMore']; entries: { page?: number; pageEn?: number; volumeEn?: number; rasm: string; alsoWritten?: string[]; ar?: string; count: number; meaning: { en?: string; ur?: string }; refs: string[]; corrected?: { ref: string; printed: string }[]; renumbered?: { ref: string; printed: string }[] }[] };
  const PAUSE = /[\u06D6-\u06DC]/g; // waqf marks belong to the verse position, not to the word
  const dropAlif = (s: string) => s.replace(/ا/g, '');
  // Vowels only, in one spelling: tells homographs apart (رَبِّ / رُبَّ). `ar` is an unproofread reading; it only ranks source tokens.
  const vowels = (s: string) => [...s.normalize('NFD').replace(/ٰ/g, '\u064E').replace(/ٖ/g, '\u0650').replace(/ٗ/g, '\u064F').matchAll(/([ء-يٱ-ۓ])([ً-ِّ]*)/gu)]
    .map((m) => normalizeForSearch(m[1]!).replace('ا', '') + [...m[2]!].sort().join('')).filter(Boolean);
  const distance = (a: string[], b: string[]) => {
    let row = b.map((_, j) => j + 1);
    a.forEach((x, i) => {
      let diag = i, left = i + 1;
      row = row.map((up, j) => { const v = Math.min(diag + (x === b[j] ? 0 : 1), up + 1, left + 1); diag = up; left = v; return v; });
    });
    return b.length ? row[b.length - 1]! : a.length;
  };
  for (const file of readdirSync(INDEX_DIR).filter((f) => f.endsWith('.json')).sort()) {
    const raw: RawLetter = JSON.parse(readFileSync(join(INDEX_DIR, file), 'utf8'));
    const entries: WordEntry[] = raw.entries.map((e, i) => {
      const key = normalizeForSearch(e.rasm);
      let word: string | null = null;
      let best = Infinity;
      const printed = new Map([...(e.corrected ?? []), ...(e.renumbered ?? [])].map((c) => [c.ref, c.printed]));
      const refs = e.refs.map((ref) => {
        if (ref === 'basmala') return { key: '1:1', status: 'basmala' as const };
        const p = printed.has(ref) ? { printed: printed.get(ref)! } : {};
        const text = verses.get(ref)?.arabic;
        if (!text) return { key: ref, status: 'unchecked' as const, ...p };
        const toks = text.split(/\s+/);
        const same = toks.filter((t) => normalizeForSearch(t) === key);
        const exact = same.length ? same : toks.filter((t) => dropAlif(normalizeForSearch(t)) === dropAlif(key));
        for (const t of exact) {
          const d = e.ar ? distance(vowels(t), vowels(e.ar)) + (same.length ? 0 : 0.5) : 0;
          if (d < best) { best = d; word = t.replace(PAUSE, ''); }
        }
        if (exact.length) return { key: ref, status: 'verified' as const, ...p };
        // The source writes a leading و apart: the headword is then the word that follows it.
        if (e.rasm.startsWith('و')) for (const t of toks) if (!word && matchHeadword(t, e.rasm, raw.letter.char) === 'exact') word = t.replace(PAUSE, '');
        if (headwordHits(toks, e.rasm, raw.letter.char, e.alsoWritten).level) return { key: ref, status: 'variant' as const, ...p };
        issue('word-index-ref-not-found', `${raw.letter.char} ${e.rasm}: not found in ${ref}`, `index/${file}`);
        return { key: ref, status: 'notfound' as const, ...p };
      });
      if (refs.length !== e.count) issue('word-index-count', `${raw.letter.char} ${e.rasm}: ${refs.length} refs for printed count ${e.count}`, `index/${file}`);
      const meaning = { ...(e.meaning.en ? { en: e.meaning.en } : {}), ...(e.meaning.ur ? { ur: e.meaning.ur } : {}) };
      for (const c of e.corrected ?? []) issue('word-index-ref-corrected', `${raw.letter.char} ${e.rasm}: printed [${c.printed}] read as [${c.ref}]`, `index/${file}`);
      return { n: i + 1, ...(e.page ? { page: e.page } : {}), ...(e.pageEn ? { pageEn: e.pageEn } : {}), ...(e.volumeEn ? { volumeEn: e.volumeEn } : {}), rasm: e.rasm, ...(e.alsoWritten ? { alsoWritten: e.alsoWritten } : {}), word, count: e.count, meaning, refs };
    });
    wordIndex.letters.push({ ...raw.letter, ...(raw.source ? { source: raw.source } : {}), ...(raw.sourceEn ? { sourceEn: raw.sourceEn } : {}), ...(raw.sourceEnMore ? { sourceEnMore: raw.sourceEnMore } : {}), entries });
  }
}

// ---------- 4. Write ----------
const chapterList = [...chapters.values()];
const verseList = [...verses.values()].sort((a, b) => a.surah - b.surah || a.ayah - b.ayah);
const surahList = [...surahs.values()].sort((a, b) => a.number - b.number);

const dataset: Dataset = {
  meta: {
    generatedFrom: 'quranic_encyclopedia_offline.zip',
    sourceSha256,
    sourceFileCount: files.length,
    counts: {
      chapters: chapterList.length,
      categories: categories.length,
      topics: topics.length,
      associations,
      verses: verseList.length,
      surahs: surahList.length,
    },
  },
  chapters: chapterList,
  categories,
  topics,
  surahs: surahList,
};

mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(join(OUT_DIR, 'dataset.json'), JSON.stringify(dataset, null, 1));
writeFileSync(join(OUT_DIR, 'verses.json'), JSON.stringify(verseList));
writeFileSync(join(OUT_DIR, 'word-index.json'), JSON.stringify(wordIndex));
writeFileSync(join(OUT_DIR, 'issues.json'), JSON.stringify(issues, null, 1));

const byType = issues.reduce<Record<string, number>>((acc, i) => ((acc[i.type] = (acc[i.type] ?? 0) + 1), acc), {});
console.log('Imported', dataset.meta.counts, `(incl. ${supplementCount} supplement topics, ${addedCount} added verses, ${noteCount} verse notes)`);
console.log('Issues', byType);
