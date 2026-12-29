import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { entriesByVerse, linkWords } from '../src/lib/word-links';
import type { Verse, WordIndex } from '../src/schemas/processed';

const verses = JSON.parse(readFileSync('data/processed/verses.json', 'utf8')) as Verse[];
const { letters } = JSON.parse(readFileSync('data/processed/word-index.json', 'utf8')) as WordIndex;
const byVerse = entriesByVerse(letters);
const links = (key: string) => {
  const text = verses.find((v) => v.key === key)!.arabic!;
  const words = text.split(/\s+/);
  return [...linkWords(text, byVerse.get(key) ?? [])].map(([i, refs]) => [words[i]!.normalize('NFC'), refs.map((r) => r.entry.word).join(' | ').normalize('NFC')] as const);
};

describe('words of a verse → word index', () => {
  it('tells words apart by their vowels', () => {
    expect(links('5:77').find(([w]) => w.includes('اَضَلُّوْا'.normalize('NFC')))?.[1]).toContain('اَضَلُّوْا'.normalize('NFC'));
    // الله, nominative and genitive, are separate entries of the book
    const allah = links('2:153').filter(([w]) => w.includes('اللّٰه'.normalize('NFC')));
    expect(allah.length).toBeGreaterThan(0);
    for (const [w, entry] of allah) expect(entry).toBe(w);
  });
  it('gives no link rather than a doubtful one', () => {
    expect(links('24:45').some(([w, e]) => w === 'مَا'.normalize('NFC') && e.includes('مَآء'.normalize('NFC')))).toBe(false);
    expect(links('10:93').some(([, e]) => e.includes('یٰبَنِیْۤ'.normalize('NFC')))).toBe(false);
  });
  it('links about half of the words, nearly always to one entry', { timeout: 60_000 }, () => {
    let linked = 0, several = 0;
    for (const v of verses.filter((v, i) => v.arabic && i % 5 === 0)) for (const refs of linkWords(v.arabic!, byVerse.get(v.key) ?? []).values()) { linked++; if (refs.length > 1) several++; }
    expect(linked).toBeGreaterThan(8000);
    expect(several / linked).toBeLessThan(0.005);
  });
});
