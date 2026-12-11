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
import type { Category, Chapter, Dataset, Surah, Topic, Verse } from '../src/schemas/processed.ts';
import { AYAH_COUNTS, isValidVerse, verseKey } from '../src/lib/quran.ts';
import { cleanTitle, cleanTranslation, slugify } from '../src/lib/text.ts';

const ROOT = resolve(import.meta.dirname, '..');
const ZIP = join(ROOT, 'data/raw/quranic_encyclopedia_offline.zip');
const EXTRACT_DIR = join(ROOT, 'data/raw/extracted');
const OUT_DIR = join(ROOT, 'data/processed');
const CHAPTER_TITLES = join(ROOT, 'src/config/chapter-titles.json');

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

// Chapters without verified titles are a documented, known limitation.
for (const c of chapters.values()) if (!c.titleVerified) issue('missing-chapter-title', `chapter ${c.id}: title not present in source archive`);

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
writeFileSync(join(OUT_DIR, 'issues.json'), JSON.stringify(issues, null, 1));

const byType = issues.reduce<Record<string, number>>((acc, i) => ((acc[i.type] = (acc[i.type] ?? 0) + 1), acc), {});
console.log('Imported', dataset.meta.counts);
console.log('Issues', byType);
