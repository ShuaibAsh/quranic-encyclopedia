import { readFileSync } from 'node:fs';
import { brotliDecompressSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';

/** Characters a woff2 font can draw (cmap formats 4 and 12). */
function charsOf(file: string): Set<number> {
  const b = readFileSync(`src/assets/fonts/${file}.woff2`);
  const n = b.readUInt16BE(12);
  let p = 48;
  const known = ['cmap', 'head', 'hhea', 'hmtx', 'maxp', 'name', 'OS/2', 'post', 'cvt ', 'fpgm', 'glyf', 'loca'];
  const base128 = () => { let v = 0; for (;;) { const c = b[p++]!; v = v * 128 + (c & 127); if (!(c & 128)) return v; } };
  let offset = 0;
  let at: [number, number] | null = null;
  for (let i = 0; i < n; i++) {
    const flags = b[p++]!;
    const tag = (flags & 63) === 63 ? b.toString('latin1', p, (p += 4)) : known[flags & 63] ?? '?';
    const transform = flags >> 6;
    const length = base128();
    const stored = (tag === 'glyf' || tag === 'loca' ? transform !== 3 : transform !== 0) ? base128() : length;
    if (tag === 'cmap') at = [offset, stored];
    offset += stored;
  }
  const data = brotliDecompressSync(b.subarray(p, p + b.readUInt32BE(20)));
  const c = data.subarray(at![0], at![0] + at![1]);
  const out = new Set<number>();
  for (let i = 0; i < c.readUInt16BE(2); i++) {
    const t = c.subarray(c.readUInt32BE(4 + i * 8 + 4));
    if (t.readUInt16BE(0) === 4) {
      const segs = t.readUInt16BE(6);
      for (let s = 0; s < segs; s += 2) for (let x = t.readUInt16BE(16 + segs + s); x <= t.readUInt16BE(14 + s) && x < 0xffff; x++) out.add(x);
    } else if (t.readUInt16BE(0) === 12) {
      for (let g = 0; g < t.readUInt32BE(12); g++) for (let x = t.readUInt32BE(16 + g * 12); x <= t.readUInt32BE(20 + g * 12); x++) out.add(x);
    }
  }
  return out;
}
// ― (13:40, English) is in none of the Noto files; the device draws it, as it always did.
const missing = (text: string, ...files: string[]) => {
  const has = new Set(files.flatMap((f) => [...charsOf(f)]));
  return [...new Set(text)].filter((c) => /\S/.test(c) && c !== '―' && !has.has(c.codePointAt(0)!));
};

describe('reduced fonts (scripts/build-fonts.py)', () => {
  type V = { arabic: string | null; translations: { en?: string | null; ur?: string | null }; notes?: Record<string, { text: string }[]> };
  const verses = JSON.parse(readFileSync('data/processed/verses.json', 'utf8')) as V[];
  const noto = ['noto-naskh-400', 'noto-naskh-latin-400'];

  it('draw every character of the Quranic text', () => {
    expect(missing(verses.map((v) => v.arabic ?? '').join(''), ...noto)).toEqual([]);
    expect(missing(verses.map((v) => v.arabic ?? '').join(''), 'qe-indopak')).toEqual([]);
  });
  it('draw every character of the translations and notes', () => {
    const text = (l: 'en' | 'ur') => verses.map((v) => (v.translations[l] ?? '') + (v.notes?.[l] ?? []).map((n) => n.text).join('')).join('');
    expect(missing(text('en'), 'noto-sans', 'noto-sans-ext', ...noto)).toEqual([]);
    expect(missing(text('ur'), 'noto-nastaliq-400', 'noto-nastaliq-latin-400', ...noto, 'noto-sans', 'noto-sans-ext')).toEqual([]);
  });
  it('draw every character of the titles, the word index and the interface', () => {
    const files = ['data/processed/dataset.json', 'data/processed/word-index.json', 'src/i18n/ui.ts', 'src/config/about.ts', 'src/config/site.ts'];
    const text = files.map((f) => (f.endsWith('.json') ? JSON.stringify(JSON.parse(readFileSync(f, 'utf8'))) : readFileSync(f, 'utf8'))).join('');
    expect(missing(text, 'noto-sans', 'noto-sans-ext', ...noto, 'noto-nastaliq-400')).toEqual([]);
  });
});
