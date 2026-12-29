import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { versePieces } from '../src/lib/verse-text';

const join = (t: string) => versePieces(t).flatMap((p) => p.tokens).map((k) => k.text).join('');

describe('verse line breaking', () => {
  it('keeps a detached stop sign with the word before it', () => {
    const kept = versePieces('نَوْمٌ ؕ لَهٗ').filter((p) => p.keep).map((p) => p.tokens.map((k) => k.text).join(''));
    expect(kept).toEqual(['نَوْمٌ ؕ']);
  });
  it.runIf(existsSync('data/processed/verses.json'))('never changes a verse, and numbers words like split()', () => {
    for (const v of JSON.parse(readFileSync('data/processed/verses.json', 'utf8')) as { arabic: string | null }[]) {
      if (!v.arabic) continue;
      expect(join(v.arabic)).toBe(v.arabic);
      expect(versePieces(v.arabic).flatMap((p) => p.tokens).filter((k) => k.word >= 0).map((k) => k.text)).toEqual(v.arabic.split(/\s+/));
    }
  });
});
