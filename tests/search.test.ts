import { describe, expect, it } from 'vitest';
import synonyms from '../src/config/search-synonyms.json';
import { correctQuery, queryTerms, searchEntries, searchWords, typos, vocabulary, type Entry, type Word } from '../src/lib/search';
import { normalizeForSearch } from '../src/lib/normalize';

const entry = (title: string, ar = ''): Entry => ['t', '/', title, '', normalizeForSearch(`${title} ${ar}`), 1];
const entries = [
  entry('The wish of the tribal chiefs'),
  entry('The condemnation of usury'),
  entry('Patience demands high resolve', 'الصبر من عزم الأمور'),
  entry('The command to perform the ritual ablution before the prayer'),
];
const titles = (q: string) => searchEntries(entries, normalizeForSearch(q)).map((e) => e[2]);

describe('site search', () => {
  it('matches Latin words from their start only', () => expect(titles('riba')).toEqual(['The condemnation of usury']));
  it('knows the usual equivalents', () => expect(titles('wudu')).toEqual(['The command to perform the ritual ablution before the prayer']));
  it('matches Arabic inside words', () => expect(titles('صبر')).toEqual(['Patience demands high resolve']));
  it('ignores small words', () => expect(queryTerms('the rights of parents')).toEqual(['rights', 'parents']));
  it('corrects typing errors, never known words', () => {
    const v = vocabulary(entries);
    expect(typos('pateince', 'patience', 2)).toBe(1);
    expect(correctQuery('pateince', v)).toBe('patience');
    expect(correctQuery('patience', v)).toBeNull();
    expect(correctQuery('xyzzyq', v)).toBeNull();
  });
  it('finds headwords in Arabic and by meaning', () => {
    const letters: Record<string, Word[]> = { 14: [[1, 'بِالصَّبْرِ', 0, 'Patience', 6], [2, 'صُحُفٍ', 0, 'Scriptures', 3]] };
    for (const q of ['الصبر', 'patience', 'sabr']) expect(searchWords(letters, normalizeForSearch(q)).map((h) => h.word[0])).toEqual([1]);
  });
  it('has a clean equivalence list', () => {
    for (const g of synonyms.groups) { expect(g.typed.length).toBeGreaterThan(0); expect(g.find.length).toBeGreaterThan(0); }
  });
});
