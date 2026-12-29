/**
 * Which entries of the word index each word of a verse belongs to. Used to make the words of a verse clickable; the verse
 * text itself is never touched. Doubtful cases give no link: better no answer than the meaning of another word.
 */
import { headwordHits, normalizeForSearch } from './normalize.ts';
import type { WordEntry, WordLetter } from '../schemas/processed.ts';

export type WordRef = { letter: WordLetter; entry: WordEntry };

const LETTERS = /[\u0621-\u063A\u0641-\u064A\u0671-\u06D3]/;
/** Skeleton without long alif and with one form for the final ta (رحمت, رحمة). */
const skeleton = (s: string) => normalizeForSearch(s).replace(/ا/g, '').replace(/[ہت]$/, 'ت');
/** Letters with their short vowels, without the source's reading signs; used only to tell homographs apart. */
const vowelled = (s: string) =>
  s.normalize('NFC')
    .replace(/[\u06D6-\u06ED\u0653\u0640]/g, '')
    .replace(/[\u06CC\u06D2\u0649]/g, '\u064A').replace(/\u06A9/g, '\u0643').replace(/[\u06C1\u06BE\u06C3\u0629]/g, '\u0647')
    .replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627').replace(/\u0656/g, '\u0650').replace(/\u0657/g, '\u064F')
    .replace(/\u0670/g, '\u064E').replace(/\u064E\u0627/g, '\u064E') // a long alif, written or not
    .replace(/\u0652/g, '').replace(/([\u064B-\u0650])\u0651/g, '\u0651$1');
const PARTICLES = /^[\u0648\u0641\u0628\u0644\u0643\u0633\u064A\u0627\u064B-\u0651]*$/; // و ف ب ل ك س ي ا and vowels
const bareEnd = (s: string) => s.replace(/[\u064B-\u0651]+$/, '');
/** 4: the very same word; 3: the same with attached particles; 2: only the final vowel differs; 0: neither. */
function vowelScore(token: string, head: string): 0 | 2 | 3 | 4 {
  const t = vowelled(token);
  if (t === vowelled(head)) return 4;
  const h = vowelled(head).replace(/^\u0627/, '');
  const ends = (x: string, y: string) => y.length > 2 && x.endsWith(y) && PARTICLES.test(x.slice(0, x.length - y.length));
  return ends(t, h) ? 3 : ends(bareEnd(t), bareEnd(h)) ? 2 : 0;
}

/** Position of each linked word → its entries, best match only. */
export function linkWords(text: string, refs: WordRef[]): Map<number, WordRef[]> {
  const tokens = text.split(/\s+/);
  const found = new Map<number, { ref: WordRef; score: number }[]>();
  for (const ref of refs) {
    const { entry, letter } = ref;
    const vowels = tokens.map((t) => (entry.word && LETTERS.test(t) ? vowelScore(t, entry.word) : 0));
    const best = Math.max(...vowels);
    let at: number[];
    if (best) at = vowels.flatMap((x, i) => (x === best ? [i] : []));
    else {
      const hits = headwordHits(tokens, entry.rasm, letter.char, entry.alsoWritten);
      at = hits.at;
      if (at.some((i) => !LETTERS.test(tokens[i]!))) continue;
      const joined = at.length === 2 && at[1] === at[0]! + 1 ? skeleton(tokens[at[0]!]! + tokens[at[1]!]!) : '';
      const head = skeleton(entry.rasm);
      if (hits.level === 'loose' && !entry.alsoWritten?.length) at = at.filter((i) => skeleton(tokens[i]!).includes(head) || joined === head);
      if (/[\u0621]$/.test(entry.rasm) || /[\u0621][\u064B-\u0650]?$/.test(vowelled(entry.word ?? ''))) at = at.filter((i) => /[\u0621\u0654\u0655]/.test(tokens[i]!)); // ما is not ماء
    }
    for (const i of at) found.set(i, [...(found.get(i) ?? []), { ref, score: best || 1 }]);
  }
  const out = new Map<number, WordRef[]>();
  for (const [i, list] of [...found].sort((a, b) => a[0] - b[0])) {
    const top = Math.max(...list.map((x) => x.score));
    out.set(i, list.filter((x) => x.score === top).map((x) => x.ref));
  }
  return out;
}

/** Entries of the index by verse key. */
export function entriesByVerse(letters: WordLetter[]): Map<string, WordRef[]> {
  const out = new Map<string, WordRef[]>();
  for (const letter of letters) for (const entry of letter.entries) {
    for (const key of new Set(entry.refs.filter((r) => r.status !== 'basmala').map((r) => r.key))) {
      const list = out.get(key);
      if (list) list.push({ letter, entry }); else out.set(key, [{ letter, entry }]);
    }
  }
  return out;
}
