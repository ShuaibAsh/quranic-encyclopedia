/**
 * Matching and ranking for the site search. Pure functions, used in the browser and by the tests.
 * Works on normalised copies only (see normalize.ts): titles and verses are never altered.
 */
import synonyms from '../config/search-synonyms.json';
import { normalizeForSearch } from './normalize';

/** [type, href, title, subtitle, normalised keys, count] — see pages/[locale]/search-index.json.ts */
export type Entry = [type: 'c' | 'g' | 't', href: string, title: string, sub: string, keys: string, count: number];
/** [number of the entry in its letter, headword, undiacritised headword if different, meaning, occurrences] — see pages/word-search.json.ts */
export type Word = [n: number, word: string, rasm: string | 0, meaning: string, count: number];
export type WordHit = { letter: number; word: Word };

const SYNONYMS = new Map<string, string[]>();
for (const g of synonyms.groups) for (const w of g.typed) {
  const k = normalizeForSearch(w);
  SYNONYMS.set(k, [...(SYNONYMS.get(k) ?? []), ...g.find.map(normalizeForSearch)]);
}
export const synonymsOf = (term: string): string[] => SYNONYMS.get(term) ?? [];

const isLatin = (s: string) => /^[a-z0-9 ]+$/.test(s);
/** Latin words are matched from their start ("riba" is not in "tribal"); Arabic script anywhere (الصبر contains صبر). */
const has = (padded: string, term: string) => (isLatin(term) ? padded.includes(` ${term}`) : padded.includes(term));

const STOP = new Set('a an the of to in on for and or is are about what does say with by from'.split(' '));
/** The words that matter in a query ("the rights of parents" → rights, parents). */
export const queryTerms = (nq: string): string[] => {
  const all = nq.split(' ').filter(Boolean);
  const kept = all.filter((t) => !STOP.has(t));
  return kept.length ? kept : all;
};

/** Entries that contain every word of the query, or an equivalent of it, best first. */
export function searchEntries(entries: Entry[], nq: string): Entry[] {
  const terms = queryTerms(nq);
  // A word with equivalents counts fully only as a whole word (rahma, not al-Rahman).
  const whole = terms.length === 1 && synonymsOf(nq).length > 0;
  const scored: [number, Entry][] = [];
  for (const e of entries) {
    const keys = ` ${e[4]}`;
    let score = 0;
    let ok = true;
    for (const t of terms) {
      if (has(keys, t)) continue;
      const rank = synonymsOf(t).findIndex((s) => has(keys, s));
      if (rank < 0) { ok = false; break; }
      score -= 8 + rank * 6;
    }
    if (!ok) continue;
    const title = normalizeForSearch(e[2]);
    const wanted = [...(!whole || ` ${title} `.includes(` ${nq} `) ? [nq] : []), ...(whole ? synonymsOf(nq).slice(0, 1) : [])];
    if (wanted.includes(title)) score += 100;
    else if (wanted.some((w) => title.startsWith(w))) score += 60;
    else if (wanted.some((w) => has(` ${title}`, w))) score += 40;
    for (const t of terms) score += ` ${title} `.includes(` ${t} `) ? 10 : has(` ${title}`, t) ? 5 : 0;
    score += e[0] === 'c' ? 6 : e[0] === 'g' ? 4 : 0;
    score -= title.length / 40;
    scored.push([score, e]);
  }
  return scored.sort((a, b) => b[0] - a[0]).map(([, e]) => e);
}

/** Number of typing errors between two words (a swap of two letters counts as one); more than `max` returns max + 1. */
export function typos(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev2: number[] = [];
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      let v = Math.min(prev[j]! + 1, row[j - 1]! + 1, prev[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2]! + 1);
      row.push(v);
    }
    if (Math.min(...row) > max) return max + 1;
    [prev2, prev] = [prev, row];
  }
  return prev[b.length]!;
}

/** Words of the titles with the number of entries they appear in, plus the known equivalents. */
export function vocabulary(entries: Entry[]): Map<string, number> {
  const v = new Map<string, number>();
  for (const e of entries) for (const w of new Set(e[4].split(' '))) if (w.length > 2) v.set(w, (v.get(w) ?? 0) + 1);
  for (const w of SYNONYMS.keys()) if (!v.has(w)) v.set(w, 1);
  return v;
}

/** The query with unknown words replaced by the closest known one, or null when nothing is close enough. */
export function correctQuery(nq: string, vocab: Map<string, number>): string | null {
  const known = [...vocab.keys()];
  let changed = false;
  const out = nq.split(' ').map((t) => {
    if (t.length < 4 || known.some((w) => (isLatin(t) ? w.startsWith(t) : w.includes(t)))) return t;
    const max = t.length >= 7 ? 2 : 1;
    let best: string | null = null;
    let bestScore = Infinity;
    for (const w of known) {
      if (isLatin(w) !== isLatin(t)) continue;
      const d = typos(t, w, max);
      if (d > max) continue;
      const s = d + (w[0] === t[0] ? 0 : 0.5) - Math.min(vocab.get(w)!, 100) / 1000;
      if (s < bestScore) { bestScore = s; best = w; }
    }
    if (best) changed = true;
    return best ?? t;
  });
  return changed ? out.join(' ') : null;
}

const bare = (s: string) => s.replace(/ا/g, '');
/** Headwords of the word index: by their Arabic form, or by their English meaning. Best first. */
export function searchWords(letters: Record<string, Word[]>, nq: string): WordHit[] {
  const hits: [number, WordHit][] = [];
  if (nq.length < 2) return [];
  const latin = isLatin(nq);
  const wanted = latin ? [nq, ...synonymsOf(nq)] : [bare(nq)];
  const noArticle = (s: string) => s.replace(/^(?:[وفبک]?ال|لل)(?=..)/, '');
  if (!latin && !wanted[0]) return [];
  for (const [letter, words] of Object.entries(letters)) for (const word of words) {
    let score = 0;
    if (latin) {
      const senses = word[3].split('/').map((s) => ` ${normalizeForSearch(s)}`);
      wanted.forEach((w, i) => {
        const s = senses.some((x) => x === ` ${w}`) ? 60 : senses.some((x) => `${x} `.includes(` ${w} `)) ? 30 : w.length > 3 && senses.some((x) => x.includes(` ${w}`)) ? 15 : 0;
        if (s) score = Math.max(score, s - i * 5);
      });
    } else {
      const q = wanted[0]!;
      for (const form of [word[1], word[2] || '']) {
        const f = bare(normalizeForSearch(form));
        if (!f) continue;
        const s = noArticle(normalizeForSearch(form)) === noArticle(nq) ? 70 : f === q ? 55 : bare(noArticle(normalizeForSearch(form))) === bare(noArticle(nq)) ? 45 : q.length > 1 && f.startsWith(q) ? 20 : q.length > 2 && f.includes(q) ? 10 : 0;
        score = Math.max(score, s);
      }
    }
    if (score) hits.push([score + Math.min(word[4], 400) / 50, { letter: Number(letter), word }]);
  }
  return hits.sort((a, b) => b[0] - a[0]).map(([, h]) => h);
}
