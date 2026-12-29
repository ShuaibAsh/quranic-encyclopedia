/**
 * Line breaking of verse text. The source often writes a space before a stop sign (ط, ج, لا…); the sign must not
 * start a line alone, so it is kept with the word before it. The text itself is only cut into pieces, never changed:
 * joining every `text` gives the source string back (tests/verse-text.test.ts).
 */
export type Token = { text: string; word: number }; // word: position among the space-separated words, -1 for a space
export type Piece = { keep: boolean; tokens: Token[] };

const LETTER = /[\u0621-\u063A\u0641-\u064A\u0671-\u06D3]/;
const isSign = (s: string) => /\S/.test(s) && !LETTER.test(s);

export function versePieces(text: string): Piece[] {
  // Words are at even positions, spaces at odd ones.
  const tokens = text.split(/(\s+)/).map((t, i): Token => ({ text: t, word: i % 2 ? -1 : i / 2 }));
  const out: Piece[] = [];
  let loose: Token[] = [];
  const flush = () => { if (loose.length) out.push({ keep: false, tokens: loose }); loose = []; };
  for (let i = 0; i < tokens.length; i++) {
    let end = i;
    if (tokens[i]!.word >= 0 && LETTER.test(tokens[i]!.text)) while (tokens[end + 2] && isSign(tokens[end + 2]!.text)) end += 2;
    if (end === i) { loose.push(tokens[i]!); continue; }
    flush();
    out.push({ keep: true, tokens: tokens.slice(i, end + 1) });
    i = end;
  }
  flush();
  return out;
}
