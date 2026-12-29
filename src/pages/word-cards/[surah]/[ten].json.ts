/**
 * What the word card (WordSheet) shows, for ten verses at a time: fetched when a word is tapped, shared by the three languages.
 * v: verse → [position of the word, entry ids…]; e: entry id "letter-n" → [headword, occurrences, meaning en, meaning ur, a few verses].
 */
import type { APIRoute } from 'astro';
import { verseByKey, verses, verseWordLinks } from '../../../lib/data';

const tens = new Map<string, typeof verses>();
for (const v of verses) {
  const id = `${v.surah}/${Math.floor(v.ayah / 10)}`;
  const list = tens.get(id);
  if (list) list.push(v); else tens.set(id, [v]);
}
export function getStaticPaths() {
  return [...tens].map(([id, list]) => ({ params: { surah: id.split('/')[0], ten: id.split('/')[1] }, props: { list } }));
}
export type WordCard = [word: string, count: number, en: string | 0, ur: string | 0, refs: string[]];
export type WordCards = { v: Record<string, (number | string)[][]>; e: Record<string, WordCard> };

export const GET: APIRoute = ({ props }) => {
  const out: WordCards = { v: {}, e: {} };
  for (const v of props.list as typeof verses) {
    out.v[v.ayah] = [...verseWordLinks(v.key)].map(([at, refs]) => [at, ...refs.map(({ letter, entry }) => {
      const id = `${letter.number}-${entry.n}`;
      out.e[id] ??= [
        entry.word ?? entry.rasm, entry.count, entry.meaning.en ?? 0, entry.meaning.ur ?? 0,
        [...new Set(entry.refs.filter((r) => r.status !== 'basmala' && verseByKey.has(r.key)).map((r) => r.key))].slice(0, 5),
      ];
      return id;
    })]);
  }
  return new Response(JSON.stringify(out), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
