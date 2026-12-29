/** Headwords of the word index for the site search, by letter number. Shared by the three languages; fetched only when searching. */
import type { APIRoute } from 'astro';
import { wordLetters } from '../lib/data';
import { normalizeForSearch } from '../lib/normalize';
import type { Word } from '../lib/search';

export const GET: APIRoute = () => {
  const out: Record<number, Word[]> = {};
  for (const l of wordLetters) {
    out[l.number] = l.entries.map((e) => {
      const word = e.word ?? e.rasm;
      return [e.n, word, normalizeForSearch(word) === normalizeForSearch(e.rasm) ? 0 : e.rasm, e.meaning.en ?? '', e.count];
    });
  }
  return new Response(JSON.stringify(out), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
