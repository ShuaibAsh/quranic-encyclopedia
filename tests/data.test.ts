import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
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
    expect(dataset.meta.counts).toMatchObject({ chapters: 30, categories: 220, topics: 2578, associations: 11752, verses: 5506 });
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
      for (const t of src.topics) expect(topicById.get(t.topic_id)!.verses).toEqual(t.references.map((r) => `${r.sura_no}:${r.ayat_no}`));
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
