import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadDataset } from '../src/lib/load-data.ts';
import { headwordHits, normalizeForSearch } from '../src/lib/normalize.ts';
import { isValidVerse, parseReferenceQuery } from '../src/lib/quran.ts';
import { cleanTitle, cleanTranslation, slugify } from '../src/lib/text.ts';
import { SourceCategoryFileSchema } from '../src/schemas/source.ts';

const ROOT = join(import.meta.dirname, '..');
const { dataset, verses } = loadDataset(ROOT);
const verseByKey = new Map(verses.map((v) => [v.key, v]));

describe('dataset integrity', () => {
  it('has the audited counts', () => {
    // Source archive: 2578 topics, 11752 associations, 5506 verses. Topics transcribed from the
    // printed edition (data/raw/supplement, optional) are marked `printed` and come on top.
    const sup = dataset.topics.filter((t) => t.printed);
    // Verses cited by the printed edition but absent from the source carry no text at all.
    const supVerses = verses.filter((v) => v.arabic === null && v.translations.en === null && v.translations.ur === null);
    expect(dataset.meta.counts).toMatchObject({ chapters: 30, categories: 220 });
    expect(dataset.topics.length - sup.length).toBe(2578);
    const added = dataset.topics.reduce((n, t) => n + (t.added?.verses.length ?? 0), 0);
    expect(dataset.meta.counts.associations - sup.reduce((n, t) => n + t.verses.length, 0) - added).toBe(11752);
    expect(dataset.meta.counts.verses - supVerses.length).toBe(5506);
  });

  it('places each printed-edition topic right after the topic numbered before it', () => {
    const ids = dataset.topics.map((t) => t.id);
    // A few book numbers have no topic in any edition available, so "before" is the nearest lower number present.
    for (const t of dataset.topics.filter((x) => x.printed)) {
      const prev = Math.max(...ids.filter((id) => id < t.id));
      expect(ids[ids.indexOf(t.id) - 1]).toBe(prev);
    }
    dataset.topics.forEach((t, i) => expect(t.order).toBe(i + 1));
  });

  it('every topic verse exists and the reverse index is complete', () => {
    for (const t of dataset.topics) for (const k of t.verses) expect(verseByKey.get(k)?.topicIds).toContain(t.id);
  });

  it('chapters without categories hold their topics directly', () => {
    for (const id of [5, 8, 9, 10, 13, 14, 24]) {
      const c = dataset.chapters.find((x) => x.id === id)!;
      expect(c.categoryIds).toHaveLength(0);
      expect(c.directTopicIds.length).toBeGreaterThan(0);
    }
  });
});

describe('content preservation against the raw source', () => {
  const dir = join(ROOT, 'data/raw/extracted');
  const files = readdirSync(dir).filter((f) => f.endsWith('.json'));

  it('Arabic Quranic text is byte-identical to the source', () => {
    for (const f of files) {
      const src = SourceCategoryFileSchema.parse(JSON.parse(readFileSync(join(dir, f), 'utf8')));
      for (const t of src.topics)
        for (const r of t.references) {
          if (!r.ar_text_erab.trim()) continue;
          expect(verseByKey.get(`${r.sura_no}:${r.ayat_no}`)!.arabic).toBe(r.ar_text_erab);
        }
    }
  });

  it('verse association order (and duplicates) is preserved', () => {
    const topicById = new Map(dataset.topics.map((t) => [t.id, t]));
    for (const f of files) {
      const src = SourceCategoryFileSchema.parse(JSON.parse(readFileSync(join(dir, f), 'utf8')));
      for (const t of src.topics) {
        // Verses added from the printed edition are marked on the topic; everything else is the source, untouched.
        const tp = topicById.get(t.topic_id)!;
        const added = new Set(tp.added?.verses ?? []);
        expect(tp.verses.filter((k) => !added.has(k))).toEqual(t.references.map((r) => `${r.sura_no}:${r.ayat_no}`));
      }
    }
  });
});

describe('word index', () => {
  const file = join(ROOT, 'data/processed/word-index.json');
  const index: { letters: { source?: object; sourceEn?: { volume: number; pageStart: number; pageEnd: number }; sourceEnMore?: { volume: number; pageStart: number; pageEnd: number }[]; entries: { pageEn?: number; volumeEn?: number; meaning: { en?: string; ur?: string }; rasm: string; word: string | null; count: number; refs: { key: string; status: string }[] }[] }[] } =
    existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : { letters: [] };
  const entries = index.letters.flatMap((l) => l.entries);

  it('each headword has as many references as its printed count, all valid verses found in the source', () => {
    // Entries whose printed count is not the number of references the book lists (docs/word-index.md).
    // headword + printed count → references listed
    const printedGaps: Record<string, number> = {
      'ابرهيم 69': 68, 'فاتبعوه 3': 2, 'اتبعوه 4': 5, 'اتخذوا 27': 26, 'الاخري 23': 24, 'الارض 451': 450, 'الاه 80': 79, 'الاهين 2': 1,
      'الله 873': 969, 'الله 523': 579, 'الله 882': 962, 'اليم 85': 58, 'امدا 4': 3, 'الامر 75': 72, 'امرت 12': 11, 'انبتنا 8': 7,
      'الانجيل 12': 11, 'انزل 48': 49, 'انزل 64': 63, 'انفسكم 50': 48, 'اوحي 12': 11, 'ايمانكم 7': 5, 'ايمنكم 16': 17, 'بشر 13': 11,
      'بشر 26': 28, 'بشرا 11': 10, 'بعثنا 10': 8, 'تطمين 2': 3, 'خسر 8': 7, 'الذكر 52': 53, 'رسوله 84': 83, 'سابقوا 2': 1,
      'السبيل 116': 115, 'سموت 190': 187, 'شا 56': 55, 'شكور 9': 10, 'شي 202': 200, 'شيا 77': 76, 'صفا 7': 6, 'الظلمين 91': 90,
      'عذاب 264': 263, 'العزيز 92': 91, 'قال 529': 528, 'القران 57': 58, 'القربي 16': 13, 'قومها 9': 11, 'كسبوا 15': 14, 'مخلصين 8': 7,
      'مقتدر 3': 2, 'الناس 241': 239, 'نذير 31': 32, 'نعم 16': 17, 'نفسه 40': 39, 'نكرا 2': 3, 'هاجروا 9': 8, 'يتوب 12': 9,
      'يحذر 3': 2, 'يطاف 2': 3, 'فيطمع 3': 2, 'يعلم 93': 95, 'يعلمون 85': 90, 'فيغفر 33': 34, 'يفتنون 2': 3, 'ليقولن 15': 13,
      'بيمينك 5': 2, 'ليهديهم 8': 7,
    };
    // Verses cited by the book that do not contain the word in any form (inflected form, or the book's own slip).
    const notInVerse = [
      'الاخري 41:16', 'خسيين 2:65', 'ران 12:51', 'صاغرون 7:13', 'صاغرون 7:119', 'صاغرون 12:32', 'بالعباد 37:168',
      'بعهدهم 70:9', 'وجدنا 26:14',
    ];
    for (const e of entries) {
      expect(e.refs.length, e.rasm).toBe(printedGaps[`${e.rasm} ${e.count}`] ?? e.count);
      for (const r of e.refs) {
        const [s, a] = r.key.split(':').map(Number);
        expect(isValidVerse(s!, a!), r.key).toBe(true);
        if (!notInVerse.includes(`${e.rasm} ${r.key}`)) expect(r.status, `${e.rasm} ${r.key}`).not.toBe('notfound');
      }
    }
  });

  it('every entry carries the gloss and page of the editions its letter was transcribed from', () => {
    for (const l of index.letters.filter((x) => x.sourceEn)) {
      for (const e of l.entries) {
        expect(e.meaning.en, e.rasm).toBeTruthy();
        if (l.source) expect(e.meaning.ur, e.rasm).toBeTruthy();
        const range = [l.sourceEn!, ...(l.sourceEnMore ?? [])].find((x) => !e.volumeEn || x.volume === e.volumeEn)!;
        expect(e.pageEn, e.rasm).toBeGreaterThanOrEqual(range.pageStart);
        expect(e.pageEn, e.rasm).toBeLessThanOrEqual(range.pageEnd);
      }
    }
  });

  it('al-Fatiha follows the source numbering; the Basmala is never linked to another verse', () => {
    const refs = (rasm: string) => entries.find((e) => e.rasm === rasm)?.refs.filter((r) => r.key.startsWith('1:')).map((r) => `${r.key} ${r.status}`);
    if (!refs('الرحمن')) return;
    expect(refs('الرحمن')).toEqual(['1:1 basmala', '1:2 verified']);
    expect(refs('الحمد')).toEqual(['1:1 verified']);
    expect(refs('رب')).toEqual(['1:1 verified']);
    expect(refs('نعبد')).toEqual(['1:4 verified']);
    expect(refs('انعمت')).toEqual(['1:6 verified']);
  });

  it('displayed headwords are taken byte-for-byte from a cited verse (pause marks aside)', () => {
    for (const e of entries.filter((x) => x.word)) {
      const texts = e.refs.map((r) => verseByKey.get(r.key)?.arabic ?? '').map((t) => t.replace(/[\u06D6-\u06DC]/g, ''));
      expect(texts.some((t) => t.split(/\s+/).includes(e.word!)), e.rasm).toBe(true);
    }
  });
});

describe('finding a headword in a verse', () => {
  const at = (verse: string, rasm: string, letter: string, also?: string[]) => headwordHits(verse.split(' '), rasm, letter, also).at;
  it('keeps the first alif of words listed under alif', () => {
    expect(at('وَ الْاَمْرُ یَوْمَىِٕذٍ لِّلّٰهِ', 'أمر', 'ا')).toEqual([1]);
    expect(at('اِنَّمَا الْمُؤْمِنُوْنَ', 'أمن', 'ا')).toEqual([]);
  });
  it('joins words the source writes in two', () => {
    expect(at('ذُكِرَ اللّٰهُ وَ جِلَتْ قُلُوْبُهُمْ', 'وجلت', 'و')).toEqual([2, 3]);
    expect(at('مُدْهَآ مَّتٰنِۚ', 'مدهامتان', 'م')).toEqual([0, 1]);
  });
  it('prefers the word itself to words that contain it, then falls back on other spellings', () => {
    expect(at('مَلِكِ النَّاسِ مٰلِكِهِمْ', 'ملك', 'م')).toEqual([0]);
    expect(at('وَ نَاٰ بِجَانِبِهٖ', 'نأى', 'ن', ['نا'])).toEqual([1]);
  });
});

describe('text helpers', () => {
  it('decodes entities and trims titles', () => {
    expect(cleanTitle('  The Rights of Wet Nursing (Rada&#039;a) ')).toBe("The Rights of Wet Nursing (Rada'a)");
  });
  it('turns <br> into a newline in translations', () => {
    expect(cleanTranslation('a<br> b')).toBe('a\nb');
  });
  it('builds ASCII slugs', () => {
    expect(slugify('Prophet Ibrahim’s (Abraham’s) call')).toBe('prophet-ibrahims-abrahams-call');
  });
});

describe('search normalisation', () => {
  it('ignores Arabic diacritics and letter variants', () => {
    expect(normalizeForSearch('الصَّبْرِ')).toBe(normalizeForSearch('الصبر'));
    expect(normalizeForSearch('إيمان')).toBe(normalizeForSearch('ایمان'));
    expect(normalizeForSearch('رحمة')).toBe(normalizeForSearch('رحمہ'));
  });
  it('folds English case and apostrophes', () => {
    expect(normalizeForSearch('Qur’an')).toBe('quran');
  });
});

describe('verse references', () => {
  it('parses Latin and Arabic-Indic digits', () => {
    expect(parseReferenceQuery('2:153')).toEqual({ surah: 2, ayah: 153 });
    expect(parseReferenceQuery('۲:۱۵۳')).toEqual({ surah: 2, ayah: 153 });
    expect(parseReferenceQuery('٢ ١٥٣')).toEqual({ surah: 2, ayah: 153 });
    expect(parseReferenceQuery('patience')).toBeNull();
  });
  it('validates against surah lengths', () => {
    expect(isValidVerse(2, 286)).toBe(true);
    expect(isValidVerse(2, 287)).toBe(false);
    expect(isValidVerse(115, 1)).toBe(false);
  });
});

describe('verse notes', () => {
  it.runIf(existsSync('data/raw/supplement/verse-notes.json'))('shows them as transcribed, each mark being in the translation', () => {
    const raw = JSON.parse(readFileSync('data/raw/supplement/verse-notes.json', 'utf8')) as { notes: { verse: string; en?: object[]; ur?: object[] }[] };
    for (const { verse, ...notes } of raw.notes) {
      const v = verseByKey.get(verse)!;
      expect(v.notes).toEqual(notes);
      for (const l of ['en', 'ur'] as const) for (const n of v.notes?.[l] ?? []) if (n.mark) expect(v.translations[l]).toContain(n.mark);
    }
  });
});
