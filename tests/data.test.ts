import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadDataset } from '../src/lib/load-data.ts';
import { normalizeForSearch } from '../src/lib/normalize.ts';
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
  const index: { letters: { entries: { rasm: string; word: string | null; count: number; refs: { key: string; status: string }[] }[] }[] } =
    existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : { letters: [] };
  const entries = index.letters.flatMap((l) => l.entries);

  it('each headword has as many references as its printed count, all valid verses found in the source', () => {
    for (const e of entries) {
      expect(e.refs.length, e.rasm).toBe(e.count);
      for (const r of e.refs) {
        const [s, a] = r.key.split(':').map(Number);
        expect(isValidVerse(s!, a!), r.key).toBe(true);
        expect(r.status, `${e.rasm} ${r.key}`).not.toBe('notfound');
      }
    }
  });

  it('displayed headwords are taken byte-for-byte from a cited verse (pause marks aside)', () => {
    for (const e of entries.filter((x) => x.word)) {
      const texts = e.refs.map((r) => verseByKey.get(r.key)?.arabic ?? '').map((t) => t.replace(/[\u06D6-\u06DC]/g, ''));
      expect(texts.some((t) => t.split(/\s+/).includes(e.word!)), e.rasm).toBe(true);
    }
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
